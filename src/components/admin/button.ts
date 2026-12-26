import { cx } from "@/lib/cx";

const looks = {
  main: "bg-brand text-white hover:bg-brand-dark",
  danger: "bg-error text-white hover:bg-error/85",
  quiet: "border border-icon/70 bg-white text-ink hover:bg-control",
  white: "bg-white text-ink hover:bg-control",
};
export type ButtonLook = keyof typeof looks;

/** The same look for buttons and for links that act like one. */
export const buttonLook = (look: ButtonLook, className?: string) =>
  cx(
    "inline-flex h-12 items-center justify-center gap-2 rounded-control px-5 text-sm font-semibold transition-colors",
    looks[look],
    className,
  );
