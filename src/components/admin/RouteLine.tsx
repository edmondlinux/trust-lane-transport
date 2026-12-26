import { MdCheck, MdClose, MdUndo } from "react-icons/md";
import { methodIcons } from "@/components/tracking/ShipmentMarker";
import { PinIcon } from "@/components/ui/icons";
import { isStuck, whereIs } from "@/lib/admin/route";
import type { StaffShipment } from "@/lib/admin/types";
import { cx } from "@/lib/cx";

/** The icon for where a shipment is: what it travels with, or how it ended. */
export function VehicleIcon({
  shipment,
  className,
}: {
  shipment: StaffShipment;
  className?: string;
}) {
  const { vehicle } = whereIs(shipment);
  const ended = { delivered: MdCheck, returned: MdUndo, cancelled: MdClose };
  const Icon = ended[shipment.status as keyof typeof ended] ?? methodIcons[vehicle];
  const flies = Icon === methodIcons.air;
  return <Icon aria-hidden className={cx(flies && "rotate-90", className)} />;
}

/**
 * A whole route in one line: a dot for every stop, solid as far as the shipment has
 * come, and its vehicle at the place where it is now.
 */
export function RouteLine({ shipment }: { shipment: StaffShipment }) {
  const { status } = shipment;
  const { stops, reached, between } = whereIs(shipment);
  const last = stops.length - 1;
  const share = (index: number) => `${(index / last) * 100}%`;
  const here = share(between ? reached + 0.5 : reached);
  const over = status === "returned" || status === "cancelled";
  const colour = over ? "bg-icon" : isStuck(status) ? "bg-error" : "bg-brand";

  return (
    <span aria-hidden className="relative mx-3.5 block h-7">
      <span
        className="absolute top-1/2 right-0 -mt-[1.5px] border-t-3 border-dotted border-icon/45"
        style={{ left: here }}
      />
      <span
        className={cx("absolute top-1/2 left-0 -mt-[1.5px] h-[3px]", over ? "bg-icon" : "bg-brand")}
        style={{ width: here }}
      />
      {stops.map((stop, index) =>
        index === last && reached < last ? (
          <PinIcon
            key={stop.id}
            className="absolute right-0 bottom-1/2 h-5.5 w-4.5 translate-x-1/2 bg-white text-icon"
          />
        ) : (
          <span
            key={stop.id}
            className={cx(
              "absolute top-1/2 size-3 -translate-1/2 rounded-full border-3",
              index > reached ? "border-icon/70 bg-white" : over ? "border-icon bg-icon" : "border-brand bg-brand",
            )}
            style={{ left: share(index) }}
          />
        ),
      )}
      <span
        className={cx(
          "absolute top-0 grid size-7 -translate-x-1/2 place-items-center rounded-full",
          status === "pending" ? "border-2 border-brand bg-white text-brand" : cx(colour, "text-white"),
        )}
        style={{ left: here }}
      >
        <VehicleIcon shipment={shipment} className="size-4.5" />
      </span>
    </span>
  );
}
