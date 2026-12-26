import Link from "next/link";
import type { ReactNode } from "react";
import { MdArrowBack } from "react-icons/md";

/** Blue band with a way back and the title, then the form. */
export function FormPage({
  title,
  back,
  children,
}: {
  title: string;
  back: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <>
      <section aria-label={title} className="on-dark bg-brand">
        <div className="shell pt-8 pb-10 xl:pb-14">
          <BackLink {...back} />
          <h1 className="mt-6 type-cta">{title}</h1>
        </div>
      </section>
      <div className="shell pt-12 pb-25 xl:pt-16 xl:pb-30">{children}</div>
    </>
  );
}

export function BackLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="group inline-flex items-center gap-2 py-1 text-sm/6 font-medium underline-offset-4 hover:underline"
    >
      <MdArrowBack
        aria-hidden
        className="size-4.5 transition-transform group-hover:-translate-x-1"
      />
      {label}
    </Link>
  );
}
