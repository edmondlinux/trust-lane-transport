import { Fragment } from "react";

/** Word positions where a set of lines breaks. */
function breaksIn(lines: string[]) {
  const positions = new Set<number>();
  let words = 0;
  for (const line of lines.slice(0, -1)) {
    words += line.split(" ").length;
    positions.add(words);
  }
  return positions;
}

/**
 * Heading text that breaks where the design breaks it.
 * `lines` applies from tablet up. `mobileLines` applies to phones; leave it out
 * to let the text wrap by itself there.
 */
export function Lines({
  lines,
  mobileLines = [],
}: {
  lines: string[];
  mobileLines?: string[];
}) {
  const wide = breaksIn(lines);
  const phone = breaksIn(mobileLines);
  const words = lines.join(" ").split(" ");

  const parts: { text: string; className?: string; breaks: boolean }[] = [];
  let start = 0;
  for (let end = 1; end <= words.length; end++) {
    const breaks = wide.has(end) || phone.has(end);
    if (!breaks && end < words.length) continue;
    const both = wide.has(end) && phone.has(end);
    parts.push({
      text: words.slice(start, end).join(" "),
      className: both ? undefined : wide.has(end) ? "max-md:hidden" : "md:hidden",
      breaks,
    });
    start = end;
  }

  return parts.map((part, index) => (
    <Fragment key={index}>
      {part.text}
      {part.breaks && (
        <>
          {" "}
          <br className={part.className} />
        </>
      )}
    </Fragment>
  ));
}
