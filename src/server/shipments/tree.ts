import {
  closedStatuses,
  methods,
  packageTypes,
  statuses,
  type LngLat,
  type PublicParty,
  type StopRole,
  type StopState,
  type Tracking,
  type TreeEvent,
  type TreeStop,
} from "@/lib/shipments";
import type { Details, EmailRecord, Party, Shipment, ShipmentEvent, Stop } from "../models";

const iso = (date?: Date | null) => date?.toISOString() ?? null;
export const placeName = (stop: Stop) =>
  stop.name ? `${stop.name}, ${stop.city}` : `${stop.city}, ${stop.country}`;

export function roleOf(route: Stop[], index: number): StopRole {
  return index === 0 ? "origin" : index === route.length - 1 ? "destination" : "hub";
}

/** The furthest stop the shipment has reached. It always starts at the origin. */
export function lastReached(route: Stop[]) {
  return Math.max(0, route.findLastIndex((stop) => stop.arrivedAt || stop.departedAt));
}

export function stopState(route: Stop[], index: number): StopState {
  const reached = lastReached(route);
  if (index !== reached) return index < reached ? "completed" : "upcoming";
  if (index === route.length - 1) return "completed";
  return route[index].departedAt ? "completed" : "current";
}

export function eventTitle(event: ShipmentEvent) {
  switch (event.type) {
    case "created":
      return "Shipment created";
    case "status":
      return event.status ? statuses[event.status] : "Status updated";
    case "arrived":
      return `Arrived at ${event.place}`;
    case "departed":
      return `Departed from ${event.place}`;
    case "eta":
      return "Estimated arrival updated";
    case "location":
      return "Position updated";
    case "note":
      return "Note";
    case "edited":
      return "Details edited";
    case "deleted":
      return "Shipment deleted";
  }
}

const toTreeEvent = (event: ShipmentEvent): TreeEvent => ({
  id: String(event._id),
  type: event.type,
  title: eventTitle(event),
  status: event.status ?? null,
  place: event.place ?? null,
  note: event.note ?? null,
  at: event.at.toISOString(),
});

/** Stops in travel order, each holding its own events. `events` must be oldest first. */
export function transitTree(shipment: Shipment, events: ShipmentEvent[]): TreeStop[] {
  const { route } = shipment;
  const branches: TreeEvent[][] = route.map(() => []);
  for (const event of events) {
    const own = event.stopId
      ? route.findIndex((stop) => stop._id.equals(event.stopId!))
      : -1;
    // An arrival or departure that was taken back, or got another time, no longer counts.
    const recorded = event.type === "arrived" ? "arrivedAt" : "departedAt";
    if (own >= 0 && (event.type === "arrived" || event.type === "departed")) {
      if (route[own][recorded]?.getTime() !== event.at.getTime()) continue;
    }
    // An event without a stop belongs to the last one reached by then.
    const index =
      own >= 0
        ? own
        : Math.max(
            0,
            route.findLastIndex((stop) => {
              const reached = stop.arrivedAt ?? stop.departedAt;
              return reached && reached <= event.at;
            }),
          );
    branches[index].push(toTreeEvent(event));
  }
  return route.map((stop, index) => ({
    id: String(stop._id),
    role: roleOf(route, index),
    name: stop.name ?? stop.city,
    city: stop.city,
    country: stop.country,
    coordinates: stop.coordinates ?? null,
    method: index === 0 ? null : (stop.method ?? shipment.method),
    state: stopState(route, index),
    plannedArrival: iso(
      stop.plannedArrival ?? (index === route.length - 1 ? shipment.eta : undefined),
    ),
    arrivedAt: iso(stop.arrivedAt),
    departedAt: iso(stop.departedAt),
    events: branches[index],
  }));
}

const isOverdue = ({ eta, status }: Shipment) =>
  Boolean(eta && eta.getTime() < Date.now() && !closedStatuses.includes(status));

const coarse = ([longitude, latitude]: LngLat): LngLat => [
  Math.round(longitude * 100) / 100,
  Math.round(latitude * 100) / 100,
];

/**
 * The same shipment with a route customers may see. The two ends lose their own
 * name and address, and exact points are rounded to about 1 km.
 */
export function withPublicRoute(shipment: Shipment): Shipment {
  const last = shipment.route.length - 1;
  return {
    ...shipment,
    route: shipment.route.map((stop, index) =>
      index > 0 && index < last
        ? stop
        : {
            ...stop,
            name: undefined,
            address: undefined,
            coordinates: stop.coordinates && coarse(stop.coordinates),
          },
    ),
    position: shipment.position && {
      ...shipment.position,
      coordinates: coarse(shipment.position.coordinates),
    },
  };
}

