import type { CSSProperties } from "react";
import { PinIcon } from "@/components/ui/icons";
import type { Tracking } from "@/lib/shipments";
import { cx } from "@/lib/cx";
import type { Label, Side } from "@/lib/tracking/labels";
import { currentMethod } from "@/lib/tracking/method";
import { routeView } from "@/lib/tracking/route-view";
import { DotScreen } from "./DotScreen";
import { LiveMapLoader } from "./LiveMapLoader";
import { ShipmentMarker } from "./ShipmentMarker";

const labelSides: Record<Side, string> = {
  below: "top-(--gap) translate-x-[calc(var(--shift)-50%)]",
  above: "bottom-(--gap) translate-x-[calc(var(--shift)-50%)]",
  right: "left-(--gap) -translate-y-1/2",
  left: "right-(--gap) -translate-y-1/2",
};

/**
 * The shipment's route on the design's dotted map: solid where it has been,
 * dotted where it still goes. With a Mapbox key, the live map covers it as soon
 * as it has loaded. Without one, or if Mapbox fails, this map stays.
 */
export function RouteMap({ tracking }: { tracking: Tracking }) {
  const { status, transitTree, position } = tracking;
  const view = routeView(tracking);
  if (!view) return null;

  const token = process.env.NEXT_PUBLIC_MAPBOX_TOKEN?.trim();
  const { shipment, stops } = view;
  const marker = shipment && {
    method: currentMethod(tracking),
    heading: shipment.heading,
    delivered: status === "delivered",
    moving: status === "in_transit" || status === "out_for_delivery",
  };
  const description = [
    `Map of the route: ${transitTree.map((stop) => stop.name).join(", ")}.`,
    shipment && position?.label && `Now: ${position.label}.`,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="relative mt-4 h-95 overflow-hidden mask-t-from-[calc(100%-1.5rem)] md:h-120 xl:mt-6 xl:h-140 xl:mask-t-from-[calc(100%-4rem)]">
      <div
        role="img"
        aria-label={description}
        className="grid size-full place-items-center px-10 py-14 [--room:16.75rem] md:px-20 md:py-18 md:[--room:21rem] xl:px-30 xl:py-24 xl:[--room:23rem]"
      >
        <div
          data-route-box
          className="relative"
          style={{
            aspectRatio: view.columns / view.rows,
            width: `min(100%, calc(var(--room) * ${view.columns / view.rows}))`,
          }}
        >
          <DotScreen columns={view.columns} rows={view.rows} dots={view.dots}>
            {/* A wide stroke that grows along the route and uncovers it. */}
            <mask
              id="route-so-far"
              maskUnits="userSpaceOnUse"
              x="-20"
              y="-20"
              width={view.columns + 40}
              height={view.rows + 40}
            >
              <path
                d={view.travelled}
                pathLength="1"
                fill="none"
                stroke="white"
                strokeWidth="4"
                strokeDasharray="1"
                className="animate-draw"
              />
            </mask>
            <g
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={view.remaining} strokeDasharray="0 8" vectorEffect="non-scaling-stroke" />
              <path
                d={view.travelled}
                vectorEffect="non-scaling-stroke"
                mask="url(#route-so-far)"
              />
            </g>
          </DotScreen>

          {stops.map(({ id, name, role, done, left, top, covered, label, phoneLabel }) => (
            <div key={id} className="absolute" style={{ left: `${left}%`, top: `${top}%` }}>
              {!covered &&
                (role === "destination" ? (
                  <PinIcon className="absolute bottom-0 w-7 max-w-none -translate-x-1/2 xl:w-8" />
                ) : (
                  <span
                    className={cx(
                      "absolute size-3.5 -translate-1/2 rounded-full border-[3px] border-white",
                      done ? "bg-white" : "bg-brand",
                    )}
                  />
                ))}
              <StopName name={name} label={label} className="max-md:hidden" />
              {/* A phone only has room for the two ends. */}
              {role !== "hub" && <StopName name={name} label={phoneLabel} className="md:hidden" />}
            </div>
          ))}

          {marker && (
            <div
              className="absolute -translate-1/2 animate-arrive"
              style={{ left: `${shipment.left}%`, top: `${shipment.top}%` }}
            >
              <ShipmentMarker {...marker} />
            </div>
          )}
        </div>
      </div>

      {token && (
        <LiveMapLoader
          token={token}
          number={tracking.trackingNumber}
          updatedAt={tracking.updatedAt}
          view={{
            bounds: view.bounds,
            columns: view.columns,
            phoneEvery: view.dots.phone.every,
            names: Object.fromEntries(
              stops.map(({ id, label, phoneLabel }) => [id, { label, phoneLabel }]),
            ),
          }}
          marker={marker}
        />
      )}
    </div>
  );
}

function StopName({
  name,
  label,
  className,
}: {
  name: string;
  label: Label | null;
  className: string;
}) {
  if (!label) return null;
  const { side, gap, shift } = label;
  return (
    <span
      className={cx(
        "absolute w-max max-w-60 truncate rounded-control bg-brand px-1.5 py-0.5 text-sm/5 font-semibold",
        labelSides[side],
        className,
      )}
      style={{ "--gap": `${gap}px`, "--shift": `${shift}px` } as CSSProperties}
    >
      {name}
    </span>
  );
}
