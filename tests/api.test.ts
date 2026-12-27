/**
 * Calls a running server (`npm run dev`) at TEST_URL. Creates its own staff
 * account and shipments, and removes them at the end. Sends no email: the test
 * shipments use notifications only while Gmail is not set up.
 */
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { after, before, test } from "node:test";
import mongoose, { Types } from "mongoose";
import type { ShipmentMap, Tracking } from "@/lib/shipments";
import { makeTrackingNumber } from "@/lib/tracking/numbers";
import { hashPassword } from "@/server/auth";
import { connectDb } from "@/server/db";
import { env } from "@/server/env";
import { Attempts, Emails, Events, Sessions, Shipments, Users } from "@/server/models";
import { getTracking } from "@/server/tracking";

const base = process.env.TEST_URL ?? "http://localhost:3000";
const account = {
  email: `test-${randomBytes(4).toString("hex")}@example.test`,
  password: randomBytes(12).toString("hex"),
};
/** Only the shipment of this test has it. */
const company = `Test ${randomBytes(4).toString("hex")}`;
const mailOff = !env.gmail;
let cookie = "";
let id = "";
let number = "";
const created: string[] = [];

/* eslint-disable @typescript-eslint/no-explicit-any -- responses are checked by the assertions */
async function call(method: string, path: string, body?: unknown, headers: HeadersInit = {}) {
  const response = await fetch(`${base}/api${path}`, {
    method,
    headers: {
      ...(cookie && { cookie }),
      ...(body !== undefined && { "content-type": "application/json" }),
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  return { status: response.status, headers: response.headers, body: (text && JSON.parse(text)) as any };
}

const input = () => ({
  shipper: {
    name: "Ana Sender",
    company,
    email: "sender@example.com",
    phone: "+62 555-0100",
    address: "1 Sender Road",
    city: "Jakarta",
    country: "Indonesia",
  },
  receiver: { name: "Ben Receiver", email: "receiver@example.com", city: "Paris", country: "France" },
  details: {
    packageType: "crate",
    description: "Two blue vases",
    pieces: 2,
    weightKg: 12.5,
    dimensionsCm: { length: 50.8, width: 40, height: 30 },
    sizeUnit: "in",
    declaredValue: { amount: 98765, currency: "USD" },
    instructions: "Secret door code",
  },
  method: "air",
  from: { address: "1 Private Road", city: "Jakarta", country: "Indonesia", coordinates: [106.84567, -6.20876] },
  via: [{ name: "Changi Hub", city: "Singapore", country: "Singapore", coordinates: [103.9915, 1.3644] }],
  to: { address: "2 Private Street", city: "Paris", country: "France", coordinates: [2.35222, 48.85661], method: "road" },
  eta: "2030-01-15",
  notifications: { shipper: mailOff, receiver: mailOff },
});

before(async () => {
  await connectDb();
  await Users.create({
    email: account.email,
    name: "Test",
    passwordHash: await hashPassword(account.password),
  });
});

after(async () => {
  const ids = created.map((value) => new Types.ObjectId(value));
  // The model refuses to delete ledger records, so this goes around it.
  await Events.collection.deleteMany({ shipmentId: { $in: ids } });
  await Emails.deleteMany({ shipmentId: { $in: ids } });
  await Shipments.deleteMany({ _id: { $in: ids } });
  const user = await Users.findOneAndDelete({ email: account.email });
  if (user) await Sessions.deleteMany({ userId: user._id });
  await Attempts.deleteMany({ email: /@example\.test$/ });
  await mongoose.disconnect();
});

test("staff routes need a login", async () => {
  const some = "a".repeat(24);
  for (const [method, path, body] of [
    ["GET", "/shipments"],
    ["POST", "/shipments", {}],
    ["GET", "/shipments/stats"],
    ["GET", `/shipments/${some}`],
    ["PATCH", `/shipments/${some}`, {}],
    ["DELETE", `/shipments/${some}`],
    ["GET", `/shipments/${some}/events`],
    ["POST", `/shipments/${some}/events`, {}],
    ["POST", `/shipments/${some}/location`, {}],
    ["GET", `/shipments/${some}/map`],
    ["GET", `/shipments/${some}/emails`],
    ["POST", `/emails/${some}/resend`],
    ["GET", "/geocode?q=x"],
    ["GET", "/places?q=xx"],
    ["GET", "/addresses?q=xxxx"],
    ["GET", "/auth/me"],
  ] as const) {
    assert.equal((await call(method, path, body)).status, 401, `${method} ${path}`);
  }
});

test("login", async () => {
  const wrong = await call("POST", "/auth/login", { ...account, password: "nope" });
  assert.equal(wrong.status, 401);
  const injected = await call("POST", "/auth/login", { email: { $ne: null }, password: "x" });
  assert.equal(injected.status, 400);
  const asText = await call("POST", "/auth/login", account, { "content-type": "text/plain" });
  assert.equal(asText.status, 415);

  const right = await call("POST", "/auth/login", { ...account, email: account.email.toUpperCase() });
  assert.equal(right.status, 200);
  const set = right.headers.get("set-cookie")!;
  assert.match(set, /HttpOnly/i);
  assert.match(set, /SameSite=lax/i);
  cookie = set.split(";")[0];
  assert.equal((await call("GET", "/auth/me")).body.user.email, account.email);
});

test("repeated wrong passwords are stopped", async () => {
  const guess = { email: `guess-${account.email}`, password: "x" };
  const results = await Promise.all(
    Array.from({ length: 13 }, () => call("POST", "/auth/login", guess)),
  );
  assert.equal(results.filter(({ status }) => status === 429).length, 3);
});

test("create", async () => {
  const bad = await call("POST", "/shipments", { ...input(), shipper: { name: "" } });
  assert.equal(bad.status, 400);
  assert.ok(bad.body.error.fields["shipper.email"]);
  const { details } = input();
  const old = await call("POST", "/shipments", { ...input(), details: { ...details, packageType: undefined, reference: "x" } });
  assert.equal(old.status, 400);
  assert.equal(old.body.error.fields["details.packageType"], "Choose a package type.");

  const { status, body } = await call("POST", "/shipments", input());
  assert.equal(status, 201, JSON.stringify(body));
  ({ id, trackingNumber: number } = body.shipment);
  created.push(id);
  assert.match(number, /^TLT(-[2-9A-HJ-NP-Z]{4}){3}$/);
  assert.equal(body.shipment.status, "pending");
  assert.deepEqual(body.warnings, []);
});

test("a tracking number that was made before the shipment", async () => {
  const trackingNumber = makeTrackingNumber();
  // The same form sent several times at once makes one shipment.
  const answers = await Promise.all(
    [1, 2, 3].map(() =>
      call("POST", "/shipments", { ...input(), shipper: { ...input().shipper, company: "Other" }, trackingNumber }),
    ),
  );
  assert.deepEqual(answers.map(({ status }) => status).sort(), [201, 409, 409]);
  const { shipment } = answers.find(({ status }) => status === 201)!.body;
  created.push(shipment.id);
  assert.equal(shipment.trackingNumber, trackingNumber);
  const again = await call("POST", "/shipments", { ...input(), trackingNumber });
  assert.equal(again.body.error.code, "number_taken");
  for (const wrong of ["TLT-1", "TLT-0000-1111-OOOO", trackingNumber.toLowerCase(), { $ne: 1 }]) {
    const answer = await call("POST", "/shipments", { ...input(), trackingNumber: wrong });
    assert.equal(answer.status, 400, JSON.stringify(wrong));
  }
  assert.equal((await call("PATCH", `/shipments/${shipment.id}`, { trackingNumber: makeTrackingNumber() })).status, 400);
});

test("list, search and stats", async () => {
  const found = await call("GET", `/shipments?q=${encodeURIComponent(company)}`);
  assert.deepEqual(found.body.items.map((item: any) => item.id), [id]);
  assert.equal(found.body.total, 1);
  assert.equal((await call("GET", `/shipments?q=${encodeURIComponent("(((")}`)).body.total, 0);
  assert.equal((await call("GET", "/shipments?limit=1000")).status, 400);
  const stats = (await call("GET", "/shipments/stats")).body;
  assert.ok(stats.active >= 1 && stats.byStatus.pending >= 1);

  const late = async () =>
    (await call("GET", `/shipments?late=true&q=${encodeURIComponent(company)}`)).body.total;
  assert.equal(await late(), 0);
  await call("PATCH", `/shipments/${id}`, { eta: "2020-01-01", notify: false });
  assert.equal(await late(), 1);
  assert.ok((await call("GET", "/shipments/stats")).body.overdue >= 1);
  await call("PATCH", `/shipments/${id}`, { eta: "2030-01-15", notify: false });
});

test("cities come from the built-in list", async () => {
  const { items } = (await call("GET", "/places?q=jakar")).body;
  assert.deepEqual([items[0].city, items[0].country], ["Jakarta", "Indonesia"]);
});

test("moving through the route fills the transit tree", async () => {
  const start = (await call("GET", `/shipments/${id}`)).body;
  assert.deepEqual(start.transitTree.map((stop: any) => stop.state), ["current", "upcoming", "upcoming"]);
  const [origin, hub, destination] = start.transitTree.map((stop: any) => stop.id);
  const post = (body: unknown) => call("POST", `/shipments/${id}/events`, body);

  assert.equal((await post({ type: "arrived", stopId: origin })).status, 400);
  assert.equal((await post({ type: "departed", stopId: destination })).status, 400);
  assert.equal((await post({ type: "arrived", stopId: "b".repeat(24) })).status, 400);

  const left = await post({ type: "departed", stopId: origin });
  assert.equal(left.body.shipment.status, "in_transit");
  assert.equal((await post({ type: "arrived", stopId: hub, note: "Sorted" })).status, 201);
  assert.equal((await post({ type: "status", status: "customs" })).status, 201);
  assert.equal((await post({ type: "note", note: "INTERNAL ONLY" })).status, 201);

  const { transitTree } = (await call("GET", `/shipments/${id}`)).body;
  assert.deepEqual(transitTree.map((stop: any) => stop.state), ["completed", "current", "upcoming"]);
  assert.deepEqual(transitTree[1].events.map((event: any) => event.type), ["arrived", "status", "note"]);
});

test("a wrong step can be taken back", async () => {
  const path = `/shipments/${id}`;
  const post = (body: unknown) => call("POST", `${path}/events`, { notify: false, ...(body as object) });
  const before = (await call("GET", path)).body;
  const [origin, hub, destination] = before.transitTree;

  await post({ type: "departed", stopId: hub.id });
  await post({ type: "arrived", stopId: destination.id });
  let { shipment, transitTree } = (await call("GET", path)).body;
  assert.equal(shipment.position.label, "Paris, France");

  // It never arrived in Paris, and it never left the hub either.
  await post({ type: "departed", stopId: hub.id });
  ({ shipment, transitTree } = (await call("GET", path)).body);
  assert.deepEqual(transitTree.map((stop: any) => stop.state), ["completed", "completed", "upcoming"]);
  assert.deepEqual(transitTree[2].events, []);
  assert.equal(shipment.position.label, "Singapore, Singapore");
  await post({ type: "arrived", stopId: hub.id, occurredAt: hub.arrivedAt });
  ({ shipment, transitTree } = (await call("GET", path)).body);
  assert.deepEqual(transitTree.map((stop: any) => stop.state), ["completed", "current", "upcoming"]);
  assert.equal(transitTree[1].arrivedAt, hub.arrivedAt);
  assert.ok(!transitTree[1].events.some((event: any) => event.type === "departed"));

  // "Picked up" puts it back at the start.
  await post({ type: "status", status: "picked_up" });
  ({ shipment, transitTree } = (await call("GET", path)).body);
  assert.deepEqual(transitTree.map((stop: any) => stop.state), ["current", "upcoming", "upcoming"]);
  assert.equal(shipment.position, null);

  await post({ type: "departed", stopId: origin.id, occurredAt: origin.departedAt });
  await post({ type: "arrived", stopId: hub.id, occurredAt: hub.arrivedAt });
  await post({ type: "status", status: "customs" });
});

test("public tracking shows the people and the package but keeps private data private", async () => {
  const saved = cookie;
  cookie = "";
  const one = await call("GET", `/track/${number.toLowerCase()}`);
  const map = await call("GET", `/track/${number}/map`);
  const many = await call("GET", `/track?number=${number},TLT-2222-2222-2222`);
  cookie = saved;

  assert.equal(one.status, 200);
  const tracking: Tracking = one.body;
  assert.equal(tracking.transitTree[1].name, "Changi Hub");
  assert.deepEqual(tracking.shipper, {
    name: "Ana Sender",
    company,
    address: "1 Sender Road",
    city: "Jakarta",
    region: null,
    postalCode: null,
    country: "Indonesia",
    email: "s•••@example.com",
    phone: "••• 0100",
  });
  assert.equal(tracking.receiver.email, "r•••@example.com");
  assert.equal(tracking.receiver.phone, null);
  assert.equal(tracking.eta, "2030-01-15T23:59:59.000Z");
  const { instructions, ...details } = input().details;
  assert.equal(instructions, "Secret door code");
  assert.deepEqual({ ...tracking, ...details }, tracking);
  assert.equal(tracking.packageTypeLabel, "Crate");
  assert.equal(tracking.weightUnit, "kg");
  assert.deepEqual(many.body.items, [tracking]);
  assert.deepEqual(many.body.notFound, ["TLT-2222-2222-2222"]);
  for (const body of [one.body, map.body]) {
    const all = JSON.stringify(body);
    for (const secret of ["Secret", "sender@", "receiver@", "Private", "555-0100", "625550100", "INTERNAL", account.email, "106.84567", "2.35222"]) {
      const at = all.indexOf(secret);
      assert.equal(at, -1, `${secret} leaked: ${all.slice(Math.max(0, at - 40), at + 40)}`);
    }
  }
  assert.equal((await call("GET", "/track?number=x")).status, 400);
  assert.equal((await call("GET", "/track/TLT-2222-2222-2222")).status, 404);
  assert.deepEqual(await getTracking(number), tracking);
  assert.equal(await getTracking("TLT-2222-2222-2222"), null);
});

test("live position reaches the map and the open stream", async () => {
  const stream = await fetch(`${base}/api/track/${number}/stream`, {
    signal: AbortSignal.timeout(20_000),
  });
  assert.match(stream.headers.get("content-type")!, /text\/event-stream/);
  const reader = stream.body!.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  const next = async (): Promise<Tracking> => {
    for (;;) {
      const message = buffer.match(/event: tracking\ndata: (.*)\n\n/);
      if (message) {
        buffer = buffer.slice(message.index! + message[0].length);
        return JSON.parse(message[1]);
      }
      const { value, done } = await reader.read();
      assert.ok(!done, "the stream ended early");
      buffer += value;
    }
  };
  assert.equal((await next()).position?.label, "Singapore, Singapore");

  const key = env.trackerKey;
  const headers: HeadersInit = key ? { authorization: `Bearer ${key}`, cookie: "" } : {};
  const at = new Date().toISOString();
  const path = `/shipments/${id}/location`;
  const ping = await call("POST", path, { coordinates: [60.12345, 30.5], label: "Over Iran", at }, headers);
  assert.equal(ping.status, 201, JSON.stringify(ping.body));
  if (key) {
    const wrong = { authorization: "Bearer wrong", cookie: "" };
    assert.equal((await call("POST", path, { coordinates: [0, 0] }, wrong)).status, 401);
  }
  // A late, older position is kept in the ledger but doesn't move the shipment back.
  await call("POST", path, { coordinates: [1, 1], at: "2020-01-01T00:00:00Z" });

  assert.deepEqual((await next()).position, { coordinates: [60.12, 30.5], label: "Over Iran", at });
  await reader.cancel();

  const map: ShipmentMap = (await call("GET", `/shipments/${id}/map`)).body;
  assert.deepEqual(
    map.features.flatMap(({ properties }) => (properties.kind === "route" ? [properties.state] : [])),
    ["completed", "completed", "remaining"],
  );
});

test("simultaneous changes are all kept", async () => {
  const results = await Promise.all(
    Array.from({ length: 8 }, (_, index) =>
      call("POST", `/shipments/${id}/events`, { type: "note", note: `Parallel ${index}` }),
    ),
  );
  assert.ok(results.every(({ status }) => status === 201));
  const [stored, records] = await Promise.all([
    Shipments.findById(id).lean(),
    Events.countDocuments({ shipmentId: id }),
  ]);
  // Every change so far has written exactly one ledger record.
  assert.equal(stored!.revision, records);
});

test("edit", async () => {
  const path = `/shipments/${id}`;
  assert.equal((await call("PATCH", path, {})).status, 400);
  assert.equal((await call("PATCH", path, { status: "delivered" })).status, 400);
  assert.equal((await call("PATCH", path, { via: [{ id: "b".repeat(24), city: "X", country: "Y", coordinates: [0, 0] }] })).status, 400);

  const { via } = (await call("GET", path)).body.shipment;
  const { body } = await call("PATCH", path, {
    eta: "2030-02-01",
    via: [
      { id: via[0].id, name: "Changi Hub", city: "Singapore", country: "Singapore", coordinates: [103.9915, 1.3644] },
      { name: "Dubai Hub", city: "Dubai", country: "UAE", coordinates: [55.36, 25.25] },
    ],
  });
  assert.equal(body.shipment.via.length, 2);
  assert.equal(body.shipment.via[0].arrivedAt, via[0].arrivedAt, "progress is kept");
  assert.equal(body.shipment.eta, "2030-02-01T23:59:59.000Z");

  if (!env.mapboxToken) {
    const nowhere = await call("PATCH", path, { to: { city: "Nowhere", country: "Atlantis" } });
    assert.equal(nowhere.status, 200);
    assert.match(nowhere.body.warnings[0], /Nowhere, Atlantis was not found/);
    const paris = await call("PATCH", path, { to: { city: "Paris", country: "France" } });
    assert.deepEqual(paris.body.warnings, []);
    assert.deepEqual(paris.body.shipment.to.coordinates, [2.35, 48.85]);
  }
});

test("deliver, then correct a mistake", async () => {
  const path = `/shipments/${id}/events`;
  const done = await call("POST", path, { type: "status", status: "delivered" });
  assert.ok(done.body.shipment.deliveredAt && done.body.shipment.to.arrivedAt);
  assert.equal((await call("POST", `/shipments/${id}/location`, { coordinates: [0, 0] })).status, 409);
  const back = await call("POST", path, { type: "status", status: "out_for_delivery" });
  assert.equal(back.body.shipment.deliveredAt, null);
  assert.equal(back.body.shipment.to.arrivedAt, undefined);
});

test("emails are recorded", { skip: !mailOff }, async () => {
  await new Promise((resolve) => setTimeout(resolve, 500));
  const { items } = (await call("GET", `/shipments/${id}/emails`)).body;
  // Created, departed, arrived, customs, new estimate, delivered, out for delivery. Two people each.
  assert.equal(items.length, 14);
  assert.ok(items.every((email: any) => email.status === "skipped"));
  const again = await call("POST", `/emails/${items[0].id}/resend`);
  assert.equal(again.body.email.status, "skipped");
});

test("the ledger can't be rewritten", async () => {
  await assert.rejects(async () => Events.deleteMany({ shipmentId: id }));
  await assert.rejects(async () => Events.updateOne({ shipmentId: id }, { note: "x" }));
  await assert.rejects(async () => {
    const record = await Events.findOne({ shipmentId: id });
    record!.note = "x";
    await record!.save();
  });
});

test("delete and log out", async () => {
  assert.equal((await call("DELETE", `/shipments/${id}`)).status, 204);
  assert.equal((await call("GET", `/shipments/${id}`)).status, 404);
  assert.equal((await call("GET", `/track/${number}`)).status, 404);
  assert.equal(await Events.countDocuments({ shipmentId: id, type: "deleted" }), 1);
  assert.equal((await call("POST", "/auth/logout")).status, 204);
  assert.equal((await call("GET", "/auth/me")).status, 401);
});
