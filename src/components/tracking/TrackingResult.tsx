import type { ReactNode } from "react";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { customerLabel } from "@/lib/label/contents";
import { closedStatuses, type Tracking } from "@/lib/shipments";
import { tidyPlace } from "@/lib/tracking/places";
import { lastSeen, summarize } from "@/lib/tracking/summary";
import { sizeTexts, weightTexts } from "@/lib/units";
import { CopyLinkButton } from "./CopyLinkButton";
import { Detail } from "./Detail";
import { DownloadLabel } from "./DownloadLabel";
import { LiveUpdates } from "./LiveUpdates";
import { LocalTime, LocalZone, PlannedDay } from "./LocalTime";
import { LocalUnits } from "./LocalUnits";
import { PackageDetails } from "./PackageDetails";
import { Parties } from "./Parties";
import { RouteMap } from "./RouteMap";
import { TrackingForm } from "./TrackingForm";
import { TransitTree } from "./TransitTree";
import { WhiteLink } from "./WhiteLink";

/** One shipment: where it is, when it arrives, its route and its details. */
export function TrackingResult({ tracking }: { tracking: Tracking }) {
  const { trackingNumber, status, from, to } = tracking;
  const { headline, text, action } = summarize(tracking);
  const open = !closedStatuses.includes(status);
  const seen = lastSeen(tracking);

  return (
    <>
      {open && <LiveUpdates number={trackingNumber} updatedAt={tracking.updatedAt} />}

      <section aria-labelledby="hero" className="on-dark bg-brand">
        {/* Without a map below it, this needs its own space at the bottom. */}
        <div className="shell pt-28 last:pb-16 md:pt-32 xl:pt-34 xl:last:pb-20">
          <div className="max-w-[555px]">
            <TrackingForm key={trackingNumber} look="hero" defaultValue={trackingNumber} />
          </div>
          <div className="mt-10 grid-page items-end gap-y-8 max-md:text-center xl:mt-14">
            <div
              aria-live="polite"
              className="col-span-12 wrap-break-word md:col-span-6 xl:col-span-8"
            >
              <h1 id="hero" className="type-h1 text-balance">
                {headline}
              </h1>
              {text && <p className="mt-3 type-body text-balance xl:mt-4">{text}</p>}
              {seen && (
                <p className="mt-3 type-body text-balance xl:mt-4">
                  {seen.text} <LocalTime iso={seen.at} format="moment" />
                </p>
              )}
              {action && (
                <p className="mt-4 xl:mt-5">
                  <WhiteLink href={action.href}>{action.label}</WhiteLink>
                </p>
              )}
            </div>
            <div className="col-span-12 md:col-span-6 xl:col-span-4">
              <Arrival tracking={tracking} />
            </div>
            <div className="col-span-12 flex flex-wrap items-center gap-y-4 max-md:justify-center">
              <DownloadLabel label={customerLabel(tracking)} />
            </div>
          </div>
        </div>
        <RouteMap tracking={tracking} />
      </section>

      {/* Phones show the updates first. Big screens have room for the two people above them. */}
      <div className="shell grid-page items-start gap-y-16 pt-20 pb-25 xl:grid-rows-[auto_1fr] xl:gap-y-20 xl:pt-25 xl:pb-30">
        <section
          aria-labelledby="route-heading"
          className="col-span-12 xl:col-span-7 xl:row-start-2"
        >
          <h2 id="route-heading" className="type-h3">
            Route and updates
          </h2>
          <p className="mt-2 text-body">
            Times are in <LocalZone />.
          </p>
          <div className="mt-10">
            <TransitTree tracking={tracking} />
          </div>
        </section>

        <div className="col-span-12 xl:col-span-7 xl:row-start-1">
          <Parties shipper={tracking.shipper} receiver={tracking.receiver} />
        </div>

        <div className="col-span-12 grid gap-x-7.5 gap-y-12 bg-surface p-6 md:grid-cols-2 md:p-8 xl:col-span-4 xl:col-start-9 xl:row-span-2 xl:row-start-1 xl:grid-cols-1">
          <PackageDetails
            type={tracking.packageTypeLabel}
            description={tracking.description}
            pieces={tracking.pieces}
            weight={<LocalUnits {...weightTexts(tracking)} />}
            size={
              tracking.dimensionsCm && (
                <LocalUnits {...sizeTexts(tracking.dimensionsCm, tracking.sizeUnit)} />
              )
            }
            value={tracking.declaredValue}
          />
          <section aria-labelledby="details-heading">
            <h2 id="details-heading" className="type-title">
              Shipment details
            </h2>
            <dl className="mt-2">
              <Detail label="Number">{trackingNumber}</Detail>
              <Detail label="Shipment type">{tracking.methodLabel}</Detail>
              <Detail label="From">{tidyPlace(`${from.city}, ${from.country}`)}</Detail>
              <Detail label="To">{tidyPlace(`${to.city}, ${to.country}`)}</Detail>
            </dl>
            <div className="mt-6">
              <CopyLinkButton path={`/track?number=${encodeURIComponent(trackingNumber)}`} />
              <p className="mt-2 text-sm/6 text-body">
                Anyone with the link can see everything on this page, with both names and addresses.
              </p>
            </div>
            <ul className="mt-5 space-y-2">
              {open && (
                <li>
                  <ArrowLink href="/help/change-a-delivery" small>
                    Change the delivery
                  </ArrowLink>
                </li>
              )}
              <li>
                <ArrowLink href="/customer-care#contact" small>
                  Contact Customer Care
                </ArrowLink>
              </li>
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}

/** When it arrives, or when it arrived. Nothing for shipments that never will. */
function Arrival({ tracking }: { tracking: Tracking }) {
  const { status, eta, overdue, deliveredAt } = tracking;
  if (status === "delivered") {
    if (!deliveredAt) return null;
    return (
      <Fact label="Delivered on" note={<LocalTime iso={deliveredAt} format="time" />}>
        <LocalTime iso={deliveredAt} format="day" />
      </Fact>
    );
  }
  if (closedStatuses.includes(status)) return null;
  if (!eta) return <Fact label="Estimated arrival">No date yet</Fact>;
  return (
    <Fact
      label={overdue ? "Planned arrival" : "Estimated arrival"}
      note={overdue && "It’s running late. A new date shows here once it’s known."}
    >
      <PlannedDay iso={eta} />
    </Fact>
  );
}

function Fact({ label, note, children }: { label: string; note?: ReactNode; children: ReactNode }) {
  return (
    <>
      <p className="type-body">{label}</p>
      {/* Small enough for "Wednesday 23 September" on one line. */}
      <p className="type-h3 xl:text-[1.75rem]">{children}</p>
      {note && <p className="mt-1 type-body">{note}</p>}
    </>
  );
}
