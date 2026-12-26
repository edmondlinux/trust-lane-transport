"use client";

import { useEffect, useState } from "react";
import { MdCheck, MdLink } from "react-icons/md";

/** Copies the address of a tracking page, so people can share it. */
export function CopyLinkButton({ path }: { path: string }) {
  const [result, setResult] = useState<"copied" | "failed">();

  useEffect(() => {
    if (result !== "copied") return;
    const timer = setTimeout(() => setResult(undefined), 3000);
    return () => clearTimeout(timer);
  }, [result]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(new URL(path, location.href).href);
      setResult("copied");
    } catch {
      setResult("failed");
    }
  }

  const Icon = result === "copied" ? MdCheck : MdLink;
  return (
    <>
      <button
        type="button"
        onClick={copy}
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
