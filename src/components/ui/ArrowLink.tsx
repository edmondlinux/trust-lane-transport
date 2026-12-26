import Link from "next/link";
import { MdArrowForward } from "react-icons/md";
import { cx } from "@/lib/cx";

/** Blue "Learn More" link. `about` finishes the link's name for screen readers. */
export function ArrowLink({
  href,
  about,
  children = "Learn More",
  small = false,
  className,
}: {
  href: string;
  about?: string;
  children?: string;
  small?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cx(
        "group inline-flex items-center gap-2 py-1 text-sm/5 font-medium text-brand hover:text-brand-dark",
        !small && "xl:text-lg/5",
        className,
      )}
    >
      <span>
        {children}
        {about && <span className="sr-only"> about {about}</span>}
      </span>
      <MdArrowForward
        aria-hidden
        className="size-4.5 transition-transform group-hover:translate-x-1"
      />
    </Link>
  );
}
