import Link from "next/link";
import {
  FaFacebook,
  FaInstagram,
  FaLinkedin,
  FaTiktok,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";
import { LongArrowIcon } from "@/components/ui/icons";
import { Lines } from "@/components/ui/Lines";
import { Logo } from "@/components/ui/Logo";
import { callToAction, footerNav, site, socialLinks } from "@/content/site";
import { SupportChat } from "./SupportChat";
import { SupportEmail } from "./SupportEmail";

const socialIcons = {
  instagram: FaInstagram,
  facebook: FaFacebook,
  x: FaXTwitter,
  linkedin: FaLinkedin,
  tiktok: FaTiktok,
  youtube: FaYoutube,
};

/** Call to action band, footer and support chat. Every page ends with it. */
export function Footer({ chat = true }: { chat?: boolean }) {
  return (
    <div className="bg-surface">
      <section aria-labelledby="call-to-action" className="shell">
        <div className="flex flex-col items-center gap-11 border-b border-line pt-25 pb-25 text-center md:flex-row md:justify-between md:text-left xl:pt-30 xl:pb-[103px]">
          <h2 id="call-to-action" className="type-cta">
            <Lines {...callToAction} />
          </h2>
          <Link
            href={callToAction.button.href}
            className="group flex h-16 w-[230px] shrink-0 items-center justify-between rounded-control bg-brand px-6 font-semibold text-white transition-colors hover:bg-brand-dark"
          >
            {callToAction.button.label}
            <LongArrowIcon className="transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </section>

      <footer className="shell pt-25 pb-22.5 text-sm text-body xl:pt-24 xl:pb-[55px]">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8.5 md:grid-cols-3 md:gap-x-8 md:gap-y-11 xl:grid-cols-[437px_257px_206px_1fr] xl:gap-x-0">
          <div className="col-span-2 md:col-span-3 xl:col-span-1">
            <Link href="/" aria-label={`${site.name} home`} className="inline-block text-ink">
              <Logo className="h-14" />
            </Link>
            <p className="mt-5 max-w-[262px] text-base/[1.625] md:max-w-md xl:max-w-[262px]">
              {site.intro}
            </p>
            <SupportEmail className="mt-4" />
          </div>

          {footerNav.map(({ heading, links }) => (
            <nav key={heading} aria-label={heading}>
              <h3 className="text-base/7 font-semibold text-ink">{heading}</h3>
              <ul className="mt-2.5">
                {links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="inline-block py-[5px] leading-6 hover:text-brand hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-15.75 flex flex-col gap-3.25 md:flex-row md:items-center md:justify-between xl:mt-20 xl:pr-[46px]">
          <p>{site.copyright}</p>
          {socialLinks.length > 0 && (
            <ul className="-ml-3 flex gap-[3px] md:ml-0">
              {socialLinks.map(({ network, label, href }) => {
                const Icon = socialIcons[network];
                return (
                  <li key={network}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${label} (opens in a new tab)`}
                      className="grid size-11 place-items-center text-icon hover:text-brand"
                    >
                      <Icon aria-hidden className="size-5" />
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </footer>
      {chat && <SupportChat />}
    </div>
  );
}
