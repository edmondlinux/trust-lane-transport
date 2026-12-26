import { ArrowLink } from "@/components/ui/ArrowLink";
import type { Feature } from "@/content/features";
import { cx } from "@/lib/cx";

export function FeatureGrid({
  features,
  iconClassName,
}: {
  features: Feature[];
  iconClassName: string;
}) {
  return (
    <ul className="mt-12.5 grid gap-x-7.5 gap-y-10 text-center md:grid-cols-3 md:text-left xl:mt-15 xl:gap-y-15">
      {features.map(({ icon: Icon, title, text, href }) => (
        <li key={title} data-reveal>
          <Icon aria-hidden className={cx("text-icon max-md:mx-auto", iconClassName)} />
          <h3 className="mt-5.5 type-title xl:mt-8">{title}</h3>
          <p className="mt-1 type-body text-body xl:mt-2.5">{text}</p>
          {href && (
            <p className="mt-1.75 type-body xl:mt-6.25">
              <ArrowLink href={href} about={title} className="-my-1" />
            </p>
          )}
        </li>
      ))}
    </ul>
  );
}
