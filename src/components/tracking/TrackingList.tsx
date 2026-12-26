import Link from "next/link";
import { MdArrowForward } from "react-icons/md";
import { closedStatuses } from "@/lib/shipments";
import type { TrackingResult } from "@/lib/tracking/find";
import { summarize } from "@/lib/tracking/summary";
import { LocalTime, PlannedDay } from "./LocalTime";
import { TrackingForm } from "./TrackingForm";

/** Several shipments at once. Each one opens its own page. */
export function TrackingList({ results }: { results: TrackingResult[] }) {
  const numbers = results.map(({ number }) => number).join(", ");
  return (
    <>
      <section aria-labelledby="hero" className="on-dark bg-brand">
        <div className="shell pt-28 pb-16 md:pt-32 xl:pt-34 xl:pb-20">
          <div className="max-w-[555px]">
            <TrackingForm key={numbers} look="hero" defaultValue={numbers} />
          </div>
          <h1 id="hero" className="mt-10 type-h1 max-md:text-center xl:mt-14">
            Your {results.length} shipments
          </h1>
        </div>
      </section>
      <div className="shell pt-12 pb-25 xl:pt-20 xl:pb-30">
        <ul className="border-t border-line">
          {results.map((result) => (
            <li key={result.number} className="border-b border-line">
              <Row result={result} />
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

function Row({ result }: { result: TrackingResult }) {
  if (result.state !== "found") {
    return (
      <div className="py-6 xl:py-8">
        <p className="type-title">
          {result.state === "not_found" ? "We can’t find this number" : "Not available right now"}
        </p>
        <p className="text-body">{result.number}</p>
      </div>
    );
  }
  const { status, eta, overdue, deliveredAt } = result.tracking;
  const open = !closedStatuses.includes(status);
  return (
    <Link
      href={`/track?number=${encodeURIComponent(result.number)}`}
      className="group grid grid-cols-[1fr_auto] items-center gap-x-6 py-6 md:grid-cols-[1fr_16rem_auto] xl:py-8"
    >
      <span className="wrap-anywhere">
        <span className="block type-title underline-offset-4 group-hover:underline">
          {summarize(result.tracking).headline}
        </span>
        <span className="block text-body">{result.number}</span>
      </span>
      <span className="text-body max-md:row-start-2">
        {status === "delivered" && deliveredAt && <LocalTime iso={deliveredAt} format="moment" />}
        {open && !eta && "No arrival date yet"}
        {open && eta && (
          <>
            {overdue ? "Late, planned for " : "Expected "}
            <PlannedDay iso={eta} />
          </>
        )}
      </span>
      <MdArrowForward
        aria-hidden
        className="size-6 text-brand transition-transform group-hover:translate-x-1 max-md:row-span-2 max-md:row-start-1 max-md:col-start-2"
      />
    </Link>
  );
}
