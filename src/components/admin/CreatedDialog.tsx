"use client";

import { useLayoutEffect, useRef } from "react";
import { MdCheckCircle } from "react-icons/md";
import { buttonLook } from "./button";
import { CopyNumber } from "./CopyNumber";
import { forgetNotice } from "./ForgetNotice";

/** Opens by itself after a shipment was created, with its number to copy. */
export function CreatedDialog({ number }: { number: string }) {
  const dialog = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const element = dialog.current;
    element?.showModal();
    // Next.js keeps the page in the background after leaving it.
    return () => element?.close();
  }, []);

  // Only now, because the page can refresh itself while this is still open.
  function done() {
    dialog.current?.close();
    forgetNotice();
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="created-title"
      aria-describedby="created-text"
      onCancel={forgetNotice}
      onClick={(event) => {
        if (event.target === event.currentTarget) done();
      }}
      className="m-auto w-[min(100%-3rem,31rem)] bg-white text-ink backdrop:bg-ink/70"
    >
      <div className="p-6 md:p-8">
        <MdCheckCircle aria-hidden className="size-10 text-brand" />
        <h2 id="created-title" className="mt-4 type-title">
          Shipment created
        </h2>
        <p id="created-text" className="mt-2 text-body">
          Your customers can track it with this number.
        </p>
        <div className="mt-6 border-y border-line py-5">
          <CopyNumber number={number} look="main" autoFocus />
        </div>
        <button type="button" onClick={done} className={buttonLook("quiet", "mt-6")}>
          Done
        </button>
      </div>
    </dialog>
  );
}
