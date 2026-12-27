import mongoose, { Types, type ClientSession } from "mongoose";
import { closedStatuses, statuses, type Status } from "@/lib/shipments";
import { makeTrackingNumber } from "@/lib/tracking/numbers";
import { findCity } from "../cities";
import { formatDate, queueEmails, type Update } from "../email";
import { env } from "../env";
import { ApiError, notFound } from "../http";
import { geocode } from "../mapbox";
import {
  Emails,
  Events,
  Shipments,
  type Shipment,
  type ShipmentDoc,
  type ShipmentEvent,
  type Stop,
} from "../models";
import type {
  CreateInput,
  EventInput,
  ListInput,
  LocationInput,
  PageInput,
  PlaceInput,
  UpdateInput,
} from "./schemas";
import { lastReached, placeName } from "./tree";

export type Change = { shipment: Shipment & { _id: Types.ObjectId }; emailIds: Types.ObjectId[] };

/**
 * Fills in missing coordinates: the address with Mapbox, or else the city from the
 * built-in list. A place nobody knows is a warning, never a lost shipment.
 */
async function locate<T extends PlaceInput>(places: T[]) {
  const warnings: string[] = [];
  const located = await Promise.all(
    places.map(async (place): Promise<T> => {
      if (place.coordinates) return place;
      const address = [place.address, place.city, place.country].filter(Boolean).join(", ");
      try {
        const [found] = env.mapboxToken ? await geocode(address, 1) : [];
        if (found) return { ...place, coordinates: found.coordinates };
      } catch (error) {
        console.warn("Address lookup:", error instanceof Error ? error.message : error);
      }
      const city = await findCity(place.city, place.country);
      if (city) return { ...place, coordinates: city.coordinates };
      warnings.push(`${place.city}, ${place.country} was not found, so it won't be on the map.`);
      return place;
    }),
  );
  return { located, warnings };
}

type LedgerEntry = Omit<ShipmentEvent, "_id" | "shipmentId" | "createdAt">;
type Outcome = { entries: LedgerEntry[]; email?: Update };

/** Saves a shipment, its ledger entries and its emails together, or none of them. */
async function commit(shipment: ShipmentDoc, outcome: Outcome, session: ClientSession) {
  shipment.revision += 1;
  await shipment.save({ session });
  await Events.insertMany(
    outcome.entries.map((entry) => ({ ...entry, shipmentId: shipment._id })),
    { session },
  );
  const saved = shipment.toObject();
  const emailIds = outcome.email ? await queueEmails(saved, outcome.email, session) : [];
  return { shipment: saved, emailIds };
}

/** Runs again by itself if someone else changes the same shipment at the same moment. */
async function change(id: string, apply: (shipment: ShipmentDoc) => Outcome): Promise<Change> {
  return mongoose.connection.transaction(async (session) => {
    const shipment = await Shipments.findOne({ _id: id, deletedAt: null }).session(session);
    if (!shipment) throw notFound("The shipment");
    return commit(shipment, apply(shipment), session);
  });
}

const numberTaken = () =>
  new ApiError(409, "number_taken", "There already is a shipment with this tracking number.");

export async function createShipment(input: CreateInput, actor: string) {
  const { from, via, to, notify, trackingNumber = makeTrackingNumber(), ...fields } = input;
  // Checked first so that sending a form twice doesn't cost map lookups.
  if (await Shipments.exists({ trackingNumber })) throw numberTaken();
  const { located, warnings } = await locate([from, ...via, to]);
  const now = new Date();
  const saved = await mongoose.connection.transaction(async (session) => {
    const shipment = new Shipments({
      ...fields,
      trackingNumber,
      status: "pending",
      route: located,
    });
    return commit(
      shipment,
      {
        entries: [
          {
            type: "created",
            status: "pending",
            stopId: shipment.route[0]._id,
            place: `${from.city}, ${from.country}`,
            public: true,
            actor,
            at: now,
          },
        ],
        email: notify ? { headline: "has been registered", at: now } : undefined,
      },
      session,
    );
  }).catch((error) => {
    // Sent twice at the same moment. The number is the only thing that must be unique.
    if (error instanceof mongoose.mongo.MongoServerError && error.code === 11000) {
      throw numberTaken();
    }
    throw error;
  });
  return { ...saved, warnings };
}

