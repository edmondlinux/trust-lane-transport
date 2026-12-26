import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MdArrowForward } from "react-icons/md";
import { QuoteSlider } from "@/components/services/QuoteSlider";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { Lines } from "@/components/ui/Lines";
import { hero, overview, services } from "@/content/services";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Air, sea, road and rail freight, storage and special transport: when each one makes sense, and how it goes.",
};

export default function ServicesPage() {
  return (
    <>
      <Header tone="dark" current="/services" />
      <main id="main">
        <section
          aria-labelledby="hero"
          className="on-dark flex min-h-[646px] items-end bg-brand md:min-h-[36rem] xl:min-h-[747px]"
        >
          <div className="shell grid-page items-end gap-y-5.5 pt-33 pb-21 max-md:text-center md:pb-25 xl:pb-29">
            <h1 id="hero" className="col-span-12 type-h1 xl:col-span-9">
              <Lines lines={hero.lines} mobileLines={hero.mobileLines} />
            </h1>
            <p className="col-span-12 type-body max-md:px-3 md:col-span-8 xl:col-span-3">
              {hero.text}
            </p>
          </div>
        </section>

        <section
          aria-labelledby="overview-heading"
          className="shell pt-25 pb-25 xl:pt-30.5 xl:pb-29.75"
        >
          <div className="grid-page items-end gap-y-4 max-md:text-center">
            <h2 id="overview-heading" className="col-span-12 type-h2 xl:col-span-7">
              <Lines lines={overview.lines} mobileLines={overview.lines} />
            </h2>
            <p className="col-span-12 type-body text-body md:col-span-10 xl:col-span-5">
              {overview.text}
            </p>
          </div>
          <div className="relative mt-12 aspect-[1140/602] xl:mt-17.5">
            <Image
              src="/images/services-container-ship.jpg"
              alt="Loaded blue container ship moored under a row of port cranes"
              fill
              sizes="(min-width: 75rem) 1140px, 100vw"
              className="object-cover"
            />
          </div>
          <ul className="mt-7.5 gap-x-7.5 md:mt-10 md:columns-2 xl:mt-8.75 xl:ml-[190px]">
            {services.map(({ slug, title }) => (
              <li key={slug} className="break-inside-avoid border-b border-line">
                <Link
                  href={`/services/${slug}`}
                  className="group flex items-start gap-5 pt-[22px] pb-[18px] text-lg/6 font-semibold hover:text-brand xl:gap-6 xl:pt-8.75 xl:pb-5.75 xl:pl-1 xl:text-2xl/8.5"
                >
                  <MdArrowForward
                    aria-hidden
                    className="mt-0.5 size-5 shrink-0 text-icon transition-transform group-hover:translate-x-1 group-hover:text-brand xl:mt-1.25 xl:size-6"
                  />
                  {title}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-label="What customers say" className="on-dark bg-ink">
          <div className="shell pt-23.5 pb-22.5 xl:pt-25.5 xl:pb-24">
            <div className="xl:mx-[97.5px]">
              <QuoteSlider />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
