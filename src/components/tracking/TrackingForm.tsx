"use client";

import Form from "next/form";
import { useId, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { readTrackingInput } from "@/lib/tracking/numbers";
import { cx } from "@/lib/cx";

/**
 * Sends the numbers to the tracking page. `card` is the bordered box from
 * Customer Care, `hero` is the white bar used on blue.
 */
export function TrackingForm({
  look,
  defaultValue = "",
  defaultProblem,
  help,
}: {
  look: "card" | "hero";
  defaultValue?: string;
  defaultProblem?: string;
  help?: string;
}) {
  const [problem, setProblem] = useState(defaultProblem);
  const input = useRef<HTMLInputElement>(null);
  const id = useId();
  const hero = look === "hero";

  return (
    <Form
      action="/track"
      onSubmit={(event) => {
        const found = readTrackingInput(input.current?.value ?? "").problem;
        setProblem(found);
        if (found) {
          event.preventDefault();
          input.current?.focus();
        }
      }}
    >
      <label htmlFor={`${id}-number`} className="sr-only">
        Tracking number or numbers
      </label>
      <div
        className={cx(
          "flex bg-white text-ink outline-2 outline-offset-0 outline-white/0 has-[input:focus-visible]:outline-[var(--focus-ring,var(--color-brand))]",
          hero
            ? "rounded-control p-1 has-[input:focus-visible]:outline-offset-3 xl:h-16 xl:p-2"
            : "border border-line p-[3px] xl:h-14",
          problem && !hero && "border-error",
        )}
      >
        <input
          ref={input}
          id={`${id}-number`}
          name="number"
          type="text"
          defaultValue={defaultValue}
          placeholder="Enter your tracking number(s)"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          enterKeyHint="search"
          aria-invalid={problem ? true : undefined}
          aria-describedby={cx(problem && `${id}-problem`, help && `${id}-help`) || undefined}
          onChange={() => problem && setProblem(undefined)}
          className="min-w-0 flex-1 bg-white/0 px-3 text-base text-ellipsis outline-none placeholder:text-body max-md:placeholder:text-sm md:px-5"
        />
        <TrackButton hero={hero} />
      </div>
      {problem && (
        <p
          id={`${id}-problem`}
          role="alert"
          className={cx("mt-2 text-sm/5 font-medium", !hero && "text-error")}
        >
          {problem}
        </p>
      )}
      {help && (
        <p
          id={`${id}-help`}
          className={cx("mt-2", hero ? "text-sm/5 text-white/80" : "text-xs/5 text-body")}
        >
          {help}
        </p>
      )}
    </Form>
  );
}

function TrackButton({ hero }: { hero: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      aria-disabled={pending}
      className={cx(
        "h-10 shrink-0 rounded-control px-3.5 text-sm font-semibold text-white transition-colors xl:h-12 xl:min-w-22",
        hero ? "bg-ink hover:bg-ink/75" : "bg-brand hover:bg-brand-dark",
        pending && "cursor-progress opacity-70",
      )}
    >
      {pending ? "Looking…" : "Track"}
    </button>
  );
}