export async function updateShipment(id: string, input: UpdateInput, actor: string) {
  const { from, via, to, eta, notify, ...fields } = input;
  const sent = [...(from ? [from] : []), ...(via ?? []), ...(to ? [to] : [])];
  // Checked first so an unknown id doesn't cost map lookups.
  if (sent.length) await getShipment(id);
  const { located, warnings } = await locate(sent);
  const places = [...located];
  const newFrom = from && places.shift();
  const newTo = to && places.pop();
  const now = new Date();

  const saved = await change(id, (shipment) => {
    const changed = Object.keys(fields);
    shipment.set(fields);

    if (newFrom || newTo || via) {
      const old = shipment.toObject().route;
      const keepProgress = (stop: Stop, place: PlaceInput): Stop => ({
        ...place,
        _id: stop._id,
        arrivedAt: stop.arrivedAt,
        departedAt: stop.departedAt,
      });
      const hubs = old.slice(1, -1);
      const newHubs = places.map((place, index): Stop => {
        const { id: stopId, ...rest } = { id: undefined, ...place };
        if (!stopId) return { ...rest, _id: new Types.ObjectId() };
        const known = hubs.find((stop) => stop._id.equals(stopId));
        if (!known) {
          throw new ApiError(400, "invalid", "Some fields need attention.", {
            [`via.${index}.id`]: "This stop is not on the route.",
          });
        }
        return keepProgress(known, rest);
      });
      if (new Set(newHubs.map(({ _id }) => String(_id))).size < newHubs.length) {
        throw new ApiError(400, "invalid", "Some fields need attention.", {
          via: "The same stop id is used twice.",
        });
      }
      shipment.set("route", [
        newFrom ? keepProgress(old[0], newFrom) : old[0],
        ...(via ? newHubs : hubs),
        newTo ? keepProgress(old.at(-1)!, newTo) : old.at(-1)!,
      ]);
      if (newFrom) changed.push("from");
      if (via) changed.push("via");
      if (newTo) changed.push("to");
    }

    const entries: LedgerEntry[] = [];
    let email: Update | undefined;
    if (eta !== undefined && eta?.getTime() !== shipment.eta?.getTime()) {
      shipment.set("eta", eta ?? undefined);
      entries.push({
        type: "eta",
        note: eta ? `New estimate: ${formatDate(eta)}` : "Estimate removed",
        public: true,
        actor,
        at: now,
      });
      if (notify && eta) email = { headline: "has a new estimated arrival", at: now };
    }
    if (changed.length) {
      entries.push({ type: "edited", changed, public: false, actor, at: now });
    }
    return { entries, email };
  });
  return { ...saved, warnings };
}

const headlines: Record<Status, string> = {
  pending: "has been registered",
  picked_up: "has been picked up",
  in_transit: "is on its way",
  customs: "is in customs",
  out_for_delivery: "is out for delivery",
  delivered: "has been delivered",
  delivery_failed: "could not be delivered",
  on_hold: "is on hold",
  returned: "has been returned to the sender",
  cancelled: "has been cancelled",
};

function requireOpen(shipment: Shipment) {
  if (closedStatuses.includes(shipment.status)) {
    throw new ApiError(
      409,
      "shipment_closed",
      `This shipment is closed (${statuses[shipment.status].toLowerCase()}). Change its status first.`,
    );
  }
}

/** Moves the live position, unless something newer is already known. */
function moveTo(shipment: ShipmentDoc, coordinates: Stop["coordinates"], label: string, at: Date) {
  if (coordinates && !(shipment.position && shipment.position.at > at)) {
    shipment.set("position", { coordinates, label, at });
  }
}

/**
 * What staff record last is where the shipment is, so the stops after it haven't
 * been reached. This is also how a mistake is taken back.
 */
function forgetAfter(shipment: ShipmentDoc, index: number) {
  const later = shipment.route.slice(index + 1).filter((stop) => stop.arrivedAt || stop.departedAt);
  for (const stop of later) {
    stop.arrivedAt = undefined;
    stop.departedAt = undefined;
  }
  if (later.length > 0) shipment.position = undefined;
}

