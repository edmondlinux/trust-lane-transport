import type { ReactNode } from "react";
import type { Tracking, TreeEvent } from "@/lib/shipments";
import { cx } from "@/lib/cx";
import { currentMethod } from "@/lib/tracking/method";
import { placeName, tidyPlace } from "@/lib/tracking/places";
import { progressOf } from "@/lib/tracking/progress";
import { livePosition } from "@/lib/tracking/summary";
import { LocalTime, PlannedDay } from "./LocalTime";
import { methodIcons } from "./ShipmentMarker";

/** Solid piece of the route line, beside something that has happened at a stop. */
const solidLine =
  "relative after:absolute after:-left-10 after:w-[3px] after:-translate-x-1/2 after:bg-brand md:after:-left-13";

/**
 * Every stop on the route in travel order, with what happened there branching
 * off it. The line is solid as far as the shipment has come.
 */
export function TransitTree({ tracking }: { tracking: Tracking }) {
  const { transitTree, status } = tracking;
  const position = livePosition(tracking);
  const { open, reached, between } = progressOf(transitTree, status);
  const method = currentMethod(tracking);
  // A returned or cancelled shipment never gets to the stops that were still ahead.
  const stops = open || status === "delivered" ? transitTree : transitTree.slice(0, reached + 1);
  const last = stops.length - 1;

  return (
    <ol>
      {stops.map((stop, index) => {
        const here = open && status !== "pending" && index === reached && !between;
        const travelledOn = index < reached || (index === reached && between);
        return [
          <Stop
            key={stop.id}
            node={index > reached ? "ahead" : here ? "here" : "done"}
            line={index === last ? undefined : travelledOn ? "travelled" : "ahead"}
            method={method}
          >
            <h3
              className={cx(
                "type-title",
                stop.events.length > 0 && cx(solidLine, "after:top-4 after:-bottom-3"),
              )}
            >
              {placeName(stop)}
            </h3>
            {index > reached && stop.plannedArrival && (
              <p className="text-body">
                Expected <PlannedDay iso={stop.plannedArrival} />
              </p>
            )}
            {stop.events.length > 0 && (
              <ol className="mt-3">
                {stop.events.map((event) => (
                  <Branch key={event.id} event={event} />
                ))}
              </ol>
            )}
          </Stop>,
          between && index === reached && (
            <Stop key="now" node="here" line="ahead" method={method}>
              <h3 className="type-title text-brand">
                {position?.label ? tidyPlace(position.label) : "On the way"}
              </h3>
              {position && (
                <p className="text-body">
                  Last seen <LocalTime iso={position.at} format="moment" />
                </p>
              )}
            </Stop>
          ),
        ];
      })}
    </ol>
  );
}

function Stop({
  node,
  line,
  method,
  children,
}: {
  node: "done" | "here" | "ahead";
  /** The line to the next stop. The last stop has none. */
  line?: "travelled" | "ahead";
  method: Tracking["method"];
  children: ReactNode;
}) {
  const Icon = methodIcons[method];
  return (
    <li
      aria-current={node === "here" ? "step" : undefined}
      className="relative pb-11 pl-15 last:pb-0 md:pl-18"
    >
      {line && (
        <span
          aria-hidden
          className={cx(
            "absolute top-4 -bottom-4 left-5 -translate-x-1/2",
            line === "travelled" ? "w-[3px] bg-brand" : "border-l-3 border-dotted border-icon/50",
          )}
        />
      )}
      <span aria-hidden className="absolute top-0 left-0 z-1 grid size-10 place-items-center xl:-top-0.5">
        {node === "here" ? (
          <span className="grid size-10 place-items-center rounded-full bg-brand text-white">
            <Icon className={cx("size-5.5", method === "air" && "rotate-90")} />
          </span>
        ) : (
          <span
            className={cx(
              "size-4 rounded-full border-3",
              node === "done" ? "border-brand bg-brand" : "border-icon bg-white",
            )}
          />
        )}
      </span>
      <div className="pt-1.5 wrap-anywhere md:pt-1 xl:pt-0">{children}</div>
    </li>
  );
}

function Branch({ event }: { event: TreeEvent }) {
  // The stop's own name is right above, so it isn't repeated here.
  const title = { arrived: "Arrived", departed: "Departed" }[event.type as string] ?? event.title;
  return (
    <li
      className={cx(
        solidLine,
        "grid gap-x-4 py-2 after:inset-y-0 last:after:bottom-auto last:after:h-[23px] md:grid-cols-[minmax(7.25rem,auto)_1fr]",
        "before:absolute before:top-5 before:-left-10 before:h-[3px] before:w-6 before:bg-brand/25 md:before:-left-13 md:before:w-9",
      )}
    >
      <p className="text-body tabular-nums max-md:order-last">
        <LocalTime iso={event.at} format="short" />
      </p>
      <div>
        <p className="font-medium">{title}</p>
        {event.note && <p className="text-body">{event.note}</p>}
      </div>
    </li>
  );
}
