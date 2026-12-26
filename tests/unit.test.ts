import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { afterEach, mock, test } from "node:test";
import { Types } from "mongoose";
import { NextRequest } from "next/server";
import { site, supportEmail } from "@/content/site";
import { type Address, areaOf, streetAddress } from "@/lib/admin/addresses";
import { changesIn, toInput, toTyped } from "@/lib/admin/shipment-form";
import type { StaffShipment } from "@/lib/admin/types";
import { customerLabel, staffLabel } from "@/lib/label/contents";
import { makeLabel } from "@/lib/label/pdf";
import { sessionCookie, staffCookie } from "@/lib/session-cookie";
import { type LngLat, packageTypes } from "@/lib/shipments";
import { readTrackingInput } from "@/lib/tracking/numbers";
import {
  poundZones,
  sizeTexts,
  sizeUnitKeys,
  toStored,
  toTyped as inUnit,
  valueText,
  weightTexts,
  weightUnitKeys,
} from "@/lib/units";
import { config, proxy } from "@/proxy";
import { findCity, searchCities } from "@/server/cities";
import { writeEmail } from "@/server/email";
import { env } from "@/server/env";
import { geocode } from "@/server/mapbox";
import type { Details, Shipment, Stop } from "@/server/models";
import { searchAddresses } from "@/server/photon";
import { greatCircle, shipmentMap } from "@/server/shipments/map";
import { createShipment, recordEvent } from "@/server/shipments/schemas";
import {
  maskEmail,
  maskPhone,
  publicTracking,
  staffView,
  withPublicRoute,
} from "@/server/shipments/tree";

const { APP_URL } = process.env;
afterEach(() => {
  mock.restoreAll();
  process.env.APP_URL = APP_URL;
  delete process.env.MAPBOX_ACCESS_TOKEN;
  delete process.env.PHOTON_URL;
});

const stop = (city: string, coordinates?: LngLat, more: Partial<Stop> = {}): Stop => ({
  _id: new Types.ObjectId(),
  city,
  country: "X",
  coordinates,
  ...more,
});
const person = { name: "<b>Ana</b>", email: "ana@example.com", city: "A", country: "X" };
const shipment = (route: Stop[], more: Partial<Shipment> = {}): Shipment => ({
  trackingNumber: "TLT-AAAA-BBBB-CCCC",
  shipper: person,
  receiver: person,
  details: { description: "Books", pieces: 1, weightKg: 2 },
  method: "air",
  status: "in_transit",
  route,
  notifications: { shipper: true, receiver: true },
  revision: 1,
  createdAt: new Date(),
  updatedAt: new Date(),
  ...more,
});

test("a great circle across the Pacific never jumps", () => {
  const line = greatCircle([139.7, 35.7], [-118.2, 34]);
  assert.ok(line.every(([x], i) => i === 0 || Math.abs(x - line[i - 1][0]) < 20));
  assert.ok(Math.abs(line.at(-1)![0] - 241.8) < 1e-9);
  assert.ok(Math.max(...line.map(([, y]) => y)) > 45, "it bends towards the pole");
});

test("the map splits the active leg at the live position", async () => {
  const at = new Date();
  const map = await shipmentMap(
    shipment(
      [stop("A", [0, 0], { departedAt: at }), stop("B"), stop("C", [20, 0]), stop("D", [30, 0])],
      { position: { coordinates: [5, 0], at } },
    ),
  );
  const lines = map.features.flatMap((feature) =>
    feature.properties.kind === "route"
      ? [[feature.properties.state, feature.geometry.coordinates.at(-1)]]
      : [],
  );
  assert.deepEqual(lines, [
    ["completed", [5, 0]],
    ["remaining", [20, 0]],
    ["remaining", [30, 0]],
  ]);
  assert.equal(map.features.filter(({ properties }) => properties.kind === "stop").length, 3);
  assert.equal(map.bounds?.[2], 30);
});

test("an empty map has no bounds", async () => {
  assert.deepEqual(await shipmentMap(shipment([stop("A"), stop("B")])), {
    type: "FeatureCollection",
    bounds: null,
    features: [],
  });
});

test("road legs follow Mapbox, and fall back when it fails", async () => {
  process.env.MAPBOX_ACCESS_TOKEN = "test";
  const road: LngLat[] = [[0, 0], [1, 5], [2, 0]];
  const fetched = mock.method(globalThis, "fetch", async () =>
    Response.json({ routes: [{ geometry: { coordinates: road } }] }),
  );
  const line = async (route: Stop[]) => {
    const map = await shipmentMap(shipment(route, { method: "road" }));
    const found = map.features.find(({ properties }) => properties.kind === "route");
    return found?.geometry.coordinates;
  };
  assert.deepEqual(await line([stop("A", [0, 0]), stop("B", [2, 0])]), road);
  assert.match(String(fetched.mock.calls[0].arguments[0]), /driving\/0,0;2,0\?geometries=geojson/);

  mock.restoreAll();
  mock.method(console, "warn", () => {});
  mock.method(globalThis, "fetch", async () => new Response("", { status: 401 }));
  assert.equal((await line([stop("A", [0, 0]), stop("B", [3, 0])]))?.at(-1)?.toString(), "3,0");
});

