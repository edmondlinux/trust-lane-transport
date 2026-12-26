import type { Metadata } from "next";
import { MdCheckBoxOutlineBlank } from "react-icons/md";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { CategoryNav } from "@/components/transport/CategoryNav";
import { PhotoRows } from "@/components/transport/PhotoRows";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { site } from "@/content/site";
import { categories, type TransportCategory } from "@/content/transport";

export const metadata: Metadata = {
  title: "What we transport",
  description: `Pets, reptiles, horses, cars, cargo, parcels, household goods and machinery: what ${site.name} carries, and what you need to have ready.`,
};

export default function WhatWeTransportPage() {
  return (
    <>
      <Header current="/what-we-transport" />
      <main id="main">
        <div className="shell grid-page items-end gap-y-5.5 pt-12 pb-12 max-md:text-center md:pt-20 xl:pt-24 xl:pb-18">
          <h1 className="col-span-12 type-h1 xl:col-span-7">What we transport</h1>
          <p className="col-span-12 type-body text-body md:col-span-10 xl:col-span-5">
            Live animals, vehicles, freight and parcels, to every part of the world. Here is what
            we carry, and what you need to have ready.
          </p>
        </div>

        <CategoryNav items={categories.map(({ id, name }) => ({ id, name }))} />

        <div className="shell">
          {categories.map((category, i) => (
            <Category key={category.id} category={category} first={i === 0} />
          ))}
        </div>

        <section aria-labelledby="not-listed" className="bg-surface">
          <div className="shell grid-page items-end gap-y-5 pt-20 pb-20 xl:pt-25 xl:pb-25">
            <div className="col-span-12 md:col-span-7">
              <h2 id="not-listed" className="type-h3">
                Not on this page?
              </h2>
              <p className="mt-3 type-body text-body">
                Most things can travel with the right box and the right papers. A few can’t, whoever
                carries them.
              </p>
            </div>
            <p className="col-span-12 flex flex-wrap gap-x-8 gap-y-2 md:col-span-5 md:justify-end">
              <ArrowLink href="/help/what-cannot-be-sent">What can’t be sent</ArrowLink>
              <ArrowLink href="/help/prices">What it costs</ArrowLink>
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

function Category({
  category: { id, title, text, carry, prepare, photos, more },
  first,
}: {
  category: TransportCategory;
  first: boolean;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-heading`}
      className="grid-page scroll-mt-14 items-start gap-y-9 border-line pt-16 pb-18 not-last:border-b xl:pt-22 xl:pb-24"
    >
      <div className="col-span-12 lg:sticky lg:top-24 lg:col-span-4">
        <h2 id={`${id}-heading`} className="type-h3">
          {title}
        </h2>
        <p className="mt-3.5 type-body text-body">{text}</p>
      </div>

      <div className="col-span-12 lg:col-span-8">
        <PhotoRows photos={photos} first={first} />
        <div className="mt-9 grid gap-x-7.5 gap-y-7 md:grid-cols-2">
          <div>
            <h3 className="font-semibold">What we carry</h3>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-body marker:text-icon">
              {carry.map((item) => (
                <li key={item} className="pl-1">
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="font-semibold">Have this ready</h3>
            <ul className="mt-2.5 space-y-2 text-body">
              {prepare.map((item) => (
                <li key={item} className="flex gap-2.5">
                  <MdCheckBoxOutlineBlank
                    aria-hidden
                    className="mt-0.5 size-5 shrink-0 text-icon"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-7">
          <ArrowLink href={more.href} small>
            {more.label}
          </ArrowLink>
        </p>
      </div>
    </section>
  );
}
