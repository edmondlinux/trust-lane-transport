"use client";

import { MdCheck, MdLink } from "react-icons/md";
import { useCopy } from "@/components/ui/useCopy";

/** Copies the address of a tracking page, so people can share it. */
export function CopyLinkButton({ path }: { path: string }) {
  const { result, copy } = useCopy();
  const Icon = result === "copied" ? MdCheck : MdLink;
  return (
    <>
      <button
        type="button"
        onClick={() => copy(new URL(path, location.href).href)}
        className="flex h-12 w-full items-center justify-center gap-2.5 rounded-control bg-brand px-5 text-sm font-semibold text-white transition-colors hover:bg-brand-dark"
      >
        <Icon aria-hidden className="size-5" />
        {result === "copied" ? "Link copied" : "Copy tracking link"}
      </button>
      <p role="status" className="text-sm/6 text-body not-empty:mt-2">
        {result === "failed" && "Your browser blocked copying. Copy the address at the top instead."}
        {result === "copied" && <span className="sr-only">Link copied</span>}
      </p>
    </>
  );
}
