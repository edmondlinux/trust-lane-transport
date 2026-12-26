import type { LngLat, Method } from "@/lib/shipments";
import { type Size, toStored, toTyped as inUnit } from "@/lib/units";
import type { StaffShipment, StaffStop } from "./types";

type Located = { coordinates?: LngLat };
type Party = StaffShipment["shipper"] & Located;
type Place = { name?: string; address?: string; city: string; country: string } & Located;
export type Hub = Place & { id?: string; method?: Method; plannedArrival?: string };
/** The package, with its weight and size in the units somebody typed them in. */
type Package = Omit<StaffShipment["details"], "weightKg" | "dimensionsCm"> & {
  weight: number;
  size?: Size;
};

/** What the fields of the shipment form hold. Their names are the paths in here. */
export type Typed = {
  shipper: Party;
  receiver: Party;
  details: Package;
  method: Method;
  /** Only when the route starts somewhere else than at the sender's address. */
  from?: Place;
  /** Only when it ends somewhere else than at the receiver's address. */
  to?: Place;
  via?: Hub[];
  lastMethod?: Method;
  eta?: string;
  notifications: StaffShipment["notifications"];
  notify?: boolean;
};

const day = (iso?: string | null) => iso?.slice(0, 10);
const placeOf = ({ name, address, city, country, coordinates }: Place): Place => ({
  name,
  address,
  city,
  country,
  coordinates,
});

/** The route's end is the person's address, unless it says something else. */
const isAt = (stop: StaffStop, person: StaffShipment["shipper"]) =>
  !stop.name &&
  stop.city === person.city &&
  stop.country === person.country &&
  (!stop.address || stop.address === person.address);

const eachSide = (size: Size, change: (side: number) => number): Size => ({
  length: change(size.length),
  width: change(size.width),
  height: change(size.height),
});

function toPackage({ weightKg, dimensionsCm, ...details }: StaffShipment["details"]): Package {
  const { weightUnit = "kg", sizeUnit = "cm" } = details;
  return {
    ...details,
    weightUnit,
    weight: inUnit(weightKg, weightUnit),
    sizeUnit,
    size: dimensionsCm && eachSide(dimensionsCm, (side) => inUnit(side, sizeUnit)),
  };
}

function toDetails({ weight, size, declaredValue, ...typed }: Package) {
  const { weightUnit = "kg", sizeUnit = "cm", ...details } = typed;
  return {
    ...details,
    weightUnit,
    weightKg: toStored(weight, weightUnit),
    // The lists always have a unit and a currency, but on their own those mean nothing.
    ...(size && { sizeUnit, dimensionsCm: eachSide(size, (side) => toStored(side, sizeUnit)) }),
    ...(declaredValue?.amount !== undefined && { declaredValue }),
  };
}

/** Fills the form with a shipment that exists. */
export function toTyped(shipment: StaffShipment): Typed {
  const { shipper, receiver, details, method, from, via, to, eta, notifications } = shipment;
  const [atSender, atReceiver] = [isAt(from, shipper), isAt(to, receiver)];
  return {
    shipper: { ...shipper, coordinates: atSender ? from.coordinates : undefined },
    receiver: { ...receiver, coordinates: atReceiver ? to.coordinates : undefined },
    details: toPackage(details),
    method,
    from: atSender ? undefined : placeOf(from),
    to: atReceiver ? undefined : placeOf(to),
    via: via.map((stop) => ({
      id: stop.id,
      ...placeOf(stop),
      method: stop.method,
      plannedArrival: day(stop.plannedArrival),
    })),
    lastMethod: to.method,
    eta: day(eta),
    notifications,
  };
}

/** Turns the fields into what the API wants. */
export function toInput(typed: Typed) {
  const { shipper, receiver, details, from, to, via = [], lastMethod, ...others } = typed;
  const { coordinates: start, ...sender } = shipper;
  const { coordinates: end, ...recipient } = receiver;
  const at = ({ address, city, country }: Party, coordinates?: LngLat): Place => ({
    address,
    city,
    country,
    coordinates,
  });
  return {
    ...others,
    shipper: sender,
    receiver: recipient,
    details: toDetails(details),
    from: from ?? at(shipper, start),
    via,
    to: { ...(to ?? at(receiver, end)), method: lastMethod },
  };
}
type Input = ReturnType<typeof toInput>;

/** The same text for the same content, whatever the order of the keys. */
const asText = (value: unknown) =>
  JSON.stringify(value, (_key, inner: unknown) =>
    inner && typeof inner === "object" && !Array.isArray(inner)
      ? Object.fromEntries(Object.entries(inner).sort(([a], [b]) => (a < b ? -1 : 1)))
      : inner,
  );

/** Only what is different, so an edit can't undo what somebody else changed meanwhile. */
export function changesIn(before: Input, after: Input) {
  const parts = [
    "shipper",
    "receiver",
    "details",
    "method",
    "from",
    "via",
    "to",
    "eta",
    "notifications",
  ] as const;
  return Object.fromEntries(
    parts
      .filter((part) => asText(before[part]) !== asText(after[part]))
      // Nothing instead of an arrival date removes it.
      .map((part) => [part, after[part] ?? null]),
  );
}
