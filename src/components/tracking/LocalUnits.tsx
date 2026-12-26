"use client";

import { poundZones } from "@/lib/units";
import { BrowserText, onServer } from "./BrowserText";

/**
 * A weight or a size in the units of the visitor's own region, right from the first paint.
 * The server can't know the region, so it writes the metric one first.
 */
export function LocalUnits({ metric, american }: { metric: string; american: string }) {
  const isAmerican =
    !onServer() && poundZones.test(new Intl.DateTimeFormat().resolvedOptions().timeZone);
  return (
    <BrowserText
      text={isAmerican ? american : metric}
      expression={`/${poundZones.source}/.test(new Intl.DateTimeFormat().resolvedOptions().timeZone)?${JSON.stringify(american)}:${JSON.stringify(metric)}`}
    />
  );
}
