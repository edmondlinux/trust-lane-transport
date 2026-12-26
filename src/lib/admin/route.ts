import type { Status } from "@/lib/shipments";
import { currentMethod } from "@/lib/tracking/method";
import { progressOf } from "@/lib/tracking/progress";
import { livePosition } from "@/lib/tracking/summary";
import type { StaffShipment, StaffStop } from "./types";

export const stopsOf = ({ from, via, to }: StaffShipment): StaffStop[] => [from, ...via, to];

/** "Changi Hub" or "Singapore". */
export const stopName = ({ name, city }: StaffStop) => name ?? city;

/** Somebody has to do something before these can travel on. */
const stuck: Status[] = ["on_hold", "delivery_failed"];
export const isStuck = (status: Status) => stuck.includes(status);

/** Where a shipment is on its route, when it was last seen, and what it travels with now. */
export function whereIs(shipment: StaffShipment) {
  const { status, method } = shipment;
  const stops = stopsOf(shipment);
  return {
    stops,
    ...progressOf(stops, status),
    seen: livePosition({ position: shipment.position, transitTree: stops }),
    vehicle: currentMethod({ status, method, transitTree: stops }),
  };
}
