"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { MdArrowForward, MdClose } from "react-icons/md";
import { MenuIcon } from "@/components/ui/icons";
import { Logo } from "@/components/ui/Logo";
import { mainNav, site } from "@/content/site";
import { cx } from "@/lib/cx";
import { LoginLink, useLoggedIn } from "./LoginLink";

const links = [
  { label: "Home", href: "/" },
  ...mainNav,
  { label: "Track", href: "/track" },
];

/** Full-screen menu for phones and tablets. */
export function MobileMenu({ current }: { current?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const loggedIn = useLoggedIn();
  const close = () => dialog.current?.close();

  // Turning a tablet sideways can bring back the full header, so shut the menu then.
  useEffect(() => {
    const fullHeader = window.matchMedia("(min-width: 64rem)");
    fullHeader.addEventListener("change", close);
    return () => fullHeader.removeEventListener("change", close);
  }, []);

  return (
    <>
      <button
        type="button"
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          dialog.current?.showModal();
          setOpen(true);
        }}
        className="grid size-12 place-items-center"
      >
        <MenuIcon />
      </button>

      <dialog
        ref={dialog}
        aria-label="Menu"
        onClose={() => setOpen(false)}
        className="h-dvh max-h-none w-full max-w-none scroll-pb-26 overflow-y-auto bg-white text-ink [--focus-ring:var(--color-brand)]"
      >
        <div className="flex min-h-full flex-col">
          <div className="grid h-22 shrink-0 grid-cols-[1fr_auto_1fr] items-center border-b border-line/60 bg-surface px-[21px]">
            <button
              type="button"
              aria-label="Close menu"
              onClick={close}
              className="grid size-12 place-items-center"
            >
              <MdClose aria-hidden className="size-6" />
            </button>
            <Link href="/" onClick={close} aria-label={`${site.name} home`}>
              <Logo className="h-[2.625rem]" />
            </Link>
          </div>

          <nav aria-label="Main" className="shell py-6">
            <ul>
              {links.map((link) => (
                <li key={link.label} className="border-b border-line">
                  <Link
                    href={link.href}
                    onClick={close}
                    aria-current={link.href === current ? "page" : undefined}
                    className="group flex items-center gap-4 py-4 text-xl/8 font-semibold aria-[current=page]:text-brand"
                  >
                    <MdArrowForward
                      aria-hidden
                      className="size-5 text-icon transition-transform group-hover:translate-x-1 group-aria-[current=page]:text-brand"
                    />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* On a short screen the end of the menu is out of sight. For staff it stays in view, and
              `scroll-pb` keeps the link that has the focus above it. */}
          <div
            className={cx(
              "mt-auto",
              loggedIn ? "sticky bottom-0 border-t border-line/60 bg-surface py-4" : "pb-10",
            )}
          >
            <div className="shell">
              <LoginLink
                onClick={close}
                className="flex h-16 items-center justify-center rounded-control bg-brand font-semibold text-white hover:bg-brand-dark"
              />
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
