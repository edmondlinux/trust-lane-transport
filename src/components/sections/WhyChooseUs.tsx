import { whyChooseUs } from "@/content/features";
import { FeatureGrid } from "./FeatureGrid";

export function WhyChooseUs() {
  return (
    <section
      id="why-choose-us"
      aria-labelledby="why-heading"
      className="shell py-25 xl:pt-30 xl:pb-29.5"
    >
      <h2 id="why-heading" data-reveal className="type-h2 max-md:text-center">
        Why choose us?
      </h2>
      <FeatureGrid features={whyChooseUs} iconClassName="size-8 md:size-12 xl:size-16" />
    </section>
  );
}