test("geocoding asks for storable results", async () => {
  process.env.MAPBOX_ACCESS_TOKEN = "test";
  const fetched = mock.method(globalThis, "fetch", async () =>
    Response.json({
      features: [
        { geometry: { coordinates: [106.8, -6.2] }, properties: { name: "Jakarta" } },
      ],
    }),
  );
  assert.deepEqual(await geocode("Jakarta; Indonesia"), [
    { label: "Jakarta", coordinates: [106.8, -6.2] },
  ]);
  const url = new URL(String(fetched.mock.calls[0].arguments[0]));
  assert.equal(url.searchParams.get("permanent"), "true");
  assert.ok(!url.searchParams.get("q")!.includes(";"));
});

test("cities are found however people write them", async () => {
  for (const [typed, country, expected] of [
    ["sao paulo", "Brazil", "São Paulo"],
    ["Jakarta Selatan", "Indonesia", "Jakarta"],
    ["Kota Bandung", "Indonesia", "Bandung"],
    ["New York", "USA", "New York City"],
    ["Den Haag", "Holland", "The Hague"],
    ["st louis", "U.S.A.", "St. Louis"],
    ["St Johns", "Canada", "St. John's"],
    ["Washington, D.C.", "USA", "Washington"],
    // Letters that don't lose their accent by themselves
    ["lodz", "Poland", "Łódź"],
    ["Tromso", "Norway", "Tromsø"],
    ["Diyarbakir", "Turkey", "Diyarbakır"],
  ]) {
    assert.equal((await findCity(typed, country))?.city, expected);
  }
  assert.deepEqual((await findCity("London", "Canada"))?.coordinates, [-81.23, 42.98]);
  assert.equal(await findCity("London", "Atlantis"), null);
  assert.equal(await findCity("Nowhere", "France"), null);
  for (const typed of ["paris, us", "paris, tx", "Paris, Texas"]) {
    assert.equal((await searchCities(typed))[0].state, "Texas");
  }
  for (const typed of ["washington", "Washington DC", "washington, d.c."]) {
    assert.equal((await searchCities(typed))[0].state, "District of Columbia");
  }
  assert.equal((await searchCities("toronto"))[0].state, "Ontario");
  assert.equal((await searchCities("newcastle, nsw"))[0].state, "New South Wales");
  assert.equal((await searchCities("rotterdam"))[0].state, null);
  assert.deepEqual(await searchCities("p"), []);
});

/** Something Photon knows, close to a city: a house, unless `more` says something else. */
const spot = (city: string, countrycode: string, coordinates: LngLat, more: object) => ({
  geometry: { coordinates },
  properties: { type: "house", city, countrycode, ...more },
});
const surabaya = (more: object) => spot("Surabaya", "ID", [112.74, -7.26], { state: "Jawa Timur", ...more });

/** Answers one search after the other. Returns what was asked. */
function photon(...answers: object[][]) {
  const fetched = mock.method(globalThis, "fetch", async () =>
    Response.json({ features: answers.shift() ?? [] }),
  );
  return () => fetched.mock.calls.map((call) => new URL(String(call.arguments[0])));
}

/** What the form puts into "Street address", and what stands below it in the list. */
async function suggestions(typed: string, near?: LngLat) {
  const found = await searchAddresses(typed, near);
  return found.map((one) => `${streetAddress(one, typed)} | ${areaOf(one)}`);
}

test("an address search finds all parts of an address", async () => {
  process.env.PHOTON_URL = "https://photon.example/";
  const asked = photon([
    surabaya({ housenumber: "65", street: "Jalan Tunjungan", postcode: "60275" }),
  ]);
  assert.deepEqual(await searchAddresses("Jl. Tunjungan No. 65 Surabaya", [112.7378, -7.2575]), [
    {
      address: "Jalan Tunjungan",
      match: "house",
      district: null,
      city: "Surabaya",
      region: "Jawa Timur",
      postalCode: "60275",
      country: "Indonesia",
      coordinates: [112.74, -7.26],
    },
  ]);
  const [url, ...more] = asked();
  assert.equal(url.origin + url.pathname, "https://photon.example/api/");
  // Photon finds nothing for "Jl." and "No.", and it translates streets into English.
  assert.equal(url.searchParams.get("q"), "Jalan Tunjungan 65 Surabaya");
  assert.equal(url.searchParams.get("lang"), "default");
  // Nobody needs to know exactly where the last address was.
  assert.equal(url.searchParams.get("lon"), "112.74");
  assert.equal(more.length, 0);

  const [again] = await suggestions("Jl. Tunjungan No. 65 Surabaya", [112.7378, -7.2575]);
  assert.equal(again, "Jalan Tunjungan No. 65 | Surabaya, Jawa Timur 60275, Indonesia");
  assert.equal(asked().length, 1, "the same search is asked once");
});

