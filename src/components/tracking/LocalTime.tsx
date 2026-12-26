"use client";

import { io } from "next/cache";
import { use } from "react";
import { BrowserText, onServer } from "./BrowserText";

const formats = {
  /** Monday 28 December, or 14 January 2027 */
  day: { weekday: "long", day: "numeric", month: "long" },
  /** 25 December at 14:55 */
  moment: { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" },
  /** 25 Dec, 14:55 */
  short: { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" },
  /** 14:55 */
  time: { hour: "2-digit", minute: "2-digit" },
} satisfies Record<string, Intl.DateTimeFormatOptions>;

/** The server can't know the visitor's time zone, so it writes Jakarta time first. */
const serverZone = "Asia/Jakarta";

/** Date or time in the visitor's own time zone, right from the first paint. */
export function LocalTime({ iso, format }: { iso: string; format: keyof typeof formats }) {
  // The year only shows when it isn't this year, so this needs today's date.
  use(io());
  const date = new Date(iso);
  const otherYear = date.getFullYear() !== new Date().getFullYear() && format !== "time";
  const options: Intl.DateTimeFormatOptions = {
    ...formats[format],
    ...(otherYear && { year: "numeric", weekday: undefined }),
  };
  const text = new Intl.DateTimeFormat("en-GB", {
    ...options,
    timeZone: onServer() ? serverZone : undefined,
  }).format(date);

  return (
    <BrowserText
      text={text}
      expression={`new Intl.DateTimeFormat("en-GB",${JSON.stringify(options)}).format(new Date(${JSON.stringify(iso)}))`}
      dateTime={iso}
    />
  );
}

/**
 * A planned day, such as an estimated arrival. It has no time, so it is the same
 * day for everyone, wherever they are.
 */
export function PlannedDay({ iso }: { iso: string }) {
  use(io());
  const date = new Date(iso);
  const otherYear = date.getUTCFullYear() !== new Date().getUTCFullYear();
  const text = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    ...(otherYear ? { year: "numeric" } : { weekday: "long" }),
    timeZone: "UTC",
  }).format(date);
  return <time dateTime={iso.slice(0, 10)}>{text}</time>;
}

/** Name of the time zone the page's times are in, such as "Western Indonesia Time". */
export function LocalZone() {
  use(io());
  const text = new Intl.DateTimeFormat("en-GB", {
    timeZoneName: "long",
    timeZone: onServer() ? serverZone : undefined,
  })
    .formatToParts()
    .find((part) => part.type === "timeZoneName")?.value;

  return (
    <BrowserText
      text={text ?? "your time zone"}
      expression={`new Intl.DateTimeFormat("en-GB",{timeZoneName:"long"}).formatToParts().find(p=>p.type=="timeZoneName").value`}
    />
  );
}