/** Always three dots, so the length isn't given away. */
export function maskEmail(email: string) {
  const at = email.lastIndexOf("@");
  return `${[...email.slice(0, at)][0] ?? ""}•••${email.slice(at)}`;
}

/** The last four digits, or none when they would be most of the number. */
export function maskPhone(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.length < 7 ? "•••" : `••• ${digits.slice(-4)}`;
}

/** Lists every field, so a new private one can't slip through. */
const publicParty = (party: Party): PublicParty => ({
  name: party.name,
  company: party.company ?? null,
  address: party.address ?? null,
  city: party.city,
  region: party.region ?? null,
  postalCode: party.postalCode ?? null,
  country: party.country,
  email: maskEmail(party.email),
  phone: party.phone ? maskPhone(party.phone) : null,
});

/** Everything about the package. The instructions can hold a door code, so staff keep those. */
const publicPackage = (details: Details) => ({
  packageType: details.packageType ?? null,
  packageTypeLabel: details.packageType ? packageTypes[details.packageType] : null,
  description: details.description,
  pieces: details.pieces,
  weightKg: details.weightKg,
  weightUnit: details.weightUnit ?? "kg",
  dimensionsCm: details.dimensionsCm ?? null,
  sizeUnit: details.sizeUnit ?? "cm",
  declaredValue: details.declaredValue ?? null,
});

export function publicTracking(shipment: Shipment, events: ShipmentEvent[]): Tracking {
  const safe = withPublicRoute(shipment);
  const from = safe.route[0];
  const to = safe.route.at(-1)!;
  return {
    trackingNumber: safe.trackingNumber,
    status: safe.status,
    statusLabel: statuses[safe.status],
    method: safe.method,
    methodLabel: methods[safe.method],
    shipper: publicParty(safe.shipper),
    receiver: publicParty(safe.receiver),
    from: { city: from.city, country: from.country },
    to: { city: to.city, country: to.country },
    eta: iso(safe.eta),
    overdue: isOverdue(safe),
    deliveredAt: iso(safe.deliveredAt),
    ...publicPackage(safe.details),
    position: safe.position
      ? {
          coordinates: safe.position.coordinates,
          label: safe.position.label ?? null,
          at: safe.position.at.toISOString(),
        }
      : null,
    transitTree: transitTree(safe, events),
    createdAt: safe.createdAt.toISOString(),
    updatedAt: safe.updatedAt.toISOString(),
  };
}

/** One ledger record, for staff. */
export const staffEvent = (event: ShipmentEvent) => ({
  id: String(event._id),
  type: event.type,
  title: eventTitle(event),
  status: event.status ?? null,
  stopId: event.stopId ? String(event.stopId) : null,
  place: event.place ?? null,
  coordinates: event.coordinates ?? null,
  note: event.note ?? null,
  changed: event.changed ?? [],
  public: event.public,
  actor: event.actor,
  at: event.at,
  createdAt: event.createdAt,
});

/** Only what the form knows. Old shipments can have a reference, which is gone now. */
const staffPackage = (details: Details) => ({
  packageType: details.packageType,
  description: details.description,
  pieces: details.pieces,
  weightKg: details.weightKg,
  weightUnit: details.weightUnit,
  dimensionsCm: details.dimensionsCm,
  sizeUnit: details.sizeUnit,
  declaredValue: details.declaredValue,
  instructions: details.instructions,
});

type SavedEmail = Omit<EmailRecord, "html" | "text"> & { _id: unknown };

/** One email and whether it was sent, for staff. */
export const staffEmail = (email: SavedEmail) => ({
  id: String(email._id),
  to: email.to,
  subject: email.subject,
  status: email.status,
  error: email.error ?? null,
  attempts: email.attempts,
  sentAt: email.sentAt ?? null,
  createdAt: email.createdAt,
});

/** Everything about a shipment, for staff. */
export function staffView(shipment: Shipment & { _id: unknown }) {
  const { route, eta, deliveredAt, position } = shipment;
  const stops = route.map(({ _id: stopId, ...stop }, index) => ({
    id: String(stopId),
    role: roleOf(route, index),
    state: stopState(route, index),
    ...stop,
  }));
  return {
    id: String(shipment._id),
    trackingNumber: shipment.trackingNumber,
    shipper: shipment.shipper,
    receiver: shipment.receiver,
    details: staffPackage(shipment.details),
    status: shipment.status,
    statusLabel: statuses[shipment.status],
    method: shipment.method,
    methodLabel: methods[shipment.method],
    eta: eta ?? null,
    overdue: isOverdue(shipment),
    deliveredAt: deliveredAt ?? null,
    position: position ?? null,
    from: stops[0],
    via: stops.slice(1, -1),
    to: stops.at(-1)!,
    notifications: shipment.notifications,
    createdAt: shipment.createdAt,
    updatedAt: shipment.updatedAt,
  };
}