function applyStatus(shipment: ShipmentDoc, status: Status, at: Date) {
  const origin = shipment.route[0];
  const destination = shipment.route.at(-1)!;
  if (status === "pending" || status === "picked_up") {
    // Both mean that it is still where it starts.
    if (origin.departedAt) shipment.position = undefined;
    origin.departedAt = undefined;
    forgetAfter(shipment, 0);
  }
  if (shipment.status === "delivered" && status !== "delivered") {
    // "Delivered" was a mistake, so take back what it filled in.
    if (destination.arrivedAt?.getTime() === shipment.deliveredAt?.getTime()) {
      destination.arrivedAt = undefined;
    }
    shipment.deliveredAt = undefined;
  }
  shipment.status = status;
  if (status === "in_transit" && lastReached(shipment.route) === 0) origin.departedAt ??= at;
  if (status === "delivered") {
    origin.departedAt ??= at;
    destination.arrivedAt ??= at;
    shipment.deliveredAt = at;
    moveTo(shipment, destination.coordinates, `${destination.city}, ${destination.country}`, at);
  }
}

function applyStop(
  shipment: ShipmentDoc,
  input: Extract<EventInput, { type: "arrived" | "departed" }>,
  at: Date,
) {
  requireOpen(shipment);
  const invalid = (message: string) =>
    new ApiError(400, "invalid", "Some fields need attention.", { stopId: message });
  const index = shipment.route.findIndex((stop) => stop._id.equals(input.stopId));
  if (index < 0) throw invalid("This stop is not on the route.");
  const stop = shipment.route[index];

  forgetAfter(shipment, index);
  if (input.type === "arrived") {
    if (index === 0) throw invalid("A shipment starts at its origin, so it can't arrive there.");
    // It is back at a stop it had left.
    if (stop.departedAt) shipment.position = undefined;
    stop.arrivedAt = at;
    stop.departedAt = undefined;
  } else {
    if (index === shipment.route.length - 1) {
      throw invalid("A shipment can't depart from its destination.");
    }
    if (stop.arrivedAt && stop.arrivedAt > at) {
      throw invalid("It can't depart before it arrived.");
    }
    stop.departedAt = at;
  }
  if (shipment.status === "pending" || shipment.status === "picked_up") {
    shipment.status = "in_transit";
  }
  if (index > 0) shipment.route[0].departedAt ??= at;
  moveTo(shipment, stop.coordinates, `${stop.city}, ${stop.country}`, at);
  return { stop, isEnd: index === 0 || index === shipment.route.length - 1 };
}

export function recordEvent(id: string, input: EventInput, actor: string) {
  const at = input.occurredAt ?? new Date();
  return change(id, (shipment) => {
    const entry: LedgerEntry = {
      type: input.type,
      note: input.note,
      public: input.public,
      actor,
      at,
    };
    let headline = "has an update";
    if (input.type === "status") {
      applyStatus(shipment, input.status, at);
      entry.place = input.place;
      headline = headlines[input.status];
    } else if (input.type === "note") {
      entry.place = input.place;
    } else {
      const { stop, isEnd } = applyStop(shipment, input, at);
      entry.stopId = stop._id;
      // The two ends are often homes, so the public ledger only names their city.
      entry.place = isEnd ? `${stop.city}, ${stop.country}` : placeName(stop);
      entry.coordinates = isEnd ? undefined : stop.coordinates;
      headline =
        input.type === "arrived" ? `has arrived at ${entry.place}` : `has left ${entry.place}`;
    }
    entry.status = shipment.status;
    return {
      entries: [entry],
      // A note marked as private must not reach customers by email either.
      email:
        input.notify && input.public
          ? { headline, place: entry.place, note: input.note, at }
          : undefined,
    };
  });
}

export function recordLocation(id: string, input: LocationInput, actor: string) {
  const at = input.at ?? new Date();
  return change(id, (shipment) => {
    requireOpen(shipment);
    if (!(shipment.position && shipment.position.at > at)) {
      shipment.set("position", { coordinates: input.coordinates, label: input.label, at });
    }
    return {
      entries: [
        {
          type: "location",
          place: input.label,
          coordinates: input.coordinates,
          public: false,
          actor,
          at,
        },
      ],
    };
  });
}

