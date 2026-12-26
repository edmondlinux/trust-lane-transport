import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function Icon({ d, ...props }: IconProps & { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="currentColor"
      fillRule="evenodd"
      aria-hidden
      {...props}
    >
      <path d={d} />
    </svg>
  );
}

/** Mining truck, drawn to match the design. */
export function HaulTruckIcon(props: IconProps) {
  return (
    <Icon
      {...props}
      d="M0 5.6h17V4h6.6v1.6H19v1.6h3l1 4.4 1 .8V17h-2.7a3 3 0 0 0-6 0H11a3 3 0 0 0-6 0h-.6l1.4-4.1L.9 8.4zM19 8.7v2.8h2.9l-.6-2.8zM8 14.8a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4m0 1.2a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3M18.3 14.8a2.7 2.7 0 1 0 0 5.4 2.7 2.7 0 0 0 0-5.4m0 1.2a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3"
    />
  );
}

/** Box with speed lines, drawn to match the design. */
export function FastParcelIcon(props: IconProps) {
  return (
    <Icon
      {...props}
      d="M15.3 3l7 3.95-7 3.95-7-3.95zM7.7 8.1l6.95 3.9v8.65L7.7 16.7zM22.9 8.1l-6.95 3.9v8.65l6.95-3.95zM2.6 4.3h6v1.2h-6zM.9 9.6h5.6v1.2H.9zM2.8 13.2h3.7v1.2H2.8zM.9 16.9h7.1v1.2H.9z"
    />
  );
}

/** Thin long arrow on the "Contact Us" button. */
export function LongArrowIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 22 10"
      width="22"
      height="10"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden
      {...props}
    >
      <path d="M0 5h20.5M16.5 1l4 4-4 4" />
    </svg>
  );
}

/** Two-line menu icon from the mobile design. */
export function MenuIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 16 12"
      width="16"
      height="12"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden
      {...props}
    >
      <path d="M0 1.5h16M0 10.5h16" />
    </svg>
  );
}

/** Teardrop map pin, 32 wide and 40 high. Its tip is the bottom centre. */
export const pinShape =
  "M16 0C7.16 0 0 7.1 0 15.86 0 25.9 11 35.2 16 40c5-4.8 16-14.1 16-24.14C32 7.1 24.84 0 16 0Zm0 24.6a8.6 8.6 0 1 1 0-17.2 8.6 8.6 0 0 1 0 17.2Z";

export function PinIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 32 40" fill="currentColor" aria-hidden {...props}>
      <path fillRule="evenodd" d={pinShape} />
    </svg>
  );
}
