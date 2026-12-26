import Link from "next/link";

/** Underlined link for blue backgrounds. */
export function WhiteLink({ href, children }: { href: string; children: string }) {
  return (
    <Link
      href={href}
      className="inline-block py-1 font-semibold underline decoration-2 underline-offset-6 hover:decoration-4"
    >
      {children}
    </Link>
  );
}
