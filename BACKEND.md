# Trust Lane Transport backend

`BUILD_PROMPT.md` covers the public website and says "no backend". This file covers the
shipment management API that was added afterwards. It lives in the same Next.js app. The
admin pages under `/admin` use it, see [README.md](README.md).

## Plan and decisions

| Need | How it is built |
|---|---|
| Manage shipments | Create, read, update and delete under `/api/shipments`, for signed-in staff only |
| Shipper, receiver, details, from/to, ETA, method, status | Fields on one `shipments` document |
| Ledger | `shipmentevents`: every change adds a record; records are never edited or deleted. A shipment and its ledger record are saved in one transaction, so they cannot disagree |
| Transit tree | The route is an ordered list of stops (origin, hubs, destination). The API returns each stop with its state and the events that happened there |
| Live map | Staff or a GPS device post positions. The API returns GeoJSON ready for Mapbox, and a live stream tells open pages when something changed |
| Email updates | Nodemailer with a Gmail app password. Every email is recorded with its result and can be resent |
| Missing keys | Everything else works without them. Emails are recorded as `skipped`, and coordinates come from the built-in list of cities in `src/server/cities.json` |
| Mistakes | Recording an earlier stop again, or `pending` or `picked_up`, takes back what came after it. Customers no longer see those steps, the ledger keeps them |
| Privacy | Anyone with the tracking number sees the sender's and receiver's name, company and address, with email and phone partly hidden (`b•••@example.com`, `••• 0100`), and the whole package with its value. Internal notes and instructions stay private. Origin, destination and live position are rounded to about 1 km |

## Run it

```bash
npm run db:up         # only without Atlas: MongoDB in Docker, container generix-mongo, port 27018
npm run user:create   # staff login from ADMIN_EMAIL / ADMIN_PASSWORD in .env.local
npm run dev
npm run check:keys    # tries every key in .env.local, sends no email
npm run test:api      # needs `npm run dev` running; removes its own test data
npm run seed:demo     # three made-up shipments, email off; add "-- --remove" to delete them
```

Run `user:create` again to change a password, or with another email to add a person.

`user:create`, `test:api` and `seed:demo` write to the database in `.env.local`. Don't run the last
two when that is the one with your real customers.

## Keys to add in `.env.local`

