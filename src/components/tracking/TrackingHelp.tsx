import { ArrowLink } from "@/components/ui/ArrowLink";
import { exampleNumber, statusMeanings } from "@/content/tracking";
import { statuses, statusKeys } from "@/lib/shipments";

/** Help that is the same on every tracking page. */
export function TrackingHelp() {
  return (
    <div className="shell grid-page items-start gap-y-16 border-t border-line pt-20 pb-25 xl:pt-30 xl:pb-30">
      <section
        id="no-tracking-number"
        aria-labelledby="number-heading"
        className="col-span-12 scroll-mt-10 xl:col-span-4"
      >
        <h2 id="number-heading" className="type-h3">
          Where to find your tracking number
        </h2>
        <p className="mt-4 text-body">
          It’s in every email we send about your shipment, and it looks like this:
        </p>
        <p className="mt-3 text-lg/7 font-semibold">{exampleNumber}</p>
        <p className="mt-3 text-body">
          It never has the letters I and O, or the digits 0 and 1.
        </p>
        <p className="mt-6 text-body">
          Do you only have an order number? Customer Care can look for your package with that.
        </p>
        <ArrowLink href="/customer-care#contact" className="mt-3" small>
          Contact Customer Care
        </ArrowLink>
      </section>

      <section aria-labelledby="statuses-heading" className="col-span-12 xl:col-span-7 xl:col-start-6">
        <h2 id="statuses-heading" className="type-h3">
          What each status means
        </h2>
        <dl className="mt-5 grid gap-x-7.5 md:grid-cols-2">
          {statusKeys.map((status) => (
            <div key={status} className="border-b border-line py-4.5">
              <dt className="font-semibold">{statuses[status]}</dt>
              <dd className="mt-0.5 text-body">{statusMeanings[status]}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
