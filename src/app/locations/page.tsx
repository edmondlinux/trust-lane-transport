import type { Metadata } from "next";
import Image from "next/image";
import { WorldMap } from "@/components/sections/WorldMap";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { Lines } from "@/components/ui/Lines";
import { hero, places, placeTypes } from "@/content/locations";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Locations",
  description: `${site.name} collects and delivers all over the world: at your door, at a port or airport, or at your warehouse.`,
};

export default function LocationsPage() {
  return (
    <>
      <Header tone="dark" current="/locations" />
      <main id="main">
        <section aria-labelledby="hero" className="on-dark bg-brand text-center">
          <div className="shell pt-33 pb-16 md:pt-40 xl:pt-43 xl:pb-22">
            <h1 id="hero" className="type-h1">
              <Lines lines={hero.lines} mobileLines={hero.mobileLines} />
            </h1>
            <p className="mx-auto mt-5 max-w-xl type-body">{hero.text}</p>
            <div className="mt-10 xl:mt-14">
              <WorldMap first />
            </div>
          </div>
        </section>

        <section
          aria-labelledby="places-heading"
          className="shell pt-25 pb-25 xl:pt-29.5 xl:pb-30"
        >
          <div className="mx-auto max-w-[760px] text-center">
            <h2 id="places-heading" className="type-h3">
              {places.title}
            </h2>
            <p className="mt-4 type-body text-body xl:mt-5.75">{places.text}</p>
          </div>
          <ul className="mt-9 grid gap-12.5 md:gap-10 xl:mt-16 xl:grid-cols-3 xl:gap-7.5">
            {placeTypes.map(({ id, title, image, alt, points }) => (
              <li
                key={id}
                id={id}
                className="scroll-mt-6 md:max-xl:grid md:max-xl:grid-cols-[2fr_3fr] md:max-xl:gap-x-8"
              >
                <div className="relative aspect-[360/240] self-start">
                  <Image
                    src={image}
                    alt={alt}
                    fill
                    sizes="(min-width: 75rem) 360px, (min-width: 48rem) 40vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <div>
                  <h3 className="type-title max-md:mt-4 xl:mt-5 xl:whitespace-nowrap">{title}</h3>
                  <ul className="mt-2 list-disc space-y-1 pl-5.5 text-sm/6 text-body md:text-base/6.5 xl:text-lg/7">
                    {points.map((point) => (
                      <li key={point} className="pl-1.5">
                        {point}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </>
  );
}
