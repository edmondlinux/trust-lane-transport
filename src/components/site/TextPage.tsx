import Image from "next/image";
import type { ReactNode } from "react";
import { ArrowLink } from "@/components/ui/ArrowLink";
import type { TextBlock, TextSection } from "@/content/text";
import { cx } from "@/lib/cx";
import { Footer } from "./Footer";
import { Header } from "./Header";

/** Page with a title, sometimes a photo, and text in sections. */
export function TextPage({
  current,
  title,
  intro,
  image,
  sections,
  children,
}: {
  current?: string;
  title: string;
  intro: string;
  image?: { src: string; alt: string };
  sections: TextSection[];
  children?: ReactNode;
}) {
  return (
    <>
      <Header current={current} />
      <main id="main">
        <div className="shell grid-page items-end gap-y-5 pt-12 pb-10 md:pt-20 md:pb-12 xl:pt-24 xl:pb-16">
          <h1 className="col-span-12 type-h1 xl:col-span-8">{title}</h1>
          <p className="col-span-12 type-body text-body md:col-span-10 xl:col-span-4">{intro}</p>
        </div>
        <div className="shell pb-10 xl:pb-16">
          {image && (
            <div className="relative mb-4 aspect-[3/2] bg-control md:aspect-[1140/500] xl:mb-6">
              <Image
                {...image}
                alt={image.alt}
                fill
                preload
                sizes="(min-width: 75rem) 1140px, 100vw"
                className="object-cover"
              />
            </div>
          )}
          {sections.map(({ title: heading, blocks, links }, index) => (
            <section
              key={heading}
              className={cx(
                "grid-page gap-y-4 py-10 xl:py-14",
                (index > 0 || !image) && "border-t border-line",
              )}
            >
              <h2 className="col-span-12 type-h3 text-balance lg:col-span-4">{heading}</h2>
              <div className="col-span-12 space-y-4.5 type-body text-body lg:col-span-8 lg:max-w-2xl xl:mt-1">
                {blocks.map((block, i) => (
                  <Block key={i} block={block} />
                ))}
                {links && (
                  <p className="flex flex-wrap gap-x-7 gap-y-1">
                    {links.map(({ href, label }) => (
                      <ArrowLink key={href} href={href} small>
                        {label}
                      </ArrowLink>
                    ))}
                  </p>
                )}
              </div>
            </section>
          ))}
        </div>
        {children}
      </main>
      <Footer />
    </>
  );
}

function Block({ block }: { block: TextBlock }) {
  if (typeof block === "string") return <p>{block}</p>;
  if ("list" in block) {
    return (
      <ul className="list-disc space-y-2 pl-5.5 marker:text-icon">
        {block.list.map((item) => (
          <li key={item} className="pl-1.5">
            {item}
          </li>
        ))}
      </ul>
    );
  }
  if ("steps" in block) {
    return (
      <ol className="list-decimal space-y-2.5 pl-5.5 marker:font-semibold marker:text-ink">
        {block.steps.map((step) => (
          <li key={step} className="pl-1.5">
            {step}
          </li>
        ))}
      </ol>
    );
  }
  return (
    <dl>
      {block.rows.map(([term, text]) => (
        <div
          key={term}
          className="gap-x-7.5 border-line py-3.5 not-last:border-b first:pt-0 md:grid md:grid-cols-[12rem_1fr]"
        >
          <dt className="font-semibold text-ink">{term}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}
