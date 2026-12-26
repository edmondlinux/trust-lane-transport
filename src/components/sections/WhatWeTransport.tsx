import { CategoryTile } from "@/components/transport/CategoryTile";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { categories } from "@/content/transport";

/** Columns of each picture, out of 12. After the last one it starts again. */
const widths = [
  "md:col-span-5",
  "md:col-span-4",
  "md:col-span-3",
  "md:col-span-3",
  "md:col-span-4",
  "md:col-span-5",
  "md:col-span-7",
  "md:col-span-5",
];

/** All categories with a picture. Each one leads to its part of the page. */
export function WhatWeTransport() {
  return (
    <section
      id="what-we-transport"
      aria-labelledby="transport-heading"
      className="shell pt-25 pb-25 xl:pt-29.5 xl:pb-30"
    >
      <div className="grid-page items-end gap-y-4 max-md:text-center">
        <h2 id="transport-heading" data-reveal className="col-span-12 type-h2 xl:col-span-7">
          What we transport
        </h2>
        <div data-reveal className="col-span-12 md:col-span-10 xl:col-span-5">
          <p className="type-body text-body">
            Every kind of freight has its own crate, papers and route. Pick one to see what we
            carry and what you need to have ready.
          </p>
        </div>
      </div>
      <ul className="mt-12 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-12 md:gap-x-7.5 md:gap-y-11 xl:mt-17.5 xl:gap-y-13">
        {categories.map((category, index) => (
          <CategoryTile
            key={category.id}
            category={category}
            className={widths[index % widths.length]}
          />
        ))}
      </ul>
      <p data-reveal className="mt-11 max-md:text-center xl:mt-13">
        <ArrowLink href="/what-we-transport">See everything we carry</ArrowLink>
      </p>
    </section>
  );
}
