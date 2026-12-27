"use client";

import { useEffect } from "react";

/** Starts `public/sw.js`, which shows a page of our own when there is no internet. */
export function OfflineHelper() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    // The website works the same without it.
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}
