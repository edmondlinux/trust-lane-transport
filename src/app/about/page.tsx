import type { Metadata } from "next";
import Image from "next/image";
import { VideoButton } from "@/components/about/VideoButton";
import { CustomerStories } from "@/components/sections/CustomerStories";
import { Faq } from "@/components/sections/Faq";
import { GlobalMap } from "@/components/sections/GlobalMap";
import { LatestArticles } from "@/components/sections/LatestArticles";
import { Tools } from "@/components/sections/Tools";
import { WhyChooseUs } from "@/components/sections/WhyChooseUs";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { Lines } from "@/components/ui/Lines";
import { approach, film, hero, trip } from "@/content/about";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "About",
  description: `${site.name} ships animals, vehicles, cargo and parcels to every part of the world. This is how we plan a trip, from your door to the other end.`,
};

export default function AboutPage() {
  return (
    <>
      <Header current="/about" />
      <main id="main">
        <section aria-labelledby="hero" className="bg-surface">
          <div className="shell pt-12 md:pt-20 xl:pt-24">
            <div className="grid-page items-end gap-y-5.5 max-md:text-center">
              <h1 id="hero" className="col-span-12 type-h1 xl:col-span-8">
                <Lines lines={hero.lines} mobileLines={hero.mobileLines} />
              </h1>
              <p className="col-span-12 type-body text-body md:col-span-8 xl:col-span-4 xl:max-w-[335px]">
                {hero.text}
              </p>
            </div>
            <div className="relative mt-8.5 aspect-[1140/427] md:mt-12 xl:mt-18">
              <Image
                src="/images/stacked-containers.jpg"
                alt="Shipping containers stacked beside a crane under a clear sky"
                fill
                preload
                sizes="(min-width: 75rem) 1140px, 100vw"
                className="object-cover"
              />
              {film && <VideoButton film={film} />}
            </div>
          </div>
        </section>

        <section
          aria-labelledby="approach-heading"
          className="shell grid-page gap-y-6 pt-25 pb-18 xl:pt-30 xl:pb-25"
        >
          <h2 id="approach-heading" className="col-span-12 type-h2 xl:col-span-7">
            <Lines lines={approach.lines} mobileLines={approach.lines} />
          </h2>
          <div className="col-span-12 space-y-5 type-body text-body md:col-span-10 xl:col-span-5 xl:mt-3 xl:space-y-7">
            {approach.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <p>
              <ArrowLink href={approach.link.href}>{approach.link.label}</ArrowLink>
            </p>
          </div>
        </section>

        <section id="how-it-works" aria-labelledby="trip-heading" className="shell">
          <div className="border-t border-line pt-16 pb-6 xl:pt-22 xl:pb-10">
            <h2 id="trip-heading" className="type-h3">
              {trip.title}
            </h2>
            <ol className="mt-8 grid gap-x-7.5 gap-y-9 md:grid-cols-2 xl:mt-12 xl:grid-cols-3 xl:gap-y-13">
              {trip.steps.map(({ title, text }, index) => (
                <li key={title} className="flex gap-5">
                  <span
                    aria-hidden
                    className="grid size-11 shrink-0 place-items-center rounded-full bg-brand text-lg/none font-semibold text-white"
                  >
                    {index + 1}
                  </span>
                  <div>
                    <h3 className="pt-1.5 type-title">{title}</h3>
                    <p className="mt-1.5 text-body">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <WhyChooseUs />
        <Tools />
        <GlobalMap />
        <CustomerStories />
        <LatestArticles />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
