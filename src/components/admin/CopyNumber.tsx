"use client";

import { MdCheck, MdContentCopy } from "react-icons/md";
import { useCopy } from "@/components/ui/useCopy";
import { type ButtonLook, buttonLook } from "./button";

/** A tracking number, with a button to copy it. */
export function CopyNumber({
  number,
  look,
  autoFocus,
}: {
  number: string;
  look: ButtonLook;
  autoFocus?: boolean;
}) {
  const { result, copy } = useCopy();
  const Icon = result === "copied" ? MdCheck : MdContentCopy;
  return (
    <>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <p className="text-xl/8 font-semibold whitespace-nowrap select-all">{number}</p>
        <button
          type="button"
          autoFocus={autoFocus}
          onClick={() => copy(number)}
          className={buttonLook(look, "min-w-36")}
        >
          <Icon aria-hidden className="size-5" />
          {result === "copied" ? "Copied" : "Copy number"}
        </button>
      </div>
      <p role="status" className="text-sm/6 text-body not-empty:mt-2">
        {result === "failed" && "Your browser blocked copying. Select the number and copy it yourself."}
        {result === "copied" && <span className="sr-only">Tracking number copied</span>}
      </p>
    </>
  );
}
