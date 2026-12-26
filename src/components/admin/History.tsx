import { LocalTime } from "@/components/tracking/LocalTime";
import { stopsOf } from "@/lib/admin/route";
import type { LedgerRecord, StaffShipment } from "@/lib/admin/types";

/** The parts of a shipment as staff know them from the form. */
const parts: Record<string, string> = {
  shipper: "sender",
  receiver: "receiver",
  details: "package",
  method: "shipment type",
  from: "start of the route",
  via: "stops",
  to: "end of the route",
  notifications: "emails",
};

/** Everything that was recorded, newest first, with who did it. */
export function History({
  shipment,
  events,
}: {
  shipment: StaffShipment;
  events: LedgerRecord[];
}) {
  const stops = stopsOf(shipment);
  /** An arrival or departure that was taken back, or got another time. */
  const isOutdated = ({ type, stopId, at }: LedgerRecord) => {
    const stop = stops.find(({ id }) => id === stopId);
    if (!stop || (type !== "arrived" && type !== "departed")) return false;
    return (type === "arrived" ? stop.arrivedAt : stop.departedAt) !== at;
  };

  return (
    <ol className="border-t border-line">
      {events.map((event) => {
        const outdated = isOutdated(event);
        const changed = event.changed.map((key) => parts[key] ?? key).join(", ");
        return (
          <li
            key={event.id}
            className="grid gap-x-6 border-b border-line py-4 wrap-anywhere md:grid-cols-[8.5rem_1fr]"
          >
            <p className="text-body tabular-nums">
              <LocalTime iso={event.at} format="short" />
            </p>
            <div>
              <p className="font-medium">
                {event.title}
                {outdated && <Mark>No longer counts</Mark>}
                {!event.public && <Mark>Staff only</Mark>}
              </p>
              {event.note && <p className="whitespace-pre-line">{event.note}</p>}
              {changed && <p>Changed: {changed}</p>}
              <p className="text-sm/6 text-body">{event.actor}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function Mark({ children }: { children: string }) {
  return (
    <span className="ml-2.5 inline-block rounded-control bg-control px-2 text-xs/5.5 font-medium">
      {children}
    </span>
  );
}
