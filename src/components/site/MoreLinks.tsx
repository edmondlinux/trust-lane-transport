import Link from "next/link";
import { useId } from "react";
import { MdArrowForward } from "react-icons/md";
import type { NavLink } from "@/content/site";

/** List of links to related pages, at the end of a page. */
export function MoreLinks({ title, links }: { title: string; links: NavLink[] }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="shell border-t border-line pt-14 pb-20 xl:pt-20 xl:pb-25">
      <h2 id={id} className="type-h3">
        {title}
      </h2>
      <LinkRows links={links} />
    </section>
  );
}

export function LinkRows({ links }: { links: NavLink[] }) {
  return (
    <ul className="mt-5 gap-x-7.5 md:grid md:grid-cols-2 xl:mt-7 xl:grid-cols-3">
      {links.map(({ label, href }) => (
        <li key={href} className="border-b border-line">
          <Link
            href={href}
            className="group flex items-center gap-4.5 py-5 text-lg/7 font-semibold hover:text-brand"
          >
            <MdArrowForward
              aria-hidden
              className="size-5 shrink-0 text-icon transition-transform group-hover:translate-x-1 group-hover:text-brand"
            />
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
