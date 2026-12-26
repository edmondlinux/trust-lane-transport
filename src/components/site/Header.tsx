import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { mainNav, site } from "@/content/site";
import { cx } from "@/lib/cx";
import { HeaderMenu } from "./HeaderMenu";
import { LoginLink } from "./LoginLink";
import { MobileMenu } from "./MobileMenu";

/**
 * `dark` is white text over a photo or a blue hero, and sits on top of it.
 * `light` is black text on the surface colour.
 * `current` is the page's own address, so the menu can mark it.
 */
export function Header({
  tone = "light",
  current,
}: {
  tone?: "light" | "dark";
  current?: string;
}) {
  const dark = tone === "dark";

  return (
    <header
      className={cx(
        "z-20 border-b",
        dark
          ? "on-dark absolute inset-x-0 top-0 border-white/15"
          : "relative border-line/60 bg-surface",
      )}
    >
      <div className="group/bar grid h-[5.4375rem] grid-cols-[1fr_auto_1fr] items-center px-[21px] lg:gap-x-6 lg:pr-[26px] lg:pl-[30px]">
        <div className="lg:hidden">
          <MobileMenu current={current} />
        </div>
        <Link href="/" aria-label={`${site.name} home`} className="justify-self-start">
          <Logo white={dark} className="h-[2.625rem]" />
        </Link>

        <nav aria-label="Main" className="max-lg:hidden xl:mr-13">
          {/* "Dashboard" is longer than "Login", so the links make room for it on a small screen. */}
          <ul className="flex items-center gap-8 text-sm max-xl:group-has-[[href='/admin']]/bar:gap-6 xl:gap-12">
            {mainNav.map((item) => (
              <li key={item.label}>
                {item.menu ? (
                  <HeaderMenu label={item.label} links={item.menu} />
                ) : (
                  <Link
                    href={item.href}
                    aria-current={item.href === current ? "page" : undefined}
                    className="py-2 underline-offset-8 hover:underline"
                  >
                    {item.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-[34px] justify-self-end text-sm font-semibold max-lg:hidden">
          <Link
            href="/track"
            aria-current={current === "/track" ? "page" : undefined}
            className="py-2 underline-offset-8 hover:underline"
          >
            Track
          </Link>
          <LoginLink
            className={cx(
              "rounded-control px-4 py-2.5 transition-colors",
              dark
                ? "bg-white text-ink hover:bg-control"
                : "bg-brand text-white hover:bg-brand-dark",
            )}
          />
        </div>
      </div>
    </header>
  );
}
