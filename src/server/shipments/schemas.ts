import { z } from "zod";
import { methodKeys, packageTypeKeys, statusKeys, type LngLat } from "@/lib/shipments";
import { newNumber } from "@/lib/tracking/numbers";
import { sizeUnitKeys, weightUnitKeys } from "@/lib/units";

const text = (max: number) => z.string().trim().min(1, "This can't be empty.").max(max);
export const id = z.string().regex(/^[a-f\d]{24}$/i, "This is not a valid id.");

/** "2026-12-31" or a full timestamp with a time zone. A date alone means the end of that day, UTC. */
const date = z
  .union([z.iso.datetime({ offset: true }), z.iso.date()], {
    error: "Use a date such as 2026-12-31 or 2026-12-31T14:00:00Z.",
  })
  .transform((value) => new Date(value.length === 10 ? `${value}T23:59:59Z` : value));

/** Phone and tracker clocks are often a little ahead. */
const pastDate = date.refine((value) => value.getTime() <= Date.now() + 5 * 60 * 1000, {
  error: "This can't be in the future.",
});

const coordinates = z
  .tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)], {
    error: "Use [longitude, latitude].",
  })
  .transform((value): LngLat => value);

const party = z.strictObject({
  name: text(120),
  company: text(120).optional(),
  email: z.email("Enter a valid email address.").trim().max(254).toLowerCase(),
  phone: text(40).optional(),
  address: text(300).optional(),
  city: text(100),
  region: text(100).optional(),
  postalCode: text(20).optional(),
  country: text(100),
});

const place = z.strictObject({
  name: text(120).optional(),
  address: text(300).optional(),
  city: text(100),
  country: text(100),
  /** Looked up when left out. */
  coordinates: coordinates.optional(),
});
export type PlaceInput = z.infer<typeof place>;

const planned = {
  /** How the shipment travels to this place. The shipment's own method when left out. */
  method: z.enum(methodKeys).optional(),
  plannedArrival: date.optional(),
};
const hub = place.extend({
  /** Send the id of an existing stop to keep it and its history. */
  id: id.optional(),
  ...planned,
});
const destination = place.extend({ method: planned.method });

const details = z.strictObject({
  packageType: z.enum(packageTypeKeys, { error: "Choose a package type." }),
  description: text(500),
  pieces: z.int().min(1).max(100_000),
  weightKg: z.number().positive().max(100_000_000),
  /** What the weight was typed in. Everybody who uses this unit reads that same number. */
  weightUnit: z.enum(weightUnitKeys).optional(),
  dimensionsCm: z
    .strictObject({
      length: z.number().positive(),
      width: z.number().positive(),
      height: z.number().positive(),
    })
    .optional(),
  sizeUnit: z.enum(sizeUnitKeys).optional(),
  declaredValue: z
    .strictObject({
      amount: z.number().nonnegative(),
      currency: z.string().trim().toUpperCase().regex(/^[A-Z]{3}$/, "Use a code such as USD."),
    })
    .optional(),
  instructions: text(1000).optional(),
});

const notifications = z.strictObject({ shipper: z.boolean(), receiver: z.boolean() });

export const createShipment = z.strictObject({
  /** The form shows it before the shipment exists. A new one is made when left out. */
  trackingNumber: z.string().regex(newNumber, "This is not a number for a new shipment.").optional(),
  shipper: party,
  receiver: party,
  details,
  method: z.enum(methodKeys),
  from: place,
  via: z.array(hub.omit({ id: true })).max(20).default([]),
  to: destination,
  eta: date.optional(),
  notifications: notifications.default({ shipper: true, receiver: true }),
  /** Email people that the shipment was created. */
  notify: z.boolean().default(true),
});
export type CreateInput = z.infer<typeof createShipment>;

/** Each field that is sent replaces the whole of that field. Status changes go through events. */
export const updateShipment = z
  .strictObject({
    shipper: party.optional(),
    receiver: party.optional(),
    details: details.optional(),
    method: z.enum(methodKeys).optional(),
    from: place.optional(),
    via: z.array(hub).max(20).optional(),
    to: destination.optional(),
    /** Null removes it. */
    eta: date.nullable().optional(),
    notifications: notifications.optional(),
    /** Email people when the estimated arrival changes. */
    notify: z.boolean().default(true),
  })
  .refine((input) => Object.keys(input).some((key) => key !== "notify"), {
    error: "Send at least one field to change.",
  });
export type UpdateInput = z.infer<typeof updateShipment>;

const event = { note: text(1000).optional(), occurredAt: pastDate.optional() };
export const recordEvent = z.discriminatedUnion("type", [
  z.strictObject({
    type: z.literal("status"),
    status: z.enum(statusKeys),
    /** Where it happened, in words. */
    place: text(200).optional(),
    ...event,
    public: z.boolean().default(true),
    notify: z.boolean().default(true),
  }),
  z.strictObject({
    type: z.enum(["arrived", "departed"]),
    stopId: id,
    ...event,
    public: z.boolean().default(true),
    notify: z.boolean().default(true),
  }),
  z.strictObject({
    type: z.literal("note"),
    note: text(1000),
    place: text(200).optional(),
    occurredAt: event.occurredAt,
    /** Notes are for staff unless you say otherwise. */
    public: z.boolean().default(false),
    notify: z.boolean().default(false),
  }),
]);
export type EventInput = z.infer<typeof recordEvent>;

export const recordLocation = z.strictObject({
  coordinates,
  label: text(200).optional(),
  at: pastDate.optional(),
});
export type LocationInput = z.infer<typeof recordLocation>;

const page = {
  page: z.coerce.number().int().min(1).max(100_000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
};
export const listShipments = z.object({
  q: z.string().trim().max(100).optional(),
  status: z.enum(statusKeys).optional(),
  /** Only shipments that should have arrived by now. */
  late: z.stringbool().optional(),
  method: z.enum(methodKeys).optional(),
  sort: z.enum(["newest", "oldest", "eta", "updated"]).default("newest"),
  ...page,
});
export type ListInput = z.infer<typeof listShipments>;
export const listEvents = z.object(page);
export type PageInput = z.infer<typeof listEvents>;

export const loginBody = z.strictObject({
  email: z.string().trim().min(1, "Enter your email.").max(254),
  password: z.string().min(1, "Enter your password.").max(200),
});
export const geocodeQuery = z.object({ q: text(200) });
export const addressQuery = z.object({
  q: text(300),
  /** "106.85,-6.21": addresses around here come first. */
  near: z
    .string()
    .transform((value) => value.split(",").map(Number))
    .pipe(coordinates)
    .optional(),
});
