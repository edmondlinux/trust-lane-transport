"use client";

import Image from "next/image";
import { type KeyboardEvent, useId, useRef, useState } from "react";
import { testimonials } from "@/content/testimonials";
import { cx } from "@/lib/cx";
import { BrandLogo } from "./BrandLogos";

/** Customer quotes, with one tab for each brand. */
export function CustomerStories() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();

  function moveBetweenTabs(event: KeyboardEvent) {
    const last = testimonials.length - 1;
    const next = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(next);
    tabs.current[next]?.focus();
  }

  return (
    <section id="customer-stories" aria-label="Customer stories" className="py-25 xl:py-30">
      <div className="shell">
        {testimonials.map(({ brand, quote, author, role }, index) => (
          <div
            key={brand}
            role="tabpanel"
            id={`${id}-panel-${brand}`}
            aria-labelledby={`${id}-tab-${brand}`}
            tabIndex={0}
            hidden={index !== active}
            className="grid md:grid-cols-[2fr_3fr] xl:grid-cols-[360px_780px]"
          >
            <div className="relative aspect-[360/369] overflow-hidden md:aspect-auto md:h-full xl:h-[369px]">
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
            <figure className="flex flex-col justify-between gap-5.5 bg-surface p-6 pt-8.5 md:p-10 xl:px-16 xl:pt-[63px] xl:pb-[60px]">
              <blockquote className="animate-story text-lg/7 md:text-2xl/8.5 xl:text-[2rem]/[2.625rem]">
                “{quote}”
              </blockquote>
              <figcaption className="animate-story flex items-center justify-between gap-6">
                <span>
                  <span className="block font-semibold xl:text-lg/6">{author}</span>
                  <span className="block text-sm/6 text-body">{role}</span>
                </span>
                <BrandLogo brand={brand} className="text-body xl:text-[1.375rem]" />
              </figcaption>
            </figure>
          </div>
        ))}

        <div
          role="tablist"
          aria-label="Customer stories"
          onKeyDown={moveBetweenTabs}
          className="mt-11 flex overflow-x-auto border-b border-line max-md:-mx-6 max-md:[scrollbar-width:none] xl:mt-7"
        >
          {testimonials.map(({ brand, name }, index) => {
            const selected = index === active;
            return (
              <button
                key={brand}
                ref={(element) => {
                  tabs.current[index] = element;
                }}
                type="button"
                role="tab"
                id={`${id}-tab-${brand}`}
                aria-controls={`${id}-panel-${brand}`}
                aria-selected={selected}
                aria-label={name}
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(index)}
                className={cx(
                  "grid h-[74px] w-[142px] shrink-0 place-items-center border-b-2 text-[1.0625rem] transition-colors -outline-offset-4 md:h-27 md:w-1/4 md:text-2xl xl:h-33 xl:border-b-3 xl:text-[1.875rem]",
                  selected
                    ? "border-brand"
                    : "border-white/0 text-body hover:border-body/40 hover:text-ink",
                )}
              >
                <BrandLogo brand={brand} colored={selected} />
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
