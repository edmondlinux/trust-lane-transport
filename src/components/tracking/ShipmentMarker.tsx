import { MdCheck, MdDirectionsBoat, MdFlight, MdLocalShipping, MdTrain } from "react-icons/md";
import type { Method } from "@/lib/shipments";
import { cx } from "@/lib/cx";

export const methodIcons = {
  air: MdFlight,
  sea: MdDirectionsBoat,
  road: MdLocalShipping,
  rail: MdTrain,
};

/** Where the shipment is now. A plane points the way it flies. */
export function ShipmentMarker({
  method,
  heading = 0,
  delivered,
  moving,
}: {
  method: Method;
  /** Degrees clockwise from north. */
  heading?: number;
  delivered: boolean;
  moving: boolean;
}) {
  const Icon = delivered ? MdCheck : methodIcons[method];
  return (
    <span className="relative grid size-10 place-items-center rounded-full bg-white text-brand xl:size-12">
      {moving && <span className="absolute inset-0 animate-live rounded-full bg-white" />}
      <Icon
        aria-hidden
        className={cx("relative size-5.5 xl:size-6.5")}
        style={method === "air" && !delivered ? { rotate: `${Math.round(heading)}deg` } : undefined}
      />
    </span>
  );
}
