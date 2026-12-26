"use client";

import Link, { useLinkStatus } from "next/link";
import { useRouter } from "next/navigation";
import { useId, useTransition } from "react";
import { filters, sorts, viewHref, type Filter, type View } from "@/lib/admin/list";
import { cx } from "@/lib/cx";
import { methods, type Method } from "@/lib/shipments";
import { Select } from "./form";

/** How many shipments each filter has. Unknown while searching. */
export type Counts = Partial<Record<Filter | "all", number>>;
type Option = { filter?: Filter; label: string; count?: number };

const optionsFor = (counts: Counts): Option[] => [
  { label: "All", count: counts.all },
  ...(Object.keys(filters) as Filter[]).map((filter) => ({
    filter,
    label: filters[filter],
    count: counts[filter],
  })),
];

/** Big screens: every status beside the list. */
export function StatusLinks({ view, counts }: { view: View; counts: Counts }) {
  return (
    <nav aria-label="Status">
      <ul className="-ml-3">
        {optionsFor(counts).map(({ filter, label, count }) => (
          <li key={label} className={cx(filter === "late" && "mb-4")}>
            <Link
              href={viewHref(view, { filter })}
              aria-current={view.filter === filter ? "page" : undefined}
              className="group block"
            >
              <StatusLabel label={label} count={count} alarm={filter === "late" && count! > 0} />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Marks the chosen status right away, while its shipments are still loading. */
function StatusLabel({ label, count, alarm }: { label: string; count?: number; alarm: boolean }) {
  const { pending } = useLinkStatus();
  const chosen = "bg-brand font-semibold text-white";
  return (
    <span
      className={cx(
        "flex justify-between gap-3 rounded-control px-3 py-2 text-[0.9375rem]/6 transition-colors",
        pending
          ? chosen
          : "group-not-aria-[current]:group-hover:bg-control group-aria-[current]:bg-brand group-aria-[current]:font-semibold group-aria-[current]:text-white",
      )}
    >
      {label}{" "}
      {count !== undefined && (
        <span
          className={cx(
            "tabular-nums",
            !pending && (alarm ? "font-semibold text-error" : "text-body"),
            "group-aria-[current]:text-white",
          )}
        >
          {count}
        </span>
      )}
    </span>
  );
}

/** Shipment type and order, and on small screens the status too. */
export function ListSelects({ view, counts }: { view: View; counts: Counts }) {
  const router = useRouter();
  const [loading, startLoading] = useTransition();
  const show = (change: Partial<View>) =>
    startLoading(() => router.push(viewHref(view, change), { scroll: false }));

  return (
    <div
      aria-busy={loading}
      className="grid grid-cols-2 gap-3 aria-busy:opacity-60 md:grid-cols-3 lg:flex"
    >
      <Choice
        label="Status"
        value={view.filter ?? ""}
        onChange={(filter) => show({ filter: (filter || undefined) as Filter | undefined })}
        className="max-md:col-span-2 lg:hidden"
      >
        {optionsFor(counts).map(({ filter = "", label, count }) => (
          <option key={label} value={filter}>
            {filter ? label : "All statuses"}
            {count !== undefined && ` (${count})`}
          </option>
        ))}
      </Choice>
      <Choice
        label="Shipment type"
        value={view.method ?? ""}
        onChange={(method) => show({ method: (method || undefined) as Method | undefined })}
      >
        <option value="">All types</option>
        {Object.entries(methods).map(([key, label]) => (
          <option key={key} value={key}>
            {label}
          </option>
        ))}
      </Choice>
      <Choice
        label="Order"
        value={view.sort}
        onChange={(sort) => show({ sort: sort as View["sort"] })}
      >
        {Object.entries(sorts).map(([key, label]) => (
          <option key={key} value={key}>
            {label}
          </option>
        ))}
      </Choice>
    </div>
  );
}

function Choice({
  label,
  value,
  onChange,
  className,
  children,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
  children: React.ReactNode;
}) {
  const id = useId();
  return (
    <div className={cx("lg:w-44", className)}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Select
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="text-sm max-md:px-3 max-md:pr-8"
      >
        {children}
      </Select>
    </div>
  );
}
