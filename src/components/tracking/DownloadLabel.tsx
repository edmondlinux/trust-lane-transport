"use client";

import { useState } from "react";
import { MdOutlineFileDownload } from "react-icons/md";
import { buttonLook } from "@/components/admin/button";
import type { LabelContents } from "@/lib/label/contents";

/** The code that makes PDF files is big, so it only loads for somebody who needs a label. */
const load = () =>
  Promise.all([
    import("@/lib/label/pdf"),
    import("@/lib/label/draw-text"),
    loadFont(new URL("../../fonts/Inter-Regular.ttf", import.meta.url)),
    loadFont(new URL("../../fonts/Inter-Bold.ttf", import.meta.url)),
  ]);

async function loadFont(url: URL) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`The font answered ${response.status}.`);
  return response.arrayBuffer();
}

const messages = {
  busy: "Making the label…",
  done: "The label is in your downloads.",
  failed: "The label couldn’t be made. Check your internet connection and try again.",
};

/**
 * Makes the label right here, because this device has the letters of its user's languages.
 * Stands in a flex box that wraps, so that a problem gets a line of its own.
 */
export function DownloadLabel({ label }: { label: LabelContents }) {
  const [state, setState] = useState<keyof typeof messages>();

  async function download() {
    if (state === "busy") return;
    setState("busy");
    try {
      const [{ makeLabel }, { drawText }, regular, bold] = await load();
      const file = await makeLabel(label, { regular, bold, drawText });
      const anchor = document.createElement("a");
      anchor.href = URL.createObjectURL(file);
      anchor.download = `shipment-label-${label.trackingNumber}.pdf`;
      anchor.click();
      // Safari still reads the file after the click.
      setTimeout(() => URL.revokeObjectURL(anchor.href), 60_000);
      setState("done");
    } catch (error) {
      console.error(error);
      setState("failed");
    }
  }

  return (
    <>
      <button type="button" onClick={download} className={buttonLook("white", "min-w-[min(100%,14.5rem)]")}>
        <MdOutlineFileDownload aria-hidden className="size-5" />
        {state === "busy" ? messages.busy : "Download shipment label"}
      </button>
      <span role="status" className="sr-only">
        {state && messages[state]}
      </span>
      {state === "failed" && (
        <p aria-hidden className="order-last w-0 min-w-full">
          {messages.failed}
        </p>
      )}
    </>
  );
}
