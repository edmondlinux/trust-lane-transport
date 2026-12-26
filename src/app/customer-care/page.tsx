import type { Metadata } from "next";
import Link from "next/link";
import { MdArrowForward } from "react-icons/md";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { SupportEmail } from "@/components/site/SupportEmail";
import { TrackingForm } from "@/components/tracking/TrackingForm";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { lookup, quickLinks, topics } from "@/content/customer-care";

export const metadata: Metadata = {
  title: "Customer Care",
  description:
    "Track a shipment, change a delivery, and find out about papers, prices and customs duties.",
};

export default function CustomerCarePage() {
  return (
    <>
      <Header current="/customer-care" />
      <main id="main">
        <section aria-labelledby="hero" className="bg-surface">
          <div className="shell pt-12 pb-24.5 md:pt-20 md:pb-25 xl:pt-30 xl:pb-29.5">
            <h1 id="hero" className="type-h1 max-md:text-center">
              Customer Care
            </h1>
            <div className="mt-11.5 grid grid-cols-1 gap-4.5 md:gap-7.5 xl:mt-18 xl:grid-cols-2">
              <div id="track" className="scroll-mt-6 bg-white p-6 pb-5 xl:h-80">
                <h2 className="text-base/6 font-semibold">{lookup.title}</h2>
                <div className="mt-3 xl:mt-2.5">
                  <TrackingForm look="card" help={lookup.help} />
                </div>
                <hr className="mt-5 border-line xl:mt-8" />
                <h2 className="mt-7.5 text-base/6 font-semibold">{lookup.noNumber.title}</h2>
                <p className="mt-1.5 text-sm/6 text-body">{lookup.noNumber.text}</p>
                <ArrowLink href={lookup.noNumber.link.href} small className="mt-3">
                  {lookup.noNumber.link.label}
                </ArrowLink>
              </div>

              <ul className="grid gap-4.5 md:grid-cols-2 md:gap-7.5">
                {quickLinks.map(({ title, text, href }) => (
                  <li
                    key={title}
                    className="group relative bg-white p-6 md:min-h-[150px] xl:min-h-0"
                  >
                    <h2 className="max-w-[190px] text-base/[1.3125rem] font-semibold group-hover:text-brand">
                      <Link href={href} className="after:absolute after:inset-0">
                        {title}
                      </Link>
                    </h2>
                    <p className="mt-1 text-sm/6 text-body xl:mr-2">{text}</p>
                    <MdArrowForward
                      aria-hidden
                      className="absolute top-6.5 right-6 size-4 text-icon transition-transform group-hover:translate-x-1 group-hover:text-brand"
                    />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="topics-heading"
          className="shell pt-26 pb-25 xl:pt-30 xl:pb-30"
        >
          <h2 id="topics-heading" className="type-h3 max-md:text-center">
            How we can help
          </h2>
          <div className="mt-11.5 grid border border-line md:grid-cols-2 xl:mt-17.5">
            {topics.map(({ icon: Icon, title, text, links }) => (
              <article
                key={title}
                className="p-6 pb-4 max-md:not-first:border-t max-md:not-first:border-line md:pb-6 md:not-first:border-l md:not-first:border-line xl:p-8 xl:pb-9.75"
              >
                <h3 className="flex items-start gap-3.5 text-lg/5.5 font-semibold xl:items-center xl:gap-5 xl:text-2xl/8.5">
                  <Icon aria-hidden className="-mt-1 -mb-1.5 size-8 shrink-0 text-brand xl:my-0 xl:size-11" />
                  {title}
                </h3>
                <p className="mt-4 text-sm/6 text-body xl:mt-6.5 xl:text-base/6.5">{text}</p>
                <ul className="mt-6 border-t border-line pt-4 xl:mt-8 xl:pt-6">
                  {links.map(({ label, href }) => (
                    <li key={href}>
                      <ArrowLink href={href} small className="py-2">
                        {label}
                      </ArrowLink>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section
          id="contact"
          aria-labelledby="contact-heading"
          className="shell grid-page scroll-mt-10 items-baseline gap-y-4 pb-25 xl:pb-30"
        >
          <h2 id="contact-heading" className="col-span-12 type-h3 md:col-span-6">
            Write to us
          </h2>
          <div className="col-span-12 md:col-span-6">
            <p className="type-body text-body">
              For a price, tell us what it is, its size and weight, where it is now and where it
              has to go. Is it already on its way? Then add the tracking number.
            </p>
            <SupportEmail className="mt-4 text-lg/7 font-semibold" />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
