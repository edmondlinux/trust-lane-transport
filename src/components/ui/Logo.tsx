import { logo } from "@/content/logo";
import { cx } from "@/lib/cx";

/**
 * The logo: a T made of the lines of a road, and the name. Set its size with a
 * height class. `white` is for blue, black and photo backgrounds.
 * The folder `brand` has it as files, for everything that isn't this website.
 */
export function Logo({ className, white }: { className?: string; white?: boolean }) {
  return (
    <svg
      viewBox={`${logo.left} ${logo.top} ${logo.width} ${logo.height}`}
      fill="currentColor"
      aria-hidden
      className={cx("w-auto", className)}
    >
      <path className={white ? undefined : "fill-brand"} d={logo.mark} />
      <path d={logo.name} />
    </svg>
  );
}
