import { stopName, stopsOf } from "@/lib/admin/route";
import type { StaffShipment } from "@/lib/admin/types";
import type { Tracking } from "@/lib/shipments";
import type { Address } from "@/lib/tracking/places";
import { env } from "@/server/env";

type Party = Address & {
  name: string;
  company?: string | null;
  phone?: string | null;
  email: string;
};

type Package = Pick<Tracking, "description" | "pieces" | "weightKg"> &
  Partial<
    Pick<Tracking, "packageType" | "weightUnit" | "dimensionsCm" | "sizeUnit" | "declaredValue">
  > & { instructions?: string };

/** What is on a shipment label. */
export type LabelContents = Pick<
  Tracking,
  "trackingNumber" | "methodLabel" | "createdAt" | "eta"
> & {
  shipper: Party;
  receiver: Party;
  details: Package;
  /** Every place on the way, from the first to the last. */
  stops: string[];
  /** The tracking page, which opens when somebody scans the label. */
  link: string;
};

const linkTo = (number: string) => `${env.publicUrl}/track?number=${encodeURIComponent(number)}`;

/** The label for staff, with everything. */
export function staffLabel(shipment: StaffShipment): LabelContents {
  const { trackingNumber, methodLabel, createdAt, eta, shipper, receiver, details } = shipment;
  return {
    trackingNumber,
    methodLabel,
    createdAt,
    eta,
    shipper,
    receiver,
    details,
    stops: stopsOf(shipment).map(stopName),
    link: linkTo(trackingNumber),
  };
}

/**
 * The label for customers. It only has what their tracking page shows: phone numbers and
 * email addresses are partly hidden, and there are no instructions.
 */
export function customerLabel(tracking: Tracking): LabelContents {
  const { trackingNumber, methodLabel, createdAt, eta, shipper, receiver, transitTree } = tracking;
  return {
    trackingNumber,
    methodLabel,
    createdAt,
    eta,
    shipper,
    receiver,
    details: {
      packageType: tracking.packageType,
      description: tracking.description,
      pieces: tracking.pieces,
      weightKg: tracking.weightKg,
      weightUnit: tracking.weightUnit,
      dimensionsCm: tracking.dimensionsCm,
      sizeUnit: tracking.sizeUnit,
      declaredValue: tracking.declaredValue,
    },
    stops: transitTree.map(({ name }) => name),
    link: linkTo(trackingNumber),
  };
}
