import { MdEmail } from "react-icons/md";
import { supportEmail } from "@/content/site";
import { cx } from "@/lib/cx";

/** The address customers write to. Opens a new email. */
export function SupportEmail({ className }: { className?: string }) {
  // On a narrow phone the address breaks after the @.
  const [user, domain] = supportEmail.split("@");
  return (
    <address className={cx("not-italic", className)}>
      <a
        href={`mailto:${supportEmail}`}
        className="inline-flex max-w-full items-center gap-3.5 py-1.5 hover:text-brand hover:underline"
      >
        <MdEmail aria-hidden className="size-6 shrink-0 text-icon" />
        <span className="min-w-0 wrap-anywhere">
          {user}@<wbr />
          {domain}
        </span>
      </a>
    </address>
  );
}