test("a pasted address is understood", async () => {
  const asked = photon([
    spot("Menteng, Kota Jakarta Pusat, Daerah Khusus Ibukota Jakarta", "ID", [106.82, -6.19], {
      ...{ housenumber: "1", street: "Jalan M.H. Thamrin", postcode: "10310" },
      ...{ name: "Menara BCA", district: "Menteng", state: "Jawa" },
    }),
  ]);
  const typed =
    "Jl. M.H. Thamrin No.1, RT.1/RW.5, Menteng, Kec. Menteng, Kota Jakarta Pusat 10310, Indonesia";
  assert.deepEqual(await suggestions(typed), [
    "Jalan M.H. Thamrin No.1 | Jakarta Pusat, Jakarta 10310, Indonesia",
  ]);
  assert.doesNotMatch(asked()[0].searchParams.get("q")!, /Kec|RT|RW|No\./);
});

test("without the house, an address search finds the street", async () => {
  const street = { type: "street", name: "Jalan Pemuda", district: "Embong Kaliasin" };
  const asked = photon(
    [surabaya({ housenumber: "10", street: "Jalan Kenjeran", postcode: "60113" })],
    [
      surabaya({ ...street, postcode: "60272" }),
      surabaya({ ...street, postcode: "60271" }),
      surabaya({ name: "Hotel Pemuda", street: "Jalan Pemuda", housenumber: "31" }),
    ],
  );
  const found = await searchAddresses("Jalan Pemuda 10, Surabaya");
  // The street has two postal codes, and only the person who types knows which one is right.
  // The hotel would only be in the way.
  assert.deepEqual(found.map(({ match, postalCode }) => [match, postalCode]), [
    ["street", "60271"],
    ["street", "60272"],
  ]);
  assert.equal(streetAddress(found[0], "Jalan Pemuda 10, Surabaya"), "Jalan Pemuda 10");
  assert.deepEqual(
    asked().map((url) => url.searchParams.get("q")),
    ["Jalan Pemuda 10, Surabaya", "Jalan Pemuda Surabaya"],
  );

  photon([], [surabaya({ ...street, postcode: "60271" }), surabaya({ ...street, postcode: "60272" })]);
  assert.deepEqual(await suggestions("Jalan Pemuda 12 Surabaya 60272"), [
    "Jalan Pemuda 12 | Surabaya, Jawa Timur 60272, Indonesia",
  ]);
  mock.restoreAll();

  // The closest house number comes first.
  const shop = (housenumber: string, postcode: string) =>
    surabaya({ name: `Toko ${housenumber}`, street: "Jalan Melati", housenumber, postcode });
  photon([], [shop("5", "60111"), shop("90", "60119"), shop("31", "60115")]);
  const codes = (await searchAddresses("Jalan Melati 40, Surabaya")).map((one) => one.postalCode);
  assert.deepEqual(codes, ["60115", "60111", "60119"]);
  mock.restoreAll();

  // Photon takes a house number for the start of a postal code too.
  const town = spot("Indramayu", "ID", [108.3, -6.3], { ...street, state: "Jawa Barat", postcode: "45211" });
  photon([town], [town, spot("Jakarta", "ID", [106.8, -6.2], { ...street, state: "Jawa", postcode: "10220" })]);
  assert.deepEqual(await suggestions("Jalan Pemuda 45", [106.8, -6.2]), [
    "Jalan Pemuda 45 | Jakarta 10220, Indonesia",
  ]);
  mock.restoreAll();
  photon([town], [town]);
  assert.deepEqual(await suggestions("Jalan Pemuda 45, Indramayu"), [
    "Jalan Pemuda 45 | Indramayu, Jawa Barat 45211, Indonesia",
  ]);
  mock.restoreAll();

  // Nobody reads that many. An empty field is better than a list where the right one is missing.
  const many = Array.from({ length: 11 }, (_, index) => ({ ...street, postcode: `${60200 + index}` }));
  photon(many.map(surabaya));
  assert.deepEqual((await searchAddresses("Jalan Pemuda")).map((one) => one.postalCode), [null]);
});

