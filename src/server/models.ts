import mongoose, { Schema, type HydratedDocument, type Types } from "mongoose";
import {
  eventTypes,
  methodKeys,
  packageTypeKeys,
  statusKeys,
  type EventType,
  type LngLat,
  type Method,
  type PackageType,
  type Status,
} from "@/lib/shipments";
import {
  sizeUnitKeys,
  weightUnitKeys,
  type Size,
  type SizeUnit,
  type WeightUnit,
} from "@/lib/units";

export type Party = {
  name: string;
  company?: string;
  email: string;
  phone?: string;
  address?: string;
  city: string;
  region?: string;
  postalCode?: string;
  country: string;
};

export type Details = {
  /** Shipments from before there was a list of types have none. */
  packageType?: PackageType;
  description: string;
  pieces: number;
  weightKg: number;
  /** What staff typed the weight in. Kilograms when it's missing. */
  weightUnit?: WeightUnit;
  dimensionsCm?: Size;
  /** What staff typed the size in. Centimetres when it's missing. */
  sizeUnit?: SizeUnit;
  declaredValue?: { amount: number; currency: string };
  instructions?: string;
};

export type Stop = {
  _id: Types.ObjectId;
  name?: string;
  address?: string;
  city: string;
  country: string;
  coordinates?: LngLat;
  method?: Method;
  plannedArrival?: Date;
  arrivedAt?: Date;
  departedAt?: Date;
};

export type Shipment = {
  trackingNumber: string;
  shipper: Party;
  receiver: Party;
  details: Details;
  method: Method;
  status: Status;
  /** Origin first, destination last, hubs between. */
  route: Stop[];
  eta?: Date;
  deliveredAt?: Date;
  position?: { coordinates: LngLat; label?: string; at: Date };
  notifications: { shipper: boolean; receiver: boolean };
  /** Goes up by one with every change. The live stream watches it. */
  revision: number;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
};
export type ShipmentDoc = HydratedDocument<Shipment>;

export type ShipmentEvent = {
  _id: Types.ObjectId;
  shipmentId: Types.ObjectId;
  type: EventType;
  status?: Status;
  stopId?: Types.ObjectId;
  place?: string;
  coordinates?: LngLat;
  note?: string;
  /** Names of the fields an edit touched. */
  changed?: string[];
  /** Shown on the public tracking page. */
  public: boolean;
  actor: string;
  /** When it happened. `createdAt` is when it was recorded. */
  at: Date;
  createdAt: Date;
};

export type EmailRecord = {
  shipmentId: Types.ObjectId;
  to: string;
  subject: string;
  text: string;
  html: string;
  status: "pending" | "sending" | "sent" | "failed" | "skipped";
  error?: string;
  attempts: number;
  sentAt?: Date;
  createdAt: Date;
  updatedAt: Date;
};

export type User = { email: string; name: string; passwordHash: string };
export type Session = { tokenHash: string; userId: Types.ObjectId; expiresAt: Date };
export type LoginAttempts = { email: string; count: number; expiresAt: Date };

const text = { type: String, trim: true };
const required = { ...text, required: true };
const coordinates = { type: [Number], default: undefined };

const party = new Schema<Party>(
  {
    name: required,
    company: text,
    email: { ...required, lowercase: true },
    phone: text,
    address: text,
    city: required,
    region: text,
    postalCode: text,
    country: required,
  },
  { _id: false },
);

const stop = new Schema<Stop>({
  name: text,
  address: text,
  city: required,
  country: required,
  coordinates,
  method: { type: String, enum: methodKeys },
  plannedArrival: Date,
  arrivedAt: Date,
  departedAt: Date,
});

