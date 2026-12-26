import Link from "next/link";
import { LocalTime, PlannedDay } from "@/components/tracking/LocalTime";
import { isStuck } from "@/lib/admin/route";
import type { StaffShipment } from "@/lib/admin/types";
import { cx } from "@/lib/cx";
import { closedStatuses } from "@/lib/shipments";
import { RouteLine } from "./RouteLine";

/** One shipment in the list. All of it opens the shipment's page. */
export function ShipmentRow({ shipment }: { shipment: StaffShipment }) {
  const { id, trackingNumber, status, statusLabel, methodLabel, from, to } = shipment;
  return (
    <Link
      href={`/admin/shipments/${id}`}
      className="group grid gap-x-8 gap-y-4 py-6 md:grid-cols-[12.5rem_1fr_10.5rem] md:items-center"
    >
      <span>
        <span className="block font-semibold whitespace-nowrap underline-offset-4 group-hover:underline md:text-[0.9375rem]/6">
          {trackingNumber}
        </span>
        <span className="block text-sm/6 text-body">{methodLabel}</span>
      </span>
      <span className="max-md:order-last">
        <RouteLine shipment={shipment} />
        <span className="mt-1.5 grid grid-cols-2 gap-4 text-sm/5.5 wrap-anywhere">
          <End label="From" city={from.city} person={shipment.shipper.name} />
          <End label="to" city={to.city} person={shipment.receiver.name} right />
        </span>
      </span>
      <span className="text-sm/6">
        <span className={cx("block text-base/6 font-semibold", isStuck(status) && "text-error")}>
          {statusLabel}
        </span>
        <Arrival shipment={shipment} />
      </span>
    </Link>
  );
}

function End({
  label,
  city,
  person,
  right = false,
}: {
  label: string;
  city: string;
  person: string;
  right?: boolean;
}) {
  return (
    <span className={cx(right && "text-right")}>
      <span className="sr-only">{label} </span>
      <span className="block font-medium">{city}</span>
      <span className="block text-body">{person}</span>
    </span>
  );
}

function Arrival({ shipment: { status, eta, overdue, deliveredAt } }: { shipment: StaffShipment }) {
  if (status === "delivered" && deliveredAt) {
    return (
      <span className="block text-body">
        <LocalTime iso={deliveredAt} format="moment" />
      </span>
    );
  }
  if (closedStatuses.includes(status)) return null;
  if (!eta) return <span className="block text-body">No arrival date</span>;
  return (
    <span className={cx("block", overdue ? "font-medium text-error" : "text-body")}>
      {overdue ? "Late, planned for " : "Arrives "}
      <PlannedDay iso={eta} />
    </span>
  );
}
