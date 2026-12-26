import type { ReactNode } from "react";
import { valueText } from "@/lib/units";
import { Detail } from "./Detail";

/** What is being shipped, for customers and for staff. */
export function PackageDetails({
  type,
  description,
  pieces,
  weight,
  size,
  value,
  children,
}: {
  /** Shipments from before there was a list of types have none. */
  type?: string | null;
  description: string;
  pieces: number;
  weight: ReactNode;
  size?: ReactNode;
  value?: { amount: number; currency: string } | null;
  children?: ReactNode;
}) {
  return (
    <section aria-labelledby="package-heading" className="wrap-anywhere">
      <h2 id="package-heading" className="type-title">
        What’s being shipped
      </h2>
      <p className="mt-3 whitespace-pre-line">{description}</p>
      <dl className="mt-2">
        {type && <Detail label="Package type">{type}</Detail>}
        <Detail label="Pieces / quantity">{pieces.toLocaleString("en-GB")}</Detail>
        <Detail label="Weight">{weight}</Detail>
        {size && <Detail label="Size">{size}</Detail>}
        {value && <Detail label="Value">{valueText(value)}</Detail>}
      </dl>
      {children}
    </section>
  );
}
