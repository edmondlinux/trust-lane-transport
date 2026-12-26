import type { ReactNode } from "react";
import { landDots, mercator } from "@/lib/tracking/dots";
import { DotScreen } from "./DotScreen";
import { TrackingForm } from "./TrackingForm";

/** Blue band with the search bar, over a map of the world. */
export function TrackingSearch({
  id = "hero",
  title,
  text,
  value,
  problem,
  help,
  children,
}: {
  /** For the heading. */
  id?: string;
  title: string;
  text: string;
  value?: string;
  problem?: string;
  help?: string;
  children?: ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="on-dark relative overflow-hidden bg-brand">
      <div className="shell pt-33 text-center md:pt-40 xl:pt-47">
        <h1 id={id} className="type-h1 text-balance">
          {title}
        </h1>
        <p className="mx-auto mt-4 max-w-150 type-body text-balance xl:mt-5">{text}</p>
        <div className="mx-auto mt-9 max-w-[555px] text-left xl:mt-12">
          <TrackingForm
            key={`${value} ${problem}`}
            look="hero"
            defaultValue={value}
            defaultProblem={problem}
            help={help}
          />
        </div>
        {children}
      </div>
      <World />
    </section>
  );
}

/** All land from Alaska to New Zealand, as dots. */
export function World() {
  const [north, south] = [mercator([0, 74]).y, mercator([0, -52]).y];
  const columns = 120;
  const step = 1 / columns;
  const rows = (south - north) * columns;
  const dots = landDots(
    {
      left: mercator([-169, 0]).x,
      top: north,
      step,
      columns: [0, columns - 1],
      rows: [0, Math.floor(rows)],
    },
    330 / columns,
  );

  return (
    <div className="shell pt-10 pb-12 xl:pt-14 xl:pb-16">
      <div className="relative mx-auto max-w-240" style={{ aspectRatio: columns / rows }}>
        <DotScreen columns={columns} rows={rows} dots={dots} />
      </div>
    </div>
  );
}