/** Hides the shipment everywhere. The document and its ledger stay in the database. */
export function deleteShipment(id: string, actor: string) {
  return change(id, (shipment) => {
    const at = new Date();
    shipment.deletedAt = at;
    return { entries: [{ type: "deleted", public: false, actor, at }] };
  });
}

export async function getShipment(id: string) {
  const shipment = await Shipments.findOne({ _id: id, deletedAt: null }).lean();
  if (!shipment) throw notFound("The shipment");
  return shipment;
}

export async function findByTrackingNumber(trackingNumber: string) {
  const shipment = await Shipments.findOne({
    trackingNumber: trackingNumber.trim().toUpperCase(),
    deletedAt: null,
  }).lean();
  if (!shipment) throw notFound("The tracking number");
  return shipment;
}

/** What goes in the transit tree, oldest first. Position updates belong on the map. */
export function treeEvents(shipmentId: Types.ObjectId, onlyPublic: boolean) {
  return Events.find({
    shipmentId,
    type: { $ne: "location" },
    ...(onlyPublic && { public: true }),
  })
    .sort({ at: 1, _id: 1 })
    .lean();
}

const pageInfo = ({ page, limit }: PageInput, total: number) => ({
  page,
  limit,
  total,
  pages: Math.ceil(total / limit),
});

/** The full ledger, newest first. */
export async function listEvents(id: string, query: PageInput) {
  const { _id } = await getShipment(id);
  const [items, total] = await Promise.all([
    Events.find({ shipmentId: _id })
      .sort({ at: -1, _id: -1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit)
      .lean(),
    Events.countDocuments({ shipmentId: _id }),
  ]);
  return { items, ...pageInfo(query, total) };
}

export async function listEmails(id: string) {
  const { _id } = await getShipment(id);
  return Emails.find({ shipmentId: _id }, { html: 0, text: 0 }).sort({ _id: -1 }).lean();
}

const sorts = {
  newest: { createdAt: -1, _id: -1 },
  oldest: { createdAt: 1, _id: 1 },
  eta: { eta: 1, _id: 1 },
  updated: { updatedAt: -1, _id: -1 },
} as const;

/** Should have arrived by now. */
const isLate = () => ({ status: { $nin: [...closedStatuses] }, eta: { $lt: new Date() } });

export async function listShipments({ q, status, late, method, sort, ...page }: ListInput) {
  const filter: mongoose.QueryFilter<Shipment> = { deletedAt: null };
  // Only what still has to arrive. Closed shipments and ones without a date would come first.
  if (sort === "eta") {
    Object.assign(filter, { eta: { $ne: null }, status: { $nin: [...closedStatuses] } });
  }
  if (late) Object.assign(filter, isLate());
  if (status) filter.status = status;
  if (method) filter.method = method;
  if (q) {
    const contains = { $regex: q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    filter.$or = [
      "trackingNumber",
      "shipper.name",
      "shipper.company",
      "shipper.email",
      "receiver.name",
      "receiver.company",
      "receiver.email",
      "route.city",
    ].map((field) => ({ [field]: contains }));
  }
  const [items, total] = await Promise.all([
    Shipments.find(filter)
      .sort(sorts[sort])
      .skip((page.page - 1) * page.limit)
      .limit(page.limit)
      .lean(),
    Shipments.countDocuments(filter),
  ]);
  return { items, ...pageInfo(page, total) };
}

export async function shipmentStats() {
  const [groups, overdue] = await Promise.all([
    Shipments.aggregate<{ _id: Status; count: number }>([
      { $match: { deletedAt: null } },
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]),
    Shipments.countDocuments({ deletedAt: null, ...isLate() }),
  ]);
  const byStatus = Object.fromEntries(Object.keys(statuses).map((key) => [key, 0])) as Record<
    Status,
    number
  >;
  for (const { _id, count } of groups) byStatus[_id] = count;
  const total = groups.reduce((sum, { count }) => sum + count, 0);
  const closed = closedStatuses.reduce((sum, status) => sum + byStatus[status], 0);
  return { total, active: total - closed, overdue, byStatus };
}