| Key | What works once it is set |
|---|---|
| `GMAIL_USER`, `GMAIL_APP_PASSWORD` | Email updates |
| `MAPBOX_ACCESS_TOKEN` | Street addresses on the map instead of only cities, and road legs that follow real roads |
| `NEXT_PUBLIC_MAPBOX_TOKEN` | The map in the browser (front end). Must start with `pk.` |
| `TRACKER_API_KEY` | GPS devices posting positions. Already generated |
| `PHOTON_URL` | Optional. Your own [Photon](https://github.com/komoot/photon) server for the address search, in place of the free public one at `photon.komoot.io` |

- Mapbox only allows storing looked-up coordinates from its **permanent** geocoding, which
  needs a payment card on the Mapbox account. Without one, the built-in list of cities is
  used, as when there is no key.
- Photon's public server slows down or blocks anybody who asks a lot. So the form waits until
  somebody stops typing, and the server keeps the answers in memory for an hour. Photon gets
  the typed text and the rounded position of the last address, and nothing about the person
  or the shipment.
- Gmail limits how many emails an account can send per day.
- In production also set `APP_URL`, `MONGODB_URI` (a replica set such as Atlas, with a
  password) and a new `TRACKER_API_KEY`. Login cookies then need HTTPS.

## API

JSON in and out. Dates are ISO 8601 UTC. Coordinates are `[longitude, latitude]`.
Types for the front end are in `src/lib/shipments.ts`; input rules are in
`src/server/shipments/schemas.ts`.

Errors always look like this. `fields` is there when an input is wrong:

```json
{ "error": { "code": "invalid", "message": "Some fields need attention.", "fields": { "shipper.email": "Enter a valid email address." } } }
```

### Public

| Request | Answer |
|---|---|
| `GET /api/track/{number}` | `Tracking`, including `transitTree` |
| `GET /api/track?number=A,B` | `{ items: Tracking[], notFound: string[] }`, up to 10 |
| `GET /api/track/{number}/map` | `ShipmentMap` (GeoJSON and `bounds`) |
| `GET /api/track/{number}/stream` | Server-sent events named `tracking`, one now and one after each change |
| `GET /api/health` | `{ ok: true }` when the database answers |

Server components can call `getTracking(number)` from `src/server/tracking.ts` directly.

Text that staff type into a public event's `note` and `place`, or into a position's `label`,
is shown to customers as written.

### Login

| Request | Body |
|---|---|
| `POST /api/auth/login` | `{ email, password }`. Sets an HTTP-only cookie for 7 days |
| `POST /api/auth/logout` | |
| `GET /api/auth/me` | |

Ten wrong passwords for one email block it for 15 minutes.

The browser hides the login cookie, `trustlane_session`, from scripts. So `src/proxy.ts` also
sets `trustlane_staff`, which ends at the same time. It only tells the website to show
"Dashboard" in place of "Login", and gives access to nothing.

### Shipments (login needed)

| Request | Notes |
|---|---|
| `GET /api/shipments` | `q`, `status`, `late=true`, `method`, `sort`, `page`, `limit`. `sort` is `newest`, `oldest`, `updated`, or `eta` for only those that still have to arrive |
| `POST /api/shipments` | Create. Answers `{ shipment, warnings }`. `trackingNumber` is optional: the form sends the one it already showed. `409` when it was used before |
| `GET /api/shipments/stats` | `{ total, active, overdue, byStatus }` |
| `GET /api/shipments/{id}` | `{ shipment, transitTree }` |
| `PATCH /api/shipments/{id}` | Each field sent replaces that whole field. `eta: null` removes it |
| `DELETE /api/shipments/{id}` | Hides it everywhere. The record and its ledger stay in the database |
| `GET /api/shipments/{id}/events` | The full ledger, newest first |
| `POST /api/shipments/{id}/events` | Change the status or record progress, see below |
| `POST /api/shipments/{id}/location` | `{ coordinates, label?, at? }`. Login, or `Authorization: Bearer <TRACKER_API_KEY>` |
| `GET /api/shipments/{id}/map` | Like the public map, with exact points |
| `GET /api/shipments/{id}/emails` | Emails and whether they were sent |
| `POST /api/emails/{id}/resend` | Send one again |
| `GET /api/places?q=` | City suggestions from the built-in list, with country, coordinates and, in the United States, Canada and Australia, the state or province. `paris, tx` and `paris, france` work too |
| `GET /api/addresses?q=&near=` | Street addresses from Photon: address, city, region, postal code, country and coordinates. What is close to `near`, such as `106.85,-6.21`, comes first. `match` is `house`, `street` (nobody checked the house number) or `place` (found by its name) |
| `GET /api/geocode?q=` | Address suggestions from Mapbox. The admin pages don't use it |

Create:

```json
{
  "shipper":  { "name": "Ana", "email": "ana@example.com", "phone": "555-0100", "address": "1 Main St", "city": "Jakarta", "country": "Indonesia" },
  "receiver": { "name": "Ben", "email": "ben@example.com", "city": "Paris", "country": "France" },
  "details":  {
    "packageType": "crate", "description": "Books", "pieces": 2, "weightKg": 12.5,
    "dimensionsCm": { "length": 50, "width": 40, "height": 30 },
    "declaredValue": { "amount": 250, "currency": "USD" }, "instructions": "Keep dry."
  },
  "method": "air",
  "from": { "city": "Jakarta", "country": "Indonesia", "coordinates": [106.84, -6.2] },
  "via":  [{ "name": "Changi Hub", "city": "Singapore", "country": "Singapore" }],
  "to":   { "city": "Paris", "country": "France", "method": "road" },
  "eta": "2027-01-15"
}
```

- **Package types:** the keys of `packageTypes` in `src/lib/shipments.ts`, such as `box`, `crate`,
  `container`, `car` or `pet_crate`. A new shipment needs one. Shipments from before have none.
- `weightKg` and `dimensionsCm` are always in kilograms and centimetres. The optional
  `weightUnit` (`kg`, `g`, `t`, `lb`, `oz`) and `sizeUnit` (`cm`, `m`, `in`, `ft`) only remember
  what somebody typed, so that forms and labels show it like that again.
- **Methods:** `air`, `sea`, `road`, `rail`. A stop's own `method` says how the shipment gets there.
- **Statuses:** `pending`, `picked_up`, `in_transit`, `customs`, `out_for_delivery`,
  `delivered`, `delivery_failed`, `on_hold`, `returned`, `cancelled`.
- An `eta` without a time means the end of that day, UTC.
- A place without `coordinates` is looked up. If nobody knows it, `warnings` says so.
- When changing `via`, send every hub, with the `id` of those to keep.

Events:

```json
{ "type": "status", "status": "customs", "note": "Waiting for papers", "place": "Paris" }
{ "type": "arrived", "stopId": "…" }
{ "type": "departed", "stopId": "…" }
{ "type": "note", "note": "Called the receiver" }
```

`occurredAt`, `public` and `notify` are optional. Notes are private unless `public` is true.

### Emails

The shipper and receiver get one when a shipment is created, its status changes, it arrives at
or leaves a stop, or its estimated arrival changes. Turn it off per person with the shipment's
`notifications`, or for one change with `notify: false`. Position updates never send email.
Emails skipped before Gmail was set up are not sent later by themselves; use resend.
Each has the customers' label attached, which `src/server/label.ts` makes while sending. If that
fails, the email is recorded as `failed` and can be sent again. Names in other scripts, such as
Chinese or Arabic, need a font on the server that has those letters (on Linux: the Noto fonts).
They come from `GMAIL_USER`. Replies go to `supportEmail` in `src/content/site.ts`.
