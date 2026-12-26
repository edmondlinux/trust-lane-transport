/**
 * Adds three made-up shipments for trying out the site, with email off. Run it again to refresh
 * their people and packages and see their numbers. `--remove` deletes them and their ledger.
 */
import mongoose from "mongoose";
import type { z } from "zod";
import type { LngLat } from "@/lib/shipments";
import { connectDb } from "@/server/db";
import { Emails, Events, Shipments } from "@/server/models";
import { createShipment as schema, recordEvent as eventSchema } from "@/server/shipments/schemas";
import { createShipment, recordEvent, recordLocation } from "@/server/shipments/service";

type Input = z.input<typeof schema>;

const actor = "demo";
const day = 24 * 60 * 60 * 1000;
const daysFromNow = (days: number) => new Date(Date.now() + days * day).toISOString();

const jakarta = { city: "Jakarta", country: "Indonesia", coordinates: [106.85, -6.21] };
const surabaya = { city: "Surabaya", country: "Indonesia", coordinates: [112.75, -7.26] };
const singapore = { name: "Changi Hub", city: "Singapore", country: "Singapore", coordinates: [103.99, 1.36] };
const semarang = { name: "Semarang Hub", city: "Semarang", country: "Indonesia", coordinates: [110.42, -6.99] };
const paris = { city: "Paris", country: "France", coordinates: [2.35, 48.86] };
const rotterdam = { city: "Rotterdam", country: "Netherlands", coordinates: [4.48, 51.92] };

type Demo = {
  shipper: Input["shipper"];
  receiver: Input["receiver"];
  details: Input["details"];
  method: string;
  from: object;
  via: object[];
  to: object;
  eta: string;
  /** What happened. `stop` is the place on the route, starting at 0. */
  events: { daysAgo: number; type: string; stop?: number; status?: string; note?: string }[];
  position?: { coordinates: LngLat; label: string };
};

const demos: Record<string, Demo> = {
  "In transit, with a hub and a live position": {
    shipper: { name: "Sari Example", company: "Example Batik Studio", email: "sari@example.com", phone: "+62 21 5550 0101", address: "12 Jalan Contoh", city: "Jakarta", postalCode: "00001", country: "Indonesia" },
    receiver: { name: "Claire Exemple", email: "claire@example.com", phone: "+33 1 55 50 01 02", address: "34 Rue de l'Exemple", city: "Paris", postalCode: "00002", country: "France" },
    details: { packageType: "crate", description: "Hand-painted batik fabrics, rolled and wrapped in cotton", pieces: 2, weightKg: 12.5, dimensionsCm: { length: 60, width: 40, height: 35 }, declaredValue: { amount: 850, currency: "USD" }, instructions: "Keep dry." },
    method: "air",
    from: jakarta,
    via: [singapore],
    to: paris,
    eta: daysFromNow(3),
    events: [
      { daysAgo: 3, type: "status", status: "picked_up" },
      { daysAgo: 2.5, type: "departed", stop: 0 },
      { daysAgo: 2, type: "arrived", stop: 1 },
      { daysAgo: 1, type: "departed", stop: 1 },
    ],
    position: { coordinates: [72.88, 19.08], label: "Near Mumbai, India" },
  },
  Delivered: {
    shipper: { name: "Dewi Sample", email: "dewi@example.com", phone: "+62 21 5550 0103", address: "56 Jalan Sampel", city: "Jakarta", postalCode: "00003", country: "Indonesia" },
    receiver: { name: "Budi Example", email: "budi@example.com", phone: "+62 31 5550 0104", address: "78 Jalan Contoh", city: "Surabaya", postalCode: "00004", country: "Indonesia" },
    details: { packageType: "box", description: "Cookbooks", pieces: 1, weightKg: 4.2, dimensionsCm: { length: 30, width: 25, height: 20 }, declaredValue: { amount: 60, currency: "USD" } },
    method: "road",
    from: jakarta,
    via: [semarang],
    to: surabaya,
    eta: daysFromNow(-1),
    events: [
      { daysAgo: 5, type: "departed", stop: 0 },
      { daysAgo: 4, type: "arrived", stop: 1 },
      { daysAgo: 3, type: "departed", stop: 1 },
      { daysAgo: 2, type: "status", status: "out_for_delivery" },
      { daysAgo: 1.8, type: "status", status: "delivered", note: "Handed to the receiver." },
    ],
  },
  "In customs": {
    shipper: { name: "Agus Sample", email: "agus@example.com", phone: "+62 31 5550 0105", address: "90 Jalan Sampel", city: "Surabaya", postalCode: "00005", country: "Indonesia" },
    receiver: { name: "Daan Voorbeeld", email: "daan@example.com", phone: "+31 10 555 0106", address: "11 Voorbeeldstraat", city: "Rotterdam", postalCode: "0000 AB", country: "Netherlands" },
    details: { packageType: "pallet", description: "Teak garden chairs, taken apart", pieces: 3, weightKg: 412, dimensionsCm: { length: 120, width: 100, height: 145 }, declaredValue: { amount: 3200, currency: "USD" } },
    method: "sea",
    from: surabaya,
    via: [singapore],
    to: rotterdam,
    eta: daysFromNow(20),
    events: [
      { daysAgo: 9, type: "departed", stop: 0 },
      { daysAgo: 4, type: "arrived", stop: 1 },
      { daysAgo: 1, type: "status", status: "customs", note: "Waiting for customs clearance." },
    ],
  },
};

