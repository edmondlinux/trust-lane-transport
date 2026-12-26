"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import type { Tracking } from "@/lib/shipments";

/** Reloads the page's data when the shipment changes, for as long as the page is open. */
export function LiveUpdates({ number, updatedAt }: { number: string; updatedAt: string }) {
  const router = useRouter();
  const shown = useRef(updatedAt);

  useEffect(() => {
    shown.current = updatedAt;
  }, [updatedAt]);

  useEffect(() => {
    let stream: EventSource | undefined;

    function follow() {
      stream?.close();
      // A tab in the background doesn't need to ask. It catches up when it's opened again.
      if (document.hidden) return;
      stream = new EventSource(`/api/track/${encodeURIComponent(number)}/stream`);
      stream.addEventListener("tracking", (event) => {
        const latest = (JSON.parse(event.data) as Tracking).updatedAt;
        if (latest === shown.current) return;
        shown.current = latest;
        router.refresh();
      });
    }

    follow();
    document.addEventListener("visibilitychange", follow);
    return () => {
      document.removeEventListener("visibilitychange", follow);
      stream?.close();
    };
  }, [number, router]);

  return null;
}
