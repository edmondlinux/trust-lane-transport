import { closedStatuses, type Status, type StopState } from "@/lib/shipments";

/** How far a shipment has come along its stops, which are in travel order. */
export function progressOf(stops: { state: StopState }[], status: Status) {
  const open = !closedStatuses.includes(status);
  /** The last stop it has been at. */
  const reached = stops.findLastIndex((stop) => stop.state !== "upcoming");
  /** It has left that stop and hasn't reached the next one. */
  const between = open && reached < stops.length - 1 && stops[reached].state === "completed";
  return { open, reached, between };
}
