"use client";

import { useState } from "react";
import { MdArrowBack, MdArrowForward } from "react-icons/md";
import { quotes } from "@/content/services";

/** One customer quote at a time, with previous and next buttons. */
export function QuoteSlider() {
  const [index, setIndex] = useState(0);
  const { text, author, role } = quotes[index];
  const show = (step: number) =>
    setIndex((index + step + quotes.length) % quotes.length);

  const buttonClass =
    "grid size-11 place-items-center rounded-full transition-colors hover:bg-white/15 xl:size-10";

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label="Customer quotes"
      className="grid gap-y-8.5 md:grid-cols-[1fr_auto] md:items-center md:gap-x-10 xl:gap-y-15"
    >
      <figure aria-live="polite" className="contents">
        <blockquote className="min-h-51 type-quote md:col-span-2 md:min-h-44 md:max-w-[930px] xl:min-h-58">
          {text}
        </blockquote>
        <figcaption className="text-base/5 max-md:-mt-0.5 md:text-xl/7 xl:text-2xl/8.5">
          <strong className="font-semibold">{author},</strong>{" "}
          <span className="max-md:block">{role}</span>
        </figcaption>
      </figure>
      <div className="-mx-3 flex justify-between md:-my-2 md:-mr-2 md:ml-0">
        <button
          type="button"
          aria-label="Previous quote"
          onClick={() => show(-1)}
          className={buttonClass}
        >
          <MdArrowBack aria-hidden className="size-5 xl:size-6" />
        </button>
        <button
          type="button"
          aria-label="Next quote"
          onClick={() => show(1)}
          className={buttonClass}
        >
          <MdArrowForward aria-hidden className="size-5 xl:size-6" />
        </button>
      </div>
    </div>
  );
}
