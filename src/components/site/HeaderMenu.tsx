"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { MdKeyboardArrowDown } from "react-icons/md";
import type { NavLink } from "@/content/site";
import { cx } from "@/lib/cx";

/** Header button that shows and hides a list of links. */
export function HeaderMenu({ label, links }: { label: string; links: NavLink[] }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    function closeFromOutside(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", closeFromOutside);
    return () => document.removeEventListener("pointerdown", closeFromOutside);
  }, [open]);

  return (
    <div
      ref={root}
      className="relative -mr-[13px]"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          button.current?.focus();
        }
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen(!open)}
        className="flex items-center gap-0.5 py-2 underline-offset-8 hover:underline"
      >
        {label}
        <MdKeyboardArrowDown
          aria-hidden
          className={cx("size-4 transition-transform", open && "rotate-180")}
        />
      </button>
      <ul
        id={listId}
        hidden={!open}
        className="absolute top-full left-1/2 mt-3 w-68 -translate-x-1/2 border border-line bg-white py-2 text-ink [--focus-ring:var(--color-brand)]"
      >
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              onClick={() => setOpen(false)}
              className="block px-5 py-2.5 hover:bg-surface hover:text-brand"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
