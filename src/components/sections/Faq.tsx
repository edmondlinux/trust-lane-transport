"use client";

import { useId, useState } from "react";
import { MdAdd, MdRemove } from "react-icons/md";
import { ArrowLink } from "@/components/ui/ArrowLink";
import { Lines } from "@/components/ui/Lines";
import { faqs } from "@/content/faqs";
import { cx } from "@/lib/cx";

/** Questions that open and close on their own. The second starts open. */
export function Faq() {
  const [open, setOpen] = useState<ReadonlySet<number>>(new Set([1]));
  const id = useId();

  function toggle(index: number) {
    const next = new Set(open);
    if (!next.delete(index)) next.add(index);
    setOpen(next);
  }

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="shell py-25 xl:pt-30 xl:pb-30.5"
    >
      <h2 id="faq-heading" data-reveal className="type-h2 max-md:text-center">
        <Lines
          lines={["Frequently", "asked questions"]}
          mobileLines={["Frequently", "asked questions"]}
        />
      </h2>
      <ul className="mx-auto mt-12 md:mt-8 xl:w-[945px]">
        {faqs.map(({ question, answer, more }, index) => {
          const isOpen = open.has(index);
          const Icon = isOpen ? MdRemove : MdAdd;
          return (
            <li key={question} data-reveal className="border-b border-line xl:last:border-0">
              <h3>
                <button
                  type="button"
                  id={`${id}-question-${index}`}
                  aria-expanded={isOpen}
                  aria-controls={`${id}-answer-${index}`}
                  onClick={() => toggle(index)}
                  className="group flex w-full items-start justify-between gap-10 py-4 text-left text-lg/7 font-medium md:items-center xl:h-32 xl:text-2xl/8.5"
                >
                  {question}
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-control transition-colors group-hover:bg-line md:size-12 xl:size-16">
                    <Icon aria-hidden className="size-4 text-icon md:size-6 xl:size-8" />
                  </span>
                </button>
              </h3>
              <div
                id={`${id}-answer-${index}`}
                role="region"
                aria-labelledby={`${id}-question-${index}`}
                className={cx(
                  "grid transition-[grid-template-rows,visibility] duration-300",
                  isOpen ? "visible grid-rows-[1fr]" : "invisible grid-rows-[0fr]",
                )}
              >
                <div className="overflow-hidden">
                  <div className="max-w-[840px] pb-6 text-sm/6 text-body md:text-base/6.5 xl:pb-8 xl:text-lg/7">
                    <p>{answer}</p>
                    {more && (
                      <ArrowLink href={more.href} small className="mt-2">
                        {more.label}
                      </ArrowLink>
                    )}
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