test("an address always has a region, except in countries without them", async () => {
  const street = { type: "street", name: "Main Street" };
  for (const [answer, region, shown] of [
    [spot("Berlin", "DE", [13.4, 52.5], street), "Berlin", "Berlin, Germany"],
    [spot("Jakarta", "ID", [106.8, -6.2], { ...street, state: "Java" }), "Jakarta", "Jakarta, Indonesia"],
    [spot("Yogyakarta", "ID", [110.4, -7.8], { ...street, state: "Daerah Istimewa Yogyakarta" }), "Yogyakarta", "Yogyakarta, Indonesia"],
    [spot("Tokyo", "JP", [139.7, 35.7], { ...street, state: "東京都" }), "Tokyo", "Tokyo, Japan"],
    [spot("Dubai", "AE", [55.3, 25.2], { ...street, state: "Dubai" }), "Dubai", "Dubai, United Arab Emirates"],
    [spot("Lyon", "FR", [4.8, 45.8], { ...street, state: "Auvergne-Rhône-Alpes" }), "Auvergne-Rhône-Alpes", "Lyon, Auvergne-Rhône-Alpes, France"],
    // This is how people write it there.
    [spot("New York", "US", [-74, 40.7], { ...street, state: "New York" }), "New York", "New York, New York, United States"],
    [spot("Singapore", "SG", [103.8, 1.3], street), null, "Singapore"],
    [spot("Hong Kong", "CN", [114.2, 22.3], { ...street, state: "Hong Kong" }), null, "Hong Kong"],
  ] as const) {
    photon([answer]);
    const [found] = await searchAddresses(`Main Street ${shown}`);
    assert.equal(found.region, region, shown);
    assert.equal(areaOf(found), shown);
    mock.restoreAll();
  }
});

test("house numbers stay where people write them", () => {
  const found: Omit<Address, "address" | "postalCode"> = {
    match: "street",
    district: null,
    city: null,
    region: null,
    country: "X",
    coordinates: [0, 0],
  };
  for (const [typed, address, postalCode, expected] of [
    ["10 downing st", "Downing Street", "SW1A 2AA", "10 Downing Street"],
    ["Hauptstr. 5, 69117 Heidelberg", "Hauptstraße", "69117", "Hauptstraße 5"],
    ["Flat 3, 12 High Street, Dorking", "High Street", null, "Flat 3, 12 High Street"],
    ["1 Raffles Place #20-01", "Raffles Place", "048616", "1 Raffles Place #20-01"],
    ["Jl Sudirman Kav. 52-53 Jakarta", "Jalan Sudirman", null, "Jalan Sudirman Kav. 52-53"],
    ["Jl. Melati Blok A5 No. 3, Bogor", "Jalan Melati", null, "Jalan Melati Blok A5 No. 3"],
    ["350 Fifth Ave", "5th Avenue", "10118", "350 5th Avenue"],
    ["Karlsplatz 12, 12000 Prag", "Karlovo náměstí", "120 00", "Karlovo náměstí 12"],
    ["Unter den Lindn 77 Berlin", "Unter den Linden", "10117", "Unter den Linden 77"],
    ["Hgh Stret, Dorking RH4 1AY", "High Street", "RH4 1AY", "High Street"],
    ["Unter den Linden", "Unter den Linden", "10117", "Unter den Linden"],
  ] as const) {
    assert.equal(streetAddress({ ...found, address, postalCode }, typed), expected);
  }
});

test("the city of an address is the one people write", async () => {
  const street = (name: string, more: object) => ({ type: "street", name, ...more });
  for (const [typed, answer, expected] of [
    [
      "High Street Dorking",
      spot("Mole Valley", "GB", [-0.33, 51.23], street("High Street", { district: "Dorking" })),
      "High Street | Dorking, United Kingdom",
    ],
    [
      "Nanjing Road Shanghai",
      spot("Huangpu", "CN", [121.48, 31.24], street("Nanjing Road", { state: "Shanghai" })),
      "Nanjing Road | Shanghai, China",
    ],
    [
      "1200 Michigan Ave Chicago",
      spot("Chicago", "US", [-87.62, 41.87], street("Michigan Avenue", { state: "Illinois" })),
      "1200 Michigan Avenue | Chicago, Illinois, United States",
    ],
    [
      "Queen's Road Central Hong Kong",
      spot("Hong Kong", "CN", [114.16, 22.28], street("Queen's Road Central", {})),
      "Queen's Road Central | Hong Kong",
    ],
    [
      "Jalan Gatot Subroto Jakarta",
      spot("DKI Jakarta", "ID", [106.82, -6.23], street("Jalan Gatot Subroto", { state: "Jawa" })),
      "Jalan Gatot Subroto | Jakarta, Indonesia",
    ],
    [
      "Невский проспект 28, Санкт-Петербург",
      spot("Санкт-Петербург", "RU", [30.33, 59.94], {
        ...{ housenumber: "28", street: "Невский проспект", postcode: "191186" },
      }),
      "Невский проспект 28 | Санкт-Петербург 191186, Russia",
    ],
  ] as const) {
    photon([answer]);
    assert.deepEqual(await suggestions(typed), [expected]);
    mock.restoreAll();
  }
});

