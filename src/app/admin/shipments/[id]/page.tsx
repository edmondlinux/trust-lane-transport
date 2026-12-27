import type { Metadata } from "next";
import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { buttonLook } from "@/components/admin/button";
import { CreatedDialog } from "@/components/admin/CreatedDialog";
import { DeleteShipment } from "@/components/admin/DeleteShipment";
import { BackLink } from "@/components/admin/FormPage";
import { History } from "@/components/admin/History";
import { Notice } from "@/components/admin/Notice";
import { RouteStops } from "@/components/admin/RouteStops";
import { SentEmails } from "@/components/admin/SentEmails";
import { UpdateForm } from "@/components/admin/UpdateForm";
import { CopyLinkButton } from "@/components/tracking/CopyLinkButton";
import { DownloadLabel } from "@/components/tracking/DownloadLabel";
import { LiveUpdates } from "@/components/tracking/LiveUpdates";
import { LocalTime, PlannedDay } from "@/components/tracking/LocalTime";
import { PackageDetails } from "@/components/tracking/PackageDetails";
import { Party } from "@/components/tracking/Parties";
import { WhiteLink } from "@/components/tracking/WhiteLink";
import { getHistory, getShipment, readyServices } from "@/lib/admin/data";
import { stopName, stopsOf } from "@/lib/admin/route";
import type { StaffShipment } from "@/lib/admin/types";
import { staffLabel } from "@/lib/label/contents";
import { closedStatuses, packageTypes } from "@/lib/shipments";
import { sizeTexts, weightTexts } from "@/lib/units";

type Props = PageProps<"/admin/shipments/[id]">;
const pathOf = (id: string) => `/admin/shipments/${id}`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  // The page itself says what is wrong when this fails.
  const shipment = await getShipment(id, pathOf(id)).catch(() => null);
  return { title: shipment?.trackingNumber ?? "Shipment" };
}

export default function ShipmentPage(props: Props) {
  return (
    <Suspense fallback={<div className="min-h-120 bg-brand" />}>
      <Shipment {...props} />
    </Suspense>
  );
}

async function Shipment({ params, searchParams }: Props) {
  const { id } = await params;
  const shipment = await getShipment(id, pathOf(id));
  const [{ events, emails }, ready, { notice }] = await Promise.all([
    getHistory(id, pathOf(id)),
    readyServices(),
    searchParams,
  ]);
  const { trackingNumber: number, shipper, receiver } = shipment;
  const customerPage = `/track?number=${encodeURIComponent(number)}`;

  return (
    <>
      <LiveUpdates number={number} updatedAt={shipment.updatedAt} />
      {notice === "created" && <CreatedDialog number={number} />}
      <section aria-label={number} className="on-dark bg-brand">
        <div className="shell pt-8 pb-14 xl:pb-18">
          <Notice name={notice} />
          <BackLink href="/admin" label="All shipments" />
          <h1 className="mt-6 type-cta">{number}</h1>
          <p className="mt-2 type-body">
            <Summary shipment={shipment} />
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-4">
            <DownloadLabel label={staffLabel(shipment)} />
            <Link href={`${pathOf(id)}/edit`} className={buttonLook("white")}>
              Edit shipment
            </Link>
            <WhiteLink href={customerPage}>Customer’s page</WhiteLink>
          </div>
          <h2 className="sr-only">Route</h2>
          <div className="mt-10 xl:mt-14">
            <RouteStops shipment={shipment} />
          </div>
          <NotOnMap shipment={shipment} />
        </div>
      </section>

      {/* Phones show the details before the history, which can be long. */}
      <div className="shell grid-page items-start gap-y-16 pt-14 pb-25 xl:grid-rows-[auto_1fr] xl:pt-20 xl:pb-30">
        <section className="col-span-12 xl:col-span-7">
          <h2 id="update-heading" className="mb-6 type-h3">
            Add an update
          </h2>
          <UpdateForm shipment={shipment} emailReady={ready.email} />
        </section>

        <div className="col-span-12 grid gap-x-7.5 gap-y-12 bg-surface p-6 md:grid-cols-2 md:p-8 xl:col-span-4 xl:col-start-9 xl:row-span-2 xl:row-start-1 xl:grid-cols-1">
          <Party role="sender" party={withLinks(shipper)} />
          <Party role="receiver" party={withLinks(receiver)} />
          <Package shipment={shipment} />
          <section aria-labelledby="emails-heading">
            <h2 id="emails-heading" className="type-title">
              Emails
            </h2>
            <SentEmails emails={emails} number={number} />
          </section>
          <div>
            <CopyLinkButton path={customerPage} />
          </div>
          <div className="self-center">
            <DeleteShipment id={id} number={number} />
          </div>
        </div>

        <section aria-labelledby="history-heading" className="col-span-12 xl:col-span-7">
          <h2 id="history-heading" className="mb-6 type-h3">
            History
          </h2>
          <History shipment={shipment} events={events} />
        </section>
      </div>
    </>
  );
}

/** "In transit. Arrives Monday 28 December." */
function Summary({ shipment }: { shipment: StaffShipment }) {
  const { status, statusLabel, methodLabel, eta, overdue, deliveredAt } = shipment;
  let arrival: ReactNode;
  if (status === "delivered" && deliveredAt) {
    arrival = (
      <>
        Arrived on <LocalTime iso={deliveredAt} format="moment" />.
      </>
    );
  } else if (closedStatuses.includes(status)) {
    arrival = null;
  } else if (!eta) {
    arrival = "No arrival date yet.";
  } else {
    arrival = (
      <>
        {overdue ? "It’s late. The plan was " : "Arrives "}
        <PlannedDay iso={eta} />.
      </>
    );
  }
  return (
    <>
      <strong>{statusLabel}.</strong> {methodLabel}. {arrival}
    </>
  );
}

const link = "text-brand underline-offset-4 hover:underline";
const withLinks = ({ email, phone, ...party }: StaffShipment["shipper"]) => ({
  ...party,
  email: (
    <a href={`mailto:${email}`} className={link}>
      {email}
    </a>
  ),
  phone: phone && (
    <a href={`tel:${phone.replace(/[^+\d]/g, "")}`} className={link}>
      {phone}
    </a>
  ),
});

function Package({ shipment: { details } }: { shipment: StaffShipment }) {
  const { packageType, dimensionsCm, sizeUnit, instructions } = details;
  return (
    <PackageDetails
      type={packageType && packageTypes[packageType]}
      description={details.description}
      pieces={details.pieces}
      weight={weightTexts(details).typed}
      size={dimensionsCm && sizeTexts(dimensionsCm, sizeUnit).typed}
      value={details.declaredValue}
    >
      {instructions && (
        <>
          <h3 className="mt-4 font-medium">Instructions</h3>
          <p className="whitespace-pre-line text-body">{instructions}</p>
        </>
      )}
    </PackageDetails>
  );
}

/** Without its coordinates, a stop is missing on the customer's map. */
function NotOnMap({ shipment }: { shipment: StaffShipment }) {
  const missing = stopsOf(shipment).filter((stop) => !stop.coordinates);
  if (missing.length === 0) return null;
  const names = new Intl.ListFormat("en-GB").format(missing.map(stopName));
  return (
    <p className="mt-10 border-l-3 border-white pl-4 wrap-anywhere">
      The customer’s map doesn’t show {names}, because the city wasn’t found. Choose Edit shipment
      to check how the city and country are written.
    </p>
  );
}