const shipmentSchema = new Schema<Shipment>(
  {
    trackingNumber: { type: String, required: true, unique: true, immutable: true },
    shipper: { type: party, required: true },
    receiver: { type: party, required: true },
    details: {
      type: new Schema<Details>(
        {
          packageType: { type: String, enum: packageTypeKeys },
          description: required,
          pieces: { type: Number, required: true },
          weightKg: { type: Number, required: true },
          weightUnit: { type: String, enum: weightUnitKeys },
          dimensionsCm: {
            type: new Schema({ length: Number, width: Number, height: Number }, { _id: false }),
          },
          sizeUnit: { type: String, enum: sizeUnitKeys },
          declaredValue: {
            type: new Schema({ amount: Number, currency: String }, { _id: false }),
          },
          instructions: text,
        },
        { _id: false },
      ),
      required: true,
    },
    method: { type: String, enum: methodKeys, required: true },
    status: { type: String, enum: statusKeys, required: true, default: "pending" },
    route: { type: [stop], required: true },
    eta: Date,
    deliveredAt: Date,
    position: {
      type: new Schema({ coordinates, label: text, at: Date }, { _id: false }),
    },
    notifications: {
      shipper: { type: Boolean, default: true },
      receiver: { type: Boolean, default: true },
    },
    revision: { type: Number, default: 0 },
    deletedAt: Date,
  },
  { timestamps: true },
);
shipmentSchema.index({ deletedAt: 1, status: 1, createdAt: -1 });
shipmentSchema.index({ deletedAt: 1, createdAt: -1 });

const eventSchema = new Schema<ShipmentEvent>(
  {
    shipmentId: { type: Schema.Types.ObjectId, required: true },
    type: { type: String, enum: eventTypes, required: true },
    status: { type: String, enum: statusKeys },
    stopId: Schema.Types.ObjectId,
    place: text,
    coordinates,
    note: text,
    changed: { type: [String], default: undefined },
    public: { type: Boolean, required: true },
    actor: required,
    at: { type: Date, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
eventSchema.index({ shipmentId: 1, at: 1, _id: 1 });

/** The ledger only grows. A mistake is corrected by recording another event. */
eventSchema.pre(
  [
    "updateOne",
    "updateMany",
    "replaceOne",
    "findOneAndUpdate",
    "findOneAndReplace",
    "findOneAndDelete",
    "deleteOne",
    "deleteMany",
  ],
  () => {
    throw new Error("Ledger records can't be changed or deleted.");
  },
);
eventSchema.pre("save", function () {
  if (!this.isNew) throw new Error("Ledger records can't be changed or deleted.");
});

const emailSchema = new Schema<EmailRecord>(
  {
    shipmentId: { type: Schema.Types.ObjectId, required: true, index: true },
    to: required,
    subject: required,
    text: { type: String, required: true },
    html: { type: String, required: true },
    status: {
      type: String,
      enum: ["pending", "sending", "sent", "failed", "skipped"],
      default: "pending",
    },
    error: String,
    attempts: { type: Number, default: 0 },
    sentAt: Date,
  },
  { timestamps: true },
);

const userSchema = new Schema<User>(
  {
    email: { ...required, lowercase: true, unique: true },
    name: required,
    passwordHash: { type: String, required: true },
  },
  { timestamps: true },
);

// MongoDB removes these by itself once `expiresAt` has passed.
const expires = { type: Date, required: true, index: { expireAfterSeconds: 0 } };
const sessionSchema = new Schema<Session>({
  tokenHash: { type: String, required: true, unique: true },
  userId: { type: Schema.Types.ObjectId, required: true },
  expiresAt: expires,
});
const attemptsSchema = new Schema<LoginAttempts>({
  email: { type: String, required: true, unique: true },
  count: { type: Number, default: 0 },
  expiresAt: expires,
});

/** Hot reload runs this file again. Without overwriting, the old schema would drop new fields. */
const model = <T>(name: string, schema: Schema<T>) =>
  mongoose.model<T>(name, schema, undefined, { overwriteModels: true });

export const Shipments = model("Shipment", shipmentSchema);
export const Events = model("ShipmentEvent", eventSchema);
export const Emails = model("Email", emailSchema);
export const Users = model("User", userSchema);
export const Sessions = model("Session", sessionSchema);
export const Attempts = model("LoginAttempt", attemptsSchema);
