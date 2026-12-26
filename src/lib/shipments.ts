import type { Size, SizeUnit, WeightUnit } from "./units";

/**
 * Shipment vocabulary and API response types. Safe to import in the browser:
 * `import type { Tracking } from "@/lib/shipments"`.
 */
export const statuses = {
  pending: "Order received",
  picked_up: "Picked up",
  in_transit: "In transit",
  customs: "In customs",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  delivery_failed: "Delivery attempt failed",
  on_hold: "On hold",
  returned: "Returned to sender",
  cancelled: "Cancelled",
} as const;
export type Status = keyof typeof statuses;
export const statusKeys = Object.keys(statuses) as [Status, ...Status[]];

/** Nothing moves any more once a shipment has one of these. */
export const closedStatuses: readonly Status[] = ["delivered", "returned", "cancelled"];

export const methods = {
  air: "Air freight",
  sea: "Sea freight",
  road: "Road transport",
  rail: "Rail freight",
} as const;
export type Method = keyof typeof methods;
export const methodKeys = Object.keys(methods) as [Method, ...Method[]];

/** What a package can be, in the groups of the form's list. */
export const packageGroups = {
  Parcels: {
    box: "Box",
    envelope: "Envelope",
    bag: "Bag",
    tube: "Tube",
    suitcase: "Suitcase",
  },
  Cargo: {
    crate: "Crate",
    pallet: "Pallet",
    container: "Container",
    barrel: "Barrel or drum",
    sack: "Sack",
    bundle: "Bundle",
    roll: "Roll",
    tank: "Tank",
    machine: "Machine",
    furniture: "Furniture",
  },
  Vehicles: {
    car: "Car",
    motorbike: "Motorbike",
    van: "Van or camper",
    truck: "Truck",
    trailer: "Trailer",
    boat: "Boat",
  },
  Animals: {
    pet_crate: "Pet crate",
    bird_cage: "Bird cage",
    reptile_box: "Reptile box",
    horse_stall: "Horse stall",
  },
} as const;
export const packageTypes = {
  ...packageGroups.Parcels,
  ...packageGroups.Cargo,
  ...packageGroups.Vehicles,
  ...packageGroups.Animals,
  other: "Other",
} as const;
export type PackageType = keyof typeof packageTypes;
export const packageTypeKeys = Object.keys(packageTypes) as [PackageType, ...PackageType[]];

export const eventTypes = [
  "created",
  "status",
  "arrived",
  "departed",
  "location",
  "eta",
  "note",
  "edited",
  "deleted",
] as const;
export type EventType = (typeof eventTypes)[number];

/** Longitude first, then latitude, as Mapbox and GeoJSON expect. */
export type LngLat = [longitude: number, latitude: number];

export type StopRole = "origin" | "hub" | "destination";
export type StopState = "completed" | "current" | "upcoming";

/** All dates are ISO 8601 strings in UTC. */
export type TreeEvent = {
  id: string;
  type: EventType;
  title: string;
  status: Status | null;
  place: string | null;
  note: string | null;
  at: string;
};

export type TreeStop = {
  id: string;
  role: StopRole;
  name: string;
  city: string;
  country: string;
  coordinates: LngLat | null;
  /** How the shipment travels to this stop. Null for the origin. */
  method: Method | null;
  state: StopState;
  plannedArrival: string | null;
  arrivedAt: string | null;
  departedAt: string | null;
  /** Oldest first. Includes what happened on the way to the next stop. */
  events: TreeEvent[];
};

export type Position = { coordinates: LngLat; label: string | null; at: string };

/** A sender or receiver as customers see them. */
export type PublicParty = {
  name: string;
  company: string | null;
  address: string | null;
  city: string;
  region: string | null;
  postalCode: string | null;
  country: string;
  /** Partly hidden, such as "b•••@example.com". */
  email: string;
  /** Partly hidden, such as "••• 0100". */
  phone: string | null;
};

/** What anyone with the tracking number can see. */
export type Tracking = {
  trackingNumber: string;
  status: Status;
  statusLabel: string;
  method: Method;
  methodLabel: string;
  shipper: PublicParty;
  receiver: PublicParty;
  from: { city: string; country: string };
  to: { city: string; country: string };
  eta: string | null;
  overdue: boolean;
  deliveredAt: string | null;
  /** Null for shipments from before there was a list of types. */
  packageType: PackageType | null;
  packageTypeLabel: string | null;
  description: string;
  pieces: number;
  weightKg: number;
  /** What staff typed the weight and the size in. The numbers here are in kg and cm. */
  weightUnit: WeightUnit;
  dimensionsCm: Size | null;
  sizeUnit: SizeUnit;
  declaredValue: { amount: number; currency: string } | null;
  position: Position | null;
  transitTree: TreeStop[];
  createdAt: string;
  updatedAt: string;
};

/** A GeoJSON FeatureCollection for a Mapbox `geojson` source. */
export type ShipmentMap = {
  type: "FeatureCollection";
  /** [west, south, east, north] for `map.fitBounds`, or null with nothing to show. */
  bounds: [number, number, number, number] | null;
  features: (
    | {
        type: "Feature";
        geometry: { type: "Point"; coordinates: LngLat };
        properties:
          | { kind: "stop"; id: string; role: StopRole; state: StopState; name: string }
          | { kind: "position"; label: string | null; at: string };
      }
    | {
        type: "Feature";
        geometry: { type: "LineString"; coordinates: LngLat[] };
        properties: { kind: "route"; state: "completed" | "remaining"; method: Method };
      }
  )[];
};

export type ApiError = {
  error: { code: string; message: string; fields?: Record<string, string> };
};