test("the right street wins against similar ones", async () => {
  const house = (street: string, more: object = {}) => ({ housenumber: "12", street, ...more });
  const barcelona = [2.17, 41.4] satisfies LngLat;
  const singapore = [103.91, 1.3] satisfies LngLat;
  for (const [typed, answers, expected] of [
    [
      // Not the one in Mexico, although it has the same word for "street"
      "Calle Mallorca 12 Barcelona",
      [
        spot("León", "MX", [-101.68, 21.12], house("Calle Mallorca")),
        spot("Barcelona", "ES", barcelona, house("Carrer de Mallorca", { postcode: "08029" })),
      ],
      ["Carrer de Mallorca 12 | Barcelona 08029, Spain"],
    ],
    [
      // Not another street in the district that is called Marine Parade
      "12 Marine Parade Road Singapore",
      [
        spot("Singapore", "SG", singapore, house("Dunman Road", { district: "Marine Parade" })),
        spot("Singapore", "SG", singapore, { type: "street", name: "Marine Parade Road" }),
      ],
      ["12 Marine Parade Road | Singapore"],
    ],
    [
      // The very house, then the one that can't be ruled out
      "12 Pennsylvania Ave, Washington",
      [
        spot("Philadelphia", "US", [-75.16, 39.95], {
          ...house("Washington Avenue"),
          state: "Pennsylvania",
        }),
        spot("Washington", "US", [-77.04, 38.9], house("Pennsylvania Avenue Northwest")),
      ],
      [
        "12 Pennsylvania Avenue Northwest | Washington, United States",
        "12 Washington Avenue | Philadelphia, Pennsylvania, United States",
      ],
    ],
    [
      // A place, when somebody types its name
      "Hotel Majapahit Surabaya",
      [
        surabaya({ name: "Hotel Majapahit", street: "Jalan Tunjungan", housenumber: "65" }),
        surabaya({ type: "street", name: "Jalan Majapahit" }),
      ],
      ["Hotel Majapahit, Jalan Tunjungan 65 | Surabaya, Jawa Timur, Indonesia"],
    ],
  ] as const) {
    photon([...answers]);
    assert.deepEqual(await suggestions(typed), expected);
    mock.restoreAll();
  }
});

test("a street that a city has twice says which one it is", async () => {
  const street = { type: "street", name: "Jalan Mawar" };
  photon([surabaya({ ...street, district: "Genteng" }), surabaya({ ...street, district: "Gubeng" })]);
  assert.deepEqual(await suggestions("Jalan Mawar"), [
    "Jalan Mawar | Genteng, Surabaya, Jawa Timur, Indonesia",
    "Jalan Mawar | Gubeng, Surabaya, Jawa Timur, Indonesia",
  ]);
});

test("a failed address search says so, but doesn't log the address", async () => {
  const warned = mock.method(console, "warn", () => {});
  for (const answer of [
    () => Promise.reject(new TypeError("fetch failed")),
    async () => new Response("<html>", { status: 503 }),
    async () => Response.json({ features: [{ geometry: null }] }),
  ]) {
    const fetched = mock.method(globalThis, "fetch", answer);
    await assert.rejects(searchAddresses("Jalan Rahasia 1"), { status: 502 });
    fetched.mock.restore();
  }
  assert.doesNotMatch(JSON.stringify(warned.mock.calls), /Rahasia/);
  // The next search isn't answered from the failed one, and one lost connection doesn't matter.
  let tries = 0;
  mock.method(globalThis, "fetch", async () => {
    if (++tries === 1) throw new TypeError("fetch failed");
    return Response.json({ features: [surabaya({ housenumber: "1", street: "Jalan Rahasia" })] });
  });
  assert.equal((await searchAddresses("Jalan Rahasia 1")).length, 1);
});

test("emails escape what people typed and link to tracking", () => {
  const { html, text, subject } = writeEmail(
    shipment([stop("A"), stop("B")]),
    { headline: "is on its way", note: "<script>x</script>", at: new Date() },
    person.name,
  );
  assert.ok(!html.includes("<script>") && !html.includes("<b>Ana"));
  assert.match(text, /\/track\?number=TLT-AAAA-BBBB-CCCC/);
  assert.equal(subject, "TLT-AAAA-BBBB-CCCC: your shipment is on its way");
});

test("emails show the logo and where to write to", () => {
  const { html, text } = writeEmail(
    shipment([stop("A"), stop("B")]),
    { headline: "is on its way", at: new Date() },
    person.name,
  );
  // The alt text is all people see while their mail program blocks pictures.
  assert.match(html, new RegExp(`<img src="[^"]+/images/email-logo.png"[^>]+alt="${site.name}"`));
  assert.ok(html.includes(`"mailto:${supportEmail}"`));
  assert.ok(text.includes(supportEmail) && text.endsWith(site.name));
});

test("our tracking numbers get their dashes back, the older ones with GNX too", () => {
  const { numbers } = readTrackingInput("tltaaaabbbbcccc, GNX AAAA BBBB CCCC\nTLT-DDDD-EEEE-FFFF");
  assert.deepEqual(numbers, ["TLT-AAAA-BBBB-CCCC", "GNX-AAAA-BBBB-CCCC", "TLT-DDDD-EEEE-FFFF"]);
});

