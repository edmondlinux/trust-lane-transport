import type { ReactNode } from "react";
import { LocalTime, PlannedDay } from "@/components/tracking/LocalTime";
import { PinIcon } from "@/components/ui/icons";
import { isStuck, stopName, whereIs } from "@/lib/admin/route";
import type { StaffShipment, StaffStop } from "@/lib/admin/types";
import { cx } from "@/lib/cx";
import { tidyPlace } from "@/lib/tracking/places";
import { VehicleIcon } from "./RouteLine";

/** Every stop with its times, white on blue. Side by side on big screens, if they fit. */
export function RouteStops({ shipment }: { shipment: StaffShipment }) {
  const { stops, reached, between, seen } = whereIs(shipment);
  const last = stops.length - 1;
  const items = stops.flatMap((stop, index) => {
    const planned = stop.plannedArrival ?? (index === last ? shipment.eta : undefined);
    const here = index === reached && !between;
    const item = {
      key: stop.id,
      here,
      node: index > reached ? (index === last ? "end" : "ahead") : "done",
      travelled: index < reached || (index === reached && between),
      text: <StopText stop={stop} here={here} passed={index < reached} planned={planned} />,
    };
    if (!between || index !== reached) return [item];
    const now = (
      <>
        <p className="font-semibold">{seen?.label ? tidyPlace(seen.label) : "On the way"}</p>
        {seen && (
          <Small>
            Seen <LocalTime iso={seen.at} format="short" />
          </Small>
        )}
      </>
    );
    return [item, { key: "now", here: true, node: "done", travelled: false, text: now }];
  });
  const across = items.length <= 6;

  return (
    <ol className={cx(across && "xl:flex")}>
      {items.map(({ key, here, node, travelled, text }, index) => (
        <li
          key={key}
          aria-current={here ? "step" : undefined}
          className={cx(
            "relative pb-8 pl-14 last:pb-0",
            across && "xl:flex-1 xl:pt-13 xl:pr-6 xl:pb-0 xl:pl-0 xl:last:pr-0",
          )}
        >
          {index < items.length - 1 && (
            <span
              aria-hidden
              className={cx(
                "absolute top-5 left-5 -ml-[1.5px] h-full border-white",
                travelled ? "border-l-3" : "border-l-3 border-dotted opacity-60",
                across && "xl:left-0 xl:-mt-[1.5px] xl:ml-0 xl:h-0 xl:w-full xl:border-t-3 xl:border-l-0",
              )}
            />
          )}
          <span
            aria-hidden
            className={cx(
              "absolute top-0 left-0 grid size-10 place-items-center",
              across && !here && "xl:-left-3",
            )}
          >
            {here ? (
              <span
                className={cx(
                  "grid size-10 place-items-center rounded-full bg-white",
                  isStuck(shipment.status) ? "text-error" : "text-brand",
                )}
              >
                <VehicleIcon shipment={shipment} className="size-5.5" />
              </span>
            ) : node === "end" ? (
              <PinIcon className="mb-5 h-8 w-6.5 bg-brand" />
            ) : (
              <span
                className={cx(
                  "size-4 rounded-full border-3 border-white",
                  node === "done" ? "bg-white" : "bg-brand",
                )}
              />
            )}
          </span>
          <div className="pt-2 wrap-anywhere">{text}</div>
        </li>
      ))}
    </ol>
  );
}

const Small = ({ children }: { children: ReactNode }) => (
  <p className="text-sm/6 text-white/80">{children}</p>
);

function StopText({
  stop,
  here,
  passed,
  planned,
}: {
  stop: StaffStop;
  here: boolean;
  passed: boolean;
  planned?: string | null;
}) {
  const { name, city, country, arrivedAt, departedAt } = stop;
  return (
    <>
      <p className="font-semibold">{stopName(stop)}</p>
      <Small>{name ? tidyPlace(`${city}, ${country}`) : country !== city && country}</Small>
      {arrivedAt && (
        <Small>
          Arrived <LocalTime iso={arrivedAt} format="short" />
        </Small>
      )}
      {departedAt && (
        <Small>
          Departed <LocalTime iso={departedAt} format="short" />
        </Small>
      )}
      {passed && !arrivedAt && !departedAt && <Small>No time recorded</Small>}
      {!passed && !here && !arrivedAt && !departedAt && planned && (
        <Small>
          Expected <PlannedDay iso={planned} />
        </Small>
      )}
    </>
  );
}
