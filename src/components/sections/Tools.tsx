import { Lines } from "@/components/ui/Lines";
import { tools } from "@/content/features";
import { FeatureGrid } from "./FeatureGrid";

/** The ways to travel. */
export function Tools() {
  return (
    <section
      id="tools"
      aria-labelledby="tools-heading"
      className="shell pt-24 pb-25 xl:pt-30 xl:pb-30"
    >
      <h2 id="tools-heading" data-reveal className="type-h2 max-md:text-center">
        <Lines
          lines={["By sea, air, road or rail,", "or a mix of them"]}
          mobileLines={["By sea, air, road or rail,", "or a mix of them"]}
        />
      </h2>
      <FeatureGrid features={tools} iconClassName="size-8 md:size-10 xl:size-12" />
    </section>
  );
}