async function add(demo: Demo) {
  const { shipment } = await createShipment(
    schema.parse({
      shipper: demo.shipper,
      receiver: demo.receiver,
      details: demo.details,
      method: demo.method,
      from: demo.from,
      via: demo.via,
      to: demo.to,
      eta: demo.eta,
      notifications: { shipper: false, receiver: false },
      notify: false,
    }),
    actor,
  );
  const id = String(shipment._id);
  // The history is in the past, so the shipment must have been created before it.
  const at = new Date(daysFromNow(-demo.events[0].daysAgo - 0.5));
  await Events.collection.updateOne({ shipmentId: shipment._id, type: "created" }, { $set: { at } });
  for (const { daysAgo, stop, ...event } of demo.events) {
    const stopId = stop === undefined ? undefined : String(shipment.route[stop]._id);
    await recordEvent(
      id,
      eventSchema.parse({
        ...event,
        ...(stopId && { stopId }),
        occurredAt: daysFromNow(-daysAgo),
        notify: false,
      }),
      actor,
    );
  }
  if (demo.position) await recordLocation(id, demo.position, actor);
}

async function main() {
  if (process.env.NODE_ENV === "production") throw new Error("Demo data is not for production.");
  await connectDb();
  // Only these made-up people send something to each other, so no real shipment is touched.
  const filterFor = ({ shipper, receiver }: Demo) => ({
    "shipper.email": shipper.email,
    "receiver.email": receiver.email,
  });
  if (process.argv.includes("--remove")) {
    const all = await Shipments.find({ $or: Object.values(demos).map(filterFor) }).lean();
    const ids = all.map(({ _id }) => _id);
    // The model refuses to delete ledger records, so this goes around it.
    await Events.collection.deleteMany({ shipmentId: { $in: ids } });
    await Emails.deleteMany({ shipmentId: { $in: ids } });
    await Shipments.deleteMany({ _id: { $in: ids } });
    return console.log(`Removed ${ids.length} demo shipments.`);
  }
  for (const [name, demo] of Object.entries(demos)) {
    const { shipper, receiver, details } = demo;
    const filter = { ...filterFor(demo), deletedAt: null };
    const { matchedCount } = await Shipments.updateMany(filter, {
      $set: { shipper, receiver, details },
      $inc: { revision: 1 },
    });
    if (matchedCount === 0) await add(demo);
    for (const { trackingNumber } of await Shipments.find(filter).lean()) {
      console.log(`${trackingNumber}  ${name}`);
    }
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
