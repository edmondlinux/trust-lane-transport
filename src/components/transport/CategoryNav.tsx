"use client";

import { useEffect, useRef, useState } from "react";

/** Bar that stays on screen and marks the category you are reading. */
export function CategoryNav({ items }: { items: { id: string; name: string }[] }) {
  const [current, setCurrent] = useState(items[0]?.id);
  const bar = useRef<HTMLUListElement>(null);

  // You are reading the last category that has passed the top third of the screen.
  useEffect(() => {
    function mark() {
      const line = window.innerHeight / 3;
      const reached = items.findLast(({ id }) => {
        const section = document.getElementById(id);
        return section && section.getBoundingClientRect().top <= line;
      });
      setCurrent((reached ?? items[0])?.id);
    }
    mark();
    window.addEventListener("scroll", mark, { passive: true });
    window.addEventListener("resize", mark);
    return () => {
      window.removeEventListener("scroll", mark);
      window.removeEventListener("resize", mark);
    };
  }, [items]);

  // On phones the bar is wider than the screen, so bring the marked name into view.
  useEffect(() => {
    const link = bar.current?.querySelector<HTMLElement>("[aria-current]");
    if (!bar.current || !link) return;
    bar.current.scrollTo({
      left: link.offsetLeft - (bar.current.clientWidth - link.offsetWidth) / 2,
      behavior: "smooth",
    });
  }, [current]);

  return (
    <nav aria-label="Categories" className="sticky top-0 z-10 border-y border-line bg-white">
      <ul
        ref={bar}
        className="relative mx-auto flex max-w-[76.25rem] gap-7 overflow-x-auto px-6 [scrollbar-width:none] md:px-10 xl:justify-between"
      >
        {items.map(({ id, name }) => (
          <li key={id} className="shrink-0">
            <a
              href={`#${id}`}
              aria-current={id === current ? "location" : undefined}
              className="block border-b-2 border-white/0 pt-4.5 pb-4 text-sm/5 font-medium text-body -outline-offset-2 transition-colors hover:text-ink aria-[current]:border-brand aria-[current]:text-ink"
            >
              {name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
