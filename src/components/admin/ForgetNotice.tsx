"use client";

import { useEffect } from "react";

/** Takes the notice out of the address, so it doesn't come back after a reload. */
export function forgetNotice() {
  const url = new URL(location.href);
  if (!url.searchParams.has("notice")) return;
  url.searchParams.delete("notice");
  history.replaceState(null, "", url);
}

export function ForgetNotice() {
  useEffect(forgetNotice, []);
  return null;
}
