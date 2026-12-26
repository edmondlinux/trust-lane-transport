import type { Metadata } from "next";
import Image from "next/image";
import { HeroBook } from "@/components/hero/HeroBook";
import { HomeMotion } from "@/components/motion/HomeMotion";
import { CustomerStories } from "@/components/sections/CustomerStories";
import { Faq } from "@/components/sections/Faq";
import { GlobalMap } from "@/components/sections/GlobalMap";
import { LatestArticles } from "@/components/sections/LatestArticles";
import { Tools } from "@/components/sections/Tools";
import { WhatWeTransport } from "@/components/sections/WhatWeTransport";
import { WhyChooseUs } from "@/components/sections/WhyChooseUs";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { TrackingForm } from "@/components/tracking/TrackingForm";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { Lines } from "@/components/ui/Lines";
import { beforeYouSend, hero, heroPictures, intro, life, stats } from "@/content/home";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: { absolute: `${site.name} | Worldwide shipping for pets, cars, cargo and parcels` },
  description: site.description,
};

export default function HomePage() {
  return (
    <>
      <Header tone="dark" current="/" />
      <main id="main">
        <HomeMotion />
        <HeroBook
          pictures={heroPictures}
          labelledBy="hero"
          className="flex min-h-[clamp(521px,88svh,640px)] items-end md:min-h-[40rem] xl:min-h-[747px]"
        >
          <div className="shell grid-page items-end gap-y-5.5 pt-34 pb-25 max-md:text-center xl:pb-29">
            <h1 id="hero" className="col-span-12 type-h1 xl:col-span-9">
              <Lines lines={hero.lines} mobileLines={hero.mobileLines} />
            </h1>
            <p className="col-span-12 type-body md:col-span-8 xl:col-span-3">{hero.text}</p>
          </div>
        </HeroBook>

        <section aria-labelledby="track-heading" className="border-b border-line bg-surface">
          <div className="shell grid-page items-center gap-y-4.5 py-10 xl:py-14">
            <h2
              id="track-heading"
              className="col-span-12 type-h3 max-md:text-center lg:col-span-5"
            >
              Where is your shipment?
            </h2>
            <div className="col-span-12 lg:col-span-7">
              <TrackingForm look="card" />
            </div>
          </div>
        </section>

        <section
          aria-label={`${site.name} in numbers`}
          className="shell pt-25 pb-23 xl:pt-31 xl:pb-29.5"
        >
          <ul className="grid gap-x-7.5 gap-y-9 text-center md:grid-cols-3 md:text-left">
            {stats.map(({ value, label }) => (
              <li key={label} data-reveal>
                <p data-count className="border-b border-line pb-3.5 type-stat xl:pb-2">
                  {value}
                </p>
                <p className="mt-4 text-lg/7 font-medium text-body md:mt-5.5">{label}</p>
              </li>
            ))}
          </ul>
        </section>

        <WhatWeTransport />

        <section
          id="about"
          aria-labelledby="intro-heading"
          className="shell grid-page gap-y-12 pt-25 pb-25 xl:py-29.5"
        >
          <h2 id="intro-heading" data-reveal className="col-span-12 type-h2 xl:col-span-7">
            <Lines lines={intro.lines} />
          </h2>
          <div
            data-reveal
            className="col-span-12 type-body text-body md:col-span-10 xl:col-span-5 xl:mt-11"
          >
            <p className="mb-3 text-lg/7 font-semibold text-ink xl:mb-7 xl:text-2xl/8.5">
              {intro.lead}
            </p>
            {intro.paragraphs.map((paragraph) => (
              <p key={paragraph} className="mb-5 xl:mb-7">
                {paragraph}
              </p>
            ))}
            <ArrowLink href={intro.link.href}>{intro.link.label}</ArrowLink>
          </div>
        </section>

        <WhyChooseUs />
        <Tools />
        <GlobalMap />
        <CustomerStories />

        <section
          aria-labelledby="life-heading"
          className="shell pt-25 pb-26 xl:pt-30 xl:pb-30"
        >
          <h2 id="life-heading" data-reveal className="type-h2 max-md:text-center">
            {life.title}
          </h2>
          <div className="mt-12 grid grid-cols-[156fr_132fr] items-start gap-6 md:grid-cols-[457.5fr_360fr_262.5fr] md:gap-7.5 xl:mt-18">
            <div data-drift="20" className="relative overflow-hidden aspect-[457/446] max-md:col-span-2">
              <div data-parallax className="absolute inset-0">
                <Image
                  src="/images/team-laughing.jpg"
                  alt="Three colleagues laughing together at a table"
                  fill
                  sizes="(min-width: 75rem) 458px, (min-width: 48rem) 40vw, 100vw"
                  className="object-cover"
                />
              </div>
            </div>
            <div data-drift="-14" className="relative overflow-hidden aspect-[358/497]">
              <div data-parallax className="absolute inset-0">
                <Image
                  src="/images/box-face.jpg"
                  alt="Person holding two stacked boxes with a face drawn on them"
                  fill
                  sizes="(min-width: 75rem) 360px, 50vw"
                  className="object-cover"
                />
              </div>
            </div>
            <div data-drift="44" className="relative overflow-hidden aspect-[264/331]">
              <div data-parallax className="absolute inset-0">
                <Image
                  src="/images/parcel-handover.jpg"
                  alt="Two people wearing masks handling a parcel"
                  fill
                  sizes="(min-width: 75rem) 263px, 42vw"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
          <div className="mt-12.5 grid-page gap-y-2 xl:mt-12">
            <h3 data-reveal className="col-span-12 text-lg/7 font-semibold md:col-span-5 xl:text-2xl/7.25">
              <Lines lines={life.captionLines} />
            </h3>
            <p data-reveal className="col-span-12 type-body text-body md:col-span-7 xl:col-span-5">
              {life.text}
            </p>
          </div>
        </section>

        <section
          aria-labelledby="more-heading"
          className="shell pt-25 pb-26.5 xl:py-30"
        >
          <h2 id="more-heading" data-reveal className="type-h3 max-md:text-center">
            Before you send something
          </h2>
          <ul className="mt-12.5 grid gap-4 md:grid-cols-2 md:gap-7.5 xl:mt-17.5 xl:grid-cols-4">
            {beforeYouSend.map(({ icon: Icon, title, href }) => (
              <li
                key={title}
                data-reveal
                className="flex min-h-66 flex-col items-start bg-surface p-8 pb-6 xl:min-h-[311px] xl:pt-7.5"
              >
                <Icon aria-hidden className="size-10 text-icon xl:size-12" />
                <h3 className="mt-9 mb-6 max-w-60 text-2xl/8.5 font-semibold xl:mt-8">
                  {title}
                </h3>
                <ArrowLink href={href} about={title} className="mt-auto" />
              </li>
            ))}
          </ul>
        </section>

        <LatestArticles />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