test("emails and phones are partly hidden", () => {
  assert.equal(maskEmail("budi.santoso@example.com"), "b•••@example.com");
  assert.equal(maskEmail("b@example.com"), "b•••@example.com");
  assert.equal(maskPhone("+62 21 5550 100"), "••• 0100");
  assert.equal(maskPhone("555-0100"), "••• 0100");
  assert.equal(maskPhone("123456"), "•••");
  assert.equal(maskPhone("ask Ana"), "•••");
  const { receiver } = publicTracking(shipment([stop("A"), stop("B")]), []);
  assert.equal(receiver.phone, null);
  assert.equal(receiver.company, null);
  assert.equal(receiver.email, "a•••@example.com");
});

test("the public route drops addresses and rounds the ends, but keeps hubs", () => {
  const { route } = withPublicRoute(
    shipment([
      stop("A", [1.23456, 2.34567], { address: "1 Home St", name: "Ana" }),
      stop("Hub", [5.55555, 6.66666], { name: "Hub 1" }),
      stop("B", [3.45678, 4.56789], { address: "2 Home St" }),
    ]),
  );
  assert.deepEqual(route.map(({ coordinates }) => coordinates), [
    [1.23, 2.35],
    [5.55555, 6.66666],
    [3.46, 4.57],
  ]);
  assert.ok(!route[0].name && !route[0].address && !route[2].address);
  assert.equal(route[1].name, "Hub 1");
});

test("weights and sizes keep the number somebody typed", () => {
  for (const unit of [...weightUnitKeys, ...sizeUnitKeys]) {
    for (const typed of [0.001, 0.1, 1.15, 27.5, 33.333, 12345.678, 9_999_999]) {
      assert.equal(inUnit(toStored(typed, unit), unit), typed, `${typed} ${unit}`);
    }
  }
});

test("customers read weights and sizes in the units of their region", () => {
  const weight = (typed: number, weightUnit: "kg" | "g" | "t" | "lb" | "oz") => {
    const { metric, american } = weightTexts({ weightKg: toStored(typed, weightUnit), weightUnit });
    return [metric, american];
  };
  assert.deepEqual(weight(12.5, "kg"), ["12.5 kg", "27.6 lb"]);
  assert.deepEqual(weight(27.5, "lb"), ["12.5 kg", "27.5 lb"]);
  assert.deepEqual(weight(1250, "kg"), ["1,250 kg", "2,756 lb"]);
  assert.deepEqual(weight(250, "g"), ["250 g", "8.82 oz"]);
  assert.deepEqual(weight(24, "t"), ["24 t", "52,911 lb"]);
  assert.deepEqual(weight(8, "oz"), ["226.8 g", "8 oz"]);
  assert.equal(weightTexts({ weightKg: 4.2 }).typed, "4.2 kg", "from before there were units");

  const box = sizeTexts({ length: 50, width: 40, height: 30.25 });
  assert.equal(box.metric, "50 × 40 × 30.25 cm");
  assert.equal(box.american, "19.7 × 15.7 × 11.9 in");
  const side = (feet: number) => toStored(feet, "ft");
  const container = sizeTexts({ length: side(20), width: side(8), height: side(8.5) }, "ft");
  assert.equal(container.typed, "20 × 8 × 8.5 ft");
  assert.equal(container.metric, "6.1 × 2.44 × 2.59 m");

  assert.equal(valueText({ amount: 1250, currency: "USD" }), "USD\u00a01,250");
  assert.equal(valueText({ amount: 99.5, currency: "EUR" }), "EUR\u00a099.50");

  for (const zone of ["America/New_York", "America/Indiana/Knox", "America/Indianapolis", "Pacific/Honolulu", "US/Pacific"]) {
    assert.ok(poundZones.test(zone), zone);
  }
  for (const zone of ["America/Toronto", "America/Nassau", "America/Mexico_City", "Europe/London", "Asia/Jakarta", "UTC"]) {
    assert.ok(!poundZones.test(zone), zone);
  }
});

/** A shipment as the form gets it. */
const staff = (details: object): StaffShipment => {
  const one = shipment([stop("A"), stop("B")], { details: details as Details });
  return JSON.parse(JSON.stringify(staffView({ ...one, _id: "1" })));
};

