import type { Status, StopState, Tracking } from "@/lib/shipments";
import { tidyPlace } from "./places";

export type Summary = {
  headline: string;
  text?: string;
  /** What the person can do about it. */
  action?: { label: string; href: string };
};

const customerCare = { label: "Contact Customer Care", href: "/customer-care" };

/** The newest note staff left for this status, such as why customs stopped the package. */
function staffNote({ transitTree, status }: Tracking) {
  return transitTree
    .flatMap((stop) => stop.events)
    .filter((event) => event.status === status)
    .sort((a, b) => a.at.localeCompare(b.at))
    .at(-1)?.note;
}

type Seen = { state: StopState; arrivedAt?: string | null; departedAt?: string | null };

/** The live position, unless it only repeats the last stop. */
export function livePosition<Place extends { at: string }>({
  position,
  transitTree,
}: {
  position: Place | null;
  transitTree: Seen[];
}) {
  const stop = transitTree.findLast(({ state }) => state !== "upcoming");
  const isNews = [stop?.arrivedAt, stop?.departedAt].every(
    (time) => !time || (position && position.at > time),
  );
  return isNews ? position : null;
}

/** Where a moving shipment was last seen. The text ends right before the time. */
export function lastSeen(tracking: Tracking): { text: string; at: string } | null {
  const { status, transitTree } = tracking;
  if (status !== "in_transit" && status !== "out_for_delivery") return null;
  const position = livePosition(tracking);
  if (position) {
    const text = position.label ? `${tidyPlace(position.label)}, on` : "Last seen on";
    return { text, at: position.at };
  }
  const stop = transitTree.findLast(({ state }) => state !== "upcoming");
  if (!stop || status === "out_for_delivery") return null;
  if (stop.departedAt) return { text: `Left ${stop.name} on`, at: stop.departedAt };
  if (!stop.arrivedAt) return null;
  const text =
    stop.role === "destination"
      ? "There since"
      : `Arrived ${stop.name === stop.city ? "in" : "at"} ${stop.name} on`;
  return { text, at: stop.arrivedAt };
}

/** Says in plain words where the shipment is. */
export function summarize(tracking: Tracking): Summary {
  const { from, to, transitTree } = tracking;
  const note = staffNote(tracking) ?? undefined;
  const here = transitTree.findLast((stop) => stop.state === "current");
  const next = transitTree.find((stop) => stop.state === "upcoming");

  const summaries: Record<Status, () => Summary> = {
    pending: () => ({
      headline: "We have your order",
      text: note ?? `Next, we pick up the package in ${from.city}.`,
    }),
    picked_up: () => ({
      headline: `Picked up in ${from.city}`,
      text: note ?? (next && `Next stop: ${next.name}.`),
    }),
    in_transit: () =>
      next
        ? { headline: `On its way to ${to.city}`, text: note }
        : {
            headline: `Arrived in ${to.city}`,
            text: note ?? "Next, the courier brings it to the receiver.",
          },
    customs: () => ({
      headline: here ? `In customs in ${here.city}` : "In customs",
      text: note ?? "Customs is checking the package before it travels on.",
      action: { label: "How customs duties work", href: "/help/customs-duties" },
    }),
    out_for_delivery: () => ({
      headline: `Out for delivery in ${to.city}`,
      text: note ?? "The courier has your package.",
    }),
    delivered: () => ({ headline: `Delivered in ${to.city}`, text: note }),
    delivery_failed: () => ({
      headline: "We couldn’t deliver your package",
      text: note ?? "Choose a new day for the courier to come back.",
      action: { label: "Change the delivery", href: "/help/change-a-delivery" },
    }),
    on_hold: () => ({
      headline: "Your package is on hold",
      text: note ?? "Customer Care can tell you why, and what happens next.",
      action: customerCare,
    }),
    returned: () => ({
      headline: `Returned to ${from.city}`,
      text: note ?? "The package went back to its sender.",
      action: customerCare,
    }),
    cancelled: () => ({
      headline: "This shipment was cancelled",
      text: note ?? "It won’t be delivered. Contact Customer Care if you didn’t expect this.",
      action: customerCare,
    }),
  };
  return summaries[tracking.status]();
}
