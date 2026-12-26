"use client";

import { buttonLook } from "@/components/admin/button";

/** Shown instead of a page when the database can't be reached. */
export default function AdminError({ retry }: { error: Error; retry: () => void }) {
  return (
    <div className="shell pt-14 pb-25 md:pt-20 xl:pb-30">
      <h1 className="type-h2">Shipments can’t be loaded right now</h1>
      <p className="mt-4 mb-8 max-w-xl type-body text-body">
        This is a problem with our server, and nothing is lost. Try again in a few minutes.
      </p>
      <button type="button" onClick={() => retry()} className={buttonLook("main")}>
        Try again
      </button>
    </div>
  );
}