test("the form gives back the package as it was, in the units somebody typed", () => {
  const details = {
    packageType: "crate",
    description: "Books",
    pieces: 3,
    weightKg: 12.473790175,
    weightUnit: "lb",
    dimensionsCm: { length: 50.8, width: 25.4, height: 2.54 },
    sizeUnit: "in",
    declaredValue: { amount: 5, currency: "USD" },
    instructions: "Keep dry.",
  };
  const typed = toTyped(staff(details));
  assert.equal(typed.details.weight, 27.5);
  assert.deepEqual(typed.details.size, { length: 20, width: 10, height: 1 });
  assert.deepEqual(toInput(typed).details, details);

  // The lists always have a unit and a currency, also when nothing was typed beside them.
  const empty = { packageType: "box", description: "x", pieces: 1, weight: 1 } as const;
  const lists = { weightUnit: "g", sizeUnit: "ft", declaredValue: { currency: "USD" } } as const;
  const input = toInput({ ...typed, details: { ...empty, ...lists } as never });
  assert.deepEqual(input.details, {
    packageType: "box",
    description: "x",
    pieces: 1,
    weightUnit: "g",
    weightKg: 0.001,
  });
});

test("shipments from before package types and units still work", () => {
  const old = {
    description: "Books",
    pieces: 1,
    weightKg: 2,
    dimensionsCm: { length: 5, width: 4, height: 3 },
    reference: "Order 7",
  };
  const saved = staff(old);
  assert.ok(!("reference" in saved.details), "it is gone from the form, so it must not come back");
  const before = toInput(toTyped(saved));
  assert.deepEqual(changesIn(before, toInput(toTyped(saved))), {});
  const { weightKg, weightUnit, sizeUnit } = before.details;
  assert.deepEqual([weightKg, weightUnit, sizeUnit], [2, "kg", "cm"]);

  const tracking = publicTracking(shipment([stop("A"), stop("B")], { details: old }), []);
  assert.equal(tracking.packageTypeLabel, null);
  assert.equal(weightTexts(tracking).american, "4.41 lb");
  assert.ok(!JSON.stringify(tracking).includes("Order 7"));
});

/** Makes a label, and lists the texts that need a picture because Inter doesn't have the letters. */
async function label(more: Partial<Shipment>, link = "https://example.com/track?number=1") {
  const font = (name: string) =>
    new Uint8Array(readFileSync(`src/fonts/Inter-${name}.ttf`)).buffer;
  const pictures: string[] = [];
  const pixel =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAQAAAABCAIAAAB2XpiaAAAAD0lEQVR4nGM8cfY6AwwAABqvAm4/Z3l4AAAAAElFTkSuQmCC";
  const saved = { ...shipment([stop("A"), stop("B")], more), _id: 1 };
  const file = await makeLabel(
    { ...staffLabel(JSON.parse(JSON.stringify(staffView(saved)))), link },
    {
      regular: font("Regular"),
      bold: font("Bold"),
      drawText: (text, { size }) => ({
        height: size,
        png: () => {
          pictures.push(text);
          return pixel;
        },
      }),
    },
  );
  return { pdf: Buffer.from(await file.arrayBuffer()).toString("latin1"), pictures };
}

test("a label is one page, however much is on it", async () => {
  const link = "https://example.com/track?number=TLT-AAAA-BBBB-CCCC";
  const { pdf } = await label({}, link);
  assert.match(pdf, /^%PDF-/);
  assert.match(pdf, /\/Count 1\b/);
  assert.ok(pdf.includes(`/URI (${link})`));

  const long = (length: number) => "Rindfleischetikettierung ".repeat(50).slice(0, length);
  const party = { name: long(120), company: long(120), phone: "555 0100", address: long(300) };
  const everything = await label({
    shipper: { ...person, ...party },
    receiver: { ...person, ...party },
    details: { description: long(500), pieces: 1, weightKg: 1, instructions: long(1000) },
    route: Array.from({ length: 22 }, () => stop("A", undefined, { name: long(120) })),
  });
  assert.match(everything.pdf, /\/Count 1\b/);
});

test("a label has the letters of every language", async () => {
  const receiver = { ...person, name: "Łukasz Şahin", address: "ул. Щорса 7", city: "Đà Nẵng" };
  assert.deepEqual((await label({ receiver })).pictures, []);
  const { pictures } = await label({
    receiver: { ...receiver, name: "山田 花子", address: "شارع الملك 5" },
  });
  assert.deepEqual(pictures, ["山田 花子", "شارع الملك 5"]);
});

