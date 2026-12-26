"use client";

import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { api } from "@/lib/admin/api";
import { buttonLook } from "./button";
import { ActionForm, FormFailure, SaveButton } from "./form";

/** Asks first, because staff can't bring a shipment back themselves. */
export function DeleteShipment({ id, number }: { id: string; number: string }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);

  // Next.js keeps the page in the background after leaving it.
  useLayoutEffect(() => {
    const element = dialog.current;
    return () => element?.close();
  }, []);

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        className="text-sm/6 font-medium text-error underline underline-offset-4 hover:decoration-2"
      >
        Delete shipment
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="delete-title"
        aria-describedby="delete-text"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
        className="m-auto w-[min(100%-3rem,30rem)] bg-white text-ink backdrop:bg-ink/70"
      >
        <ActionForm
          onSave={async () => {
            await api("DELETE", `/shipments/${id}`);
            router.replace("/admin?notice=deleted");
          }}
          className="p-6 md:p-8"
        >
          <h2 id="delete-title" className="type-title">
            Delete this shipment?
          </h2>
          <p id="delete-text" className="mt-2 text-body">
            {number} disappears from your shipments, and customers can’t track it any more.
          </p>
          <FormFailure className="mt-4" />
          <div className="mt-6 flex flex-wrap gap-3">
            <SaveButton look="danger" busyLabel="Deleting…">
              Delete shipment
            </SaveButton>
            <button
              type="button"
              autoFocus
              onClick={() => dialog.current?.close()}
              className={buttonLook("quiet")}
            >
              Keep it
            </button>
          </div>
        </ActionForm>
      </dialog>
    </>
  );
}
