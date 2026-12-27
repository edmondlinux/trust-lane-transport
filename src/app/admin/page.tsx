import type { Metadata } from "next";
import Link from "next/link";
import { type ReactNode, Suspense } from "react";
import { MdAdd } from "react-icons/md";
import { buttonLook } from "@/components/admin/button";
import { type Counts, ListSelects, StatusLinks } from "@/components/admin/ListFilters";
import { ListSearch } from "@/components/admin/ListSearch";
import { Notice } from "@/components/admin/Notice";
import { RefreshOnReturn } from "@/components/admin/RefreshOnReturn";
import { ShipmentRow } from "@/components/admin/ShipmentRow";
import { getShipments } from "@/lib/admin/data";
import { readView, toQuery, type View, viewHref } from "@/lib/admin/list";

export const metadata: Metadata = { title: "Shipments" };

type Props = Pick<PageProps<"/admin">, "searchParams">;

export default function ShipmentsPage({ searchParams }: Props) {
  return (
    <>
      <RefreshOnReturn />
      <section aria-label="Shipments" className="on-dark bg-brand">
        <div className="shell pt-10 pb-10 md:pt-14 xl:pb-14">
          <Suspense>
            <Done searchParams={searchParams} />
          </Suspense>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="type-cta">
              Shipments
            </h1>
            <Link href="/admin/shipments/new" className={buttonLook("white")}>
              <MdAdd aria-hidden className="size-5" />
              New shipment
            </Link>
          </div>
          <div className="mt-6 xl:mt-8">
            <Suspense fallback={<ListSearch value="" />}>
              <Search searchParams={searchParams} />
            </Suspense>
          </div>
        </div>
      </section>
      <div className="shell pt-8 pb-25 lg:pt-12 xl:pb-30">
        <Suspense fallback={<p className="text-body">Loading shipments…</p>}>
          <Shipments searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function Done({ searchParams }: Props) {
  return <Notice name={(await searchParams).notice} />;
}

async function Search({ searchParams }: Props) {
  return <ListSearch value={readView(await searchParams).q} />;
}

async function Shipments({ searchParams }: Props) {
  const view = readView(await searchParams);
  const { items, total, pages, stats } = await getShipments(toQuery(view), viewHref(view));
  if (stats.total === 0) {
    return (
      <Empty title="No shipments yet" text="Create the first one. The receiver can track it right away.">
        <Link href="/admin/shipments/new" className={buttonLook("main")}>
          New shipment
        </Link>
      </Empty>
    );
  }

  // The counts are of all shipments, so they would be wrong beside search results.
  const counts: Counts = view.q
    ? {}
    : { all: stats.total, late: stats.overdue, ...stats.byStatus };
  return (
    <div className="grid-page">
      <div className="col-span-3 max-lg:hidden">
        <StatusLinks view={view} counts={counts} />
      </div>
      <section aria-label="Results" className="col-span-12 lg:col-span-9">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-5">
          <p role="status" className="min-w-0 type-title wrap-anywhere max-lg:order-last">
            {total.toLocaleString("en-GB")} {total === 1 ? "shipment" : "shipments"}
            {view.q && ` for “${view.q}”`}
          </p>
          <div className="max-lg:w-full">
            <ListSelects view={view} counts={counts} />
          </div>
        </div>
        {items.length > 0 ? (
          <ul className="mt-5 border-t border-line">
            {items.map((shipment) => (
              <li key={shipment.id} className="border-b border-line">
                <ShipmentRow shipment={shipment} />
              </li>
            ))}
          </ul>
        ) : (
          <NothingHere view={view} total={total} />
        )}
        {pages > 1 && items.length > 0 && <Pages view={view} pages={pages} />}
      </section>
    </div>
  );
}

function NothingHere({ view, total }: { view: View; total: number }) {
  if (total > 0) {
    return (
      <Empty title={`There is no page ${view.page}`} text="The list has become shorter.">
        <Link href={viewHref(view)} className={buttonLook("quiet")}>
          Go to the first page
        </Link>
      </Empty>
    );
  }
  return (
    <Empty
      title="Nothing found"
      text={
        view.q
          ? "Check the spelling, or search for a part of the number, name, email or city."
          : "No shipment fits these filters right now."
      }
    >
      <Link href="/admin" className={buttonLook("quiet")}>
        Show all shipments
      </Link>
    </Empty>
  );
}

function Empty({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="mt-5 border-y border-line py-12">
      <h2 className="type-title">{title}</h2>
      <p className="mt-1 mb-6 max-w-lg text-body">{text}</p>
      {children}
    </div>
  );
}

function Pages({ view, pages }: { view: View; pages: number }) {
  const { page } = view;
  return (
    <nav aria-label="Pages" className="mt-8 flex items-center justify-between gap-4">
      <p className="text-sm/6 text-body">
        Page {page} of {pages}
      </p>
      <div className="flex gap-3">
        {page > 1 && (
          <Link href={viewHref(view, { page: page - 1 })} className={buttonLook("quiet")}>
            Previous
          </Link>
        )}
        {page < pages && (
          <Link href={viewHref(view, { page: page + 1 })} className={buttonLook("quiet")}>
            Next
          </Link>
        )}
      </div>
    </nav>
  );
}