test("a label for customers only has what their page shows", () => {
  const party = { ...person, phone: "+62 21 5550 0100", address: "1 Main St" };
  const saved = shipment(
    [
      stop("A", undefined, { name: "Ana's shed", address: "Door code 77" }),
      stop("Hub", undefined, { name: "Hub 1" }),
      stop("B"),
    ],
    {
      shipper: party,
      receiver: party,
      eta: new Date("2027-01-04"),
      details: {
        packageType: "crate",
        description: "Books",
        pieces: 2,
        weightKg: 12.5,
        dimensionsCm: { length: 5, width: 4, height: 3 },
        declaredValue: { amount: 1250, currency: "USD" },
        instructions: "Door code 77",
      },
    },
  );
  const { shipper, receiver, details, ...rest } = customerLabel(publicTracking(saved, []));
  assert.deepEqual(shipper, receiver);
  assert.equal(shipper.address, "1 Main St");
  assert.equal(shipper.phone, "••• 0100");
  assert.equal(shipper.email, "a•••@example.com");
  assert.deepEqual(details, {
    packageType: "crate",
    description: "Books",
    pieces: 2,
    weightKg: 12.5,
    weightUnit: "kg",
    dimensionsCm: { length: 5, width: 4, height: 3 },
    sizeUnit: "cm",
    declaredValue: { amount: 1250, currency: "USD" },
  });
  const staff = staffLabel(JSON.parse(JSON.stringify(staffView({ ...saved, _id: 1 }))));
  assert.deepEqual(rest, {
    trackingNumber: staff.trackingNumber,
    methodLabel: "Air freight",
    createdAt: staff.createdAt,
    eta: "2027-01-04T00:00:00.000Z",
    stops: ["A", "Hub 1", "B"],
    link: staff.link,
  });
  assert.equal(staff.details.instructions, "Door code 77");
  assert.equal(staff.shipper.phone, "+62 21 5550 0100");
  assert.deepEqual(staff.stops, ["Ana's shed", "Hub 1", "B"]);
});

test("the code on a label never opens this computer", () => {
  for (const [url, expected] of [
    ["http://localhost:3000", `https://${site.domain}`],
    ["http://127.0.0.1:3000/", `https://${site.domain}`],
    ["https://shipping.example.com/", "https://shipping.example.com"],
  ]) {
    process.env.APP_URL = url;
    assert.equal(env.publicUrl, expected);
  }
});

test("the menu knows whether somebody is logged in", () => {
  const home = "http://localhost:3000";
  const session = `${sessionCookie}=x`;
  const [yes, no] = [`${staffCookie}=1`, `${staffCookie}=0`];
  /** Where somebody with these cookies ends up, and what happens to the cookie for the menu. */
  const visit = (path: string, ...cookies: string[]) => {
    const headers = { cookie: cookies.join("; ") };
    const answer = proxy(new NextRequest(home + path, { headers }));
    const cookie = answer.cookies.get(staffCookie);
    // A page with somebody's cookie must not be kept for others.
    assert.equal(answer.headers.get("cache-control"), cookie ? "private, no-store" : null);
    return [
      answer.headers.get("location")?.replace(home, "") ?? "stays",
      cookie ? cookie.value || "removed" : "as it was",
    ];
  };
  assert.deepEqual(visit("/admin"), ["/login?next=%2Fadmin", "as it was"]);
  assert.deepEqual(visit("/login"), ["stays", "as it was"]);

  assert.deepEqual(visit("/admin", session), ["stays", "1"]);
  assert.deepEqual(visit("/login", session), ["/admin", "1"]);
  assert.deepEqual(visit("/about", session), ["stays", "1"]);
  assert.deepEqual(visit("/admin", session, yes), ["stays", "as it was"]);

  assert.deepEqual(visit("/login", yes), ["stays", "removed"]);
  assert.deepEqual(visit("/admin", yes), ["/login?next=%2Fadmin", "removed"]);
  // The admin area didn't accept the session any more. A new login counts again.
  assert.deepEqual(visit("/login?next=%2Fadmin", session, yes), ["stays", "0"]);
  assert.deepEqual(visit("/admin", session, no), ["stays", "1"]);

  const everyPage = config.matcher.find((entry) => typeof entry === "object")!;
  assert.equal(everyPage.has[0].key, sessionCookie);
  assert.equal(everyPage.missing[0].key, staffCookie);
});

test("input rules", () => {
  const party = { name: "A", email: "a@example.com", city: "C", country: "D" };
  const place = { city: "C", country: "D" };
  const good = {
    shipper: party,
    receiver: party,
    details: { packageType: "car", description: "x", pieces: 1, weightKg: 1 },
    method: "air",
    from: place,
    to: place,
    eta: "2026-12-31",
  };
  assert.equal(createShipment.parse(good).eta?.toISOString(), "2026-12-31T23:59:59.000Z");
  for (const bad of [
    { eta: "31/12/2026" },
    { status: "delivered" },
    { method: "teleport" },
    { from: { ...place, coordinates: [-6.2, 106.8] } },
    { details: { ...good.details, pieces: 0 } },
    { details: { ...good.details, packageType: undefined } },
    { details: { ...good.details, packageType: "ufo" } },
    { details: { ...good.details, weightUnit: "cm" } },
  ]) {
    assert.ok(!createShipment.safeParse({ ...good, ...bad }).success, JSON.stringify(bad));
  }
  for (const packageType of Object.keys(packageTypes)) {
    const details = { ...good.details, packageType };
    assert.ok(createShipment.safeParse({ ...good, details }).success, packageType);
  }
  assert.ok(
    !recordEvent.safeParse({ type: "status", status: "customs", occurredAt: "2999-01-01" }).success,
  );
});
