import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import type { Dots } from "@/lib/tracking/dots";

/**
 * Land drawn as dots, one unit apart. The dots reach past the edges, so the
 * element around it has to cut them off.
 */
export function DotScreen({
  columns,
  rows,
  dots,
  children,
}: {
  columns: number;
  rows: number;
  dots: Dots;
  children?: ReactNode;
}) {
  return (
    <svg
      viewBox={`0 0 ${columns} ${rows}`}
      aria-hidden
      className="absolute inset-0 size-full overflow-visible"
    >
      <g
        fill="none"
        stroke="currentColor"
        strokeWidth="0.5"
        strokeLinecap="round"
        strokeDasharray="0 1"
        opacity="0.4"
      >
        <path d={dots.path} className={cx(dots.phone.every > 1 && "max-md:hidden")} />
        {dots.phone.every > 1 && (
          <path
            d={dots.phone.path}
            transform={`scale(${dots.phone.every})`}
            className="md:hidden"
          />
        )}
      </g>
      {children}
    </svg>
  );
}
