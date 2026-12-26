"use client";

import { useSearchParams } from "next/navigation";
import { TrackingForm } from "./TrackingForm";

/** Shown while shipments are being looked up, laid out like the result that comes next. */
export function WhileLooking() {
  const numbers = useSearchParams().getAll("number").join(", ");
  if (!numbers) return null;

  return (
    <section
      data-results
      aria-labelledby="hero"
      className="on-dark min-h-180 bg-brand md:min-h-200 xl:min-h-238"
    >
      <div className="shell pt-28 md:pt-32 xl:pt-34">
        <div className="max-w-[555px]">
          <TrackingForm look="hero" defaultValue={numbers} />
        </div>
        <h1 id="hero" className="mt-10 type-h1 text-balance max-md:text-center xl:mt-14">
          {numbers.includes(",") ? "Looking for your shipments" : "Looking for your shipment"}
        </h1>
      </div>
    </section>
  );
}
