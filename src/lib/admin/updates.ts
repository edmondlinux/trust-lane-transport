import { closedStatuses, statusKeys, statuses, type Status } from "@/lib/shipments";
import { stopName, whereIs } from "./route";
import type { StaffShipment, StaffStop } from "./types";

/**
 * What staff can record about a shipment. In the form it is one text:
 * "arrived:<stop id>", "departed:<stop id>", "status:<status>", "position", "eta" or "note".
 */
type Group = { label: string; choices: { value: string; label: string }[] };

const arrivedAt = (stop: StaffStop) => `Arrived ${stop.name ? "at" : "in"} ${stopName(stop)}`;
const departedFrom = (stop: StaffStop) => `Departed from ${stopName(stop)}`;

export function updateChoices(shipment: StaffShipment): Group[] {
  const { stops, open } = whereIs(shipment);
  const route = stops.flatMap((stop, index) => [
    ...(index > 0 ? [{ value: `arrived:${stop.id}`, label: arrivedAt(stop) }] : []),
    ...(index < stops.length - 1
      ? [{ value: `departed:${stop.id}`, label: departedFrom(stop) }]
      : []),
  ]);
  const status = statusKeys.map((key) => ({
    value: `status:${key}`,
    label: key === shipment.status ? `${statuses[key]} (now)` : statuses[key],
  }));
  const note = { value: "note", label: "Note" };
  // Nothing moves any more once a shipment is closed.
  if (!open) {
    return [
      { label: "Status", choices: status },
      { label: "Other", choices: [note] },
    ];
  }
  return [
    { label: "Route", choices: route },
    { label: "Status", choices: status },
    {
      label: "Other",
      choices: [
        { value: "position", label: "New position on the map" },
        { value: "eta", label: "New arrival date" },
        note,
      ],
    },
  ];
}

/** What most likely happened, so staff only have to confirm it. */
export function nextStep(shipment: StaffShipment): string {
  const { stops, reached, between, open } = whereIs(shipment);
  if (!open) return "note";
  const after: Partial<Record<Status, Status>> = {
    pending: "picked_up",
    customs: "in_transit",
    on_hold: "in_transit",
    out_for_delivery: "delivered",
    delivery_failed: "out_for_delivery",
  };
  const status = after[shipment.status];
  if (status) return `status:${status}`;
  if (between) return `arrived:${stops[reached + 1].id}`;
  if (reached === stops.length - 1) return "status:out_for_delivery";
  return `departed:${stops[reached].id}`;
}

/** The stop a choice is about, and the time that is recorded for it. */
function recordedFor({ stops }: { stops: StaffStop[] }, choice: string) {
  const [type, id] = choice.split(":");
  const index = stops.findIndex((stop) => stop.id === id);
  const stop = stops[index];
  const time = stop && (type === "arrived" ? stop.arrivedAt : stop.departedAt);
  return { type, id, index, stop, time };
}

/** When a choice is already recorded: the time to start from in the form. */
export const recordedTime = (shipment: StaffShipment, choice: string) =>
  recordedFor(whereIs(shipment), choice).time;

/** Warns when a choice does more than add something new. */
export function effectOf(shipment: StaffShipment, choice: string) {
  const { stops, reached } = whereIs(shipment);
  const { type, id, index, stop, time } = recordedFor({ stops }, choice);
  const back = (place: string) =>
    `This puts the shipment back ${place}. What was recorded after that no longer counts.`;

  if (type === "status") {
    if (id === "pending" || id === "picked_up") {
      return stops[0].departedAt || reached > 0 ? back(`in ${stops[0].city}`) : undefined;
    }
    const opens = closedStatuses.includes(shipment.status) && !closedStatuses.includes(id as Status);
    return opens ? "This opens the shipment again." : undefined;
  }
  if (!stop) return undefined;
  if (index < reached || (type === "arrived" && stop.departedAt)) {
    return type === "arrived"
      ? back(stop.name ? `at ${stop.name}` : `in ${stop.city}`)
      : back(`on the way to ${stopName(stops[index + 1])}`);
  }
  if (time) return "This is already recorded. Saving it again changes the time.";
  const skipped = stops.slice(reached + 1, index);
  return skipped.length > 0
    ? `${skipped.map(stopName).join(" and ")} will show as passed, without a time.`
    : undefined;
}
