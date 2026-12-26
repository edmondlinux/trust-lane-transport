"use client";

import { useState, useTransition } from "react";
import { api } from "@/lib/admin/api";

export function LogoutButton() {
  const [busy, startLeaving] = useTransition();
  const [failed, setFailed] = useState(false);

  return (
    <button
      type="button"
      aria-disabled={busy}
      onClick={() => {
        if (busy) return;
        startLeaving(async () => {
          try {
            await api("POST", "/auth/logout");
            // A full page load, so no shipment stays in the browser's memory.
            // eslint-disable-next-line @next/next/no-location-assign-relative-destination
            location.assign("/login");
            await new Promise(() => {});
          } catch {
            setFailed(true);
          }
        });
      }}
      className="rounded-control bg-white px-4 py-2.5 text-ink transition-colors hover:bg-control aria-disabled:cursor-progress aria-disabled:opacity-70"
    >
      {busy ? "Logging out…" : failed ? "Couldn’t log out. Try again" : "Log out"}
    </button>
  );
}
