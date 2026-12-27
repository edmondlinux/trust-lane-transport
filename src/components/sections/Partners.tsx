import Image from "next/image";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { partners } from "@/content/partners";
import { BrandLogo } from "./BrandLogos";

/** The companies we work with, and their logos. */
export function Partners() {
  const { title, text, link, list } = partners;
  return (
    <section id="partners" aria-labelledby="partners-heading" className="py-25 xl:py-30">
      <div className="shell">
        <div className="grid md:grid-cols-[2fr_3fr] xl:grid-cols-[360px_780px]">
          <div className="relative aspect-[360/300] overflow-hidden md:aspect-auto md:h-full xl:h-[369px]">
            <div data-parallax="wide" className="absolute inset-0">
              <Image
                src="/images/testimonial-port-cranes.jpg"
                alt="Blue port cranes beside the water"
                fill
                sizes="(min-width: 75rem) 360px, (min-width: 48rem) 40vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
          <div className="flex flex-col justify-center bg-surface p-6 py-10 md:p-10 xl:px-16">
            <h2 id="partners-heading" data-reveal className="type-h2">
              {title}
            </h2>
            <p data-reveal className="mt-4 text-lg/7 text-body xl:mt-6 xl:text-2xl/8.5">
              {text}
            </p>
            <p className="mt-6 xl:mt-8">
              <ArrowLink href={link.href}>{link.label}</ArrowLink>
            </p>
          </div>
        </div>
        <ul className="mt-7.5 grid grid-cols-2 gap-px border border-line bg-line md:grid-cols-4">
          {list.map(({ brand, name }) => (
            <li
              key={brand}
              className="grid h-27 place-items-center bg-white text-2xl xl:h-33 xl:text-[1.875rem]"
            >
              <span className="sr-only">{name}</span>
              <BrandLogo brand={brand} colored />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
