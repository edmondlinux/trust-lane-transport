"use client";

import { useLayoutEffect } from "react";

/**
 * The support chat stays when somebody comes here from a public page, because links don't
 * load a new page. A script from another website has no business where staff work, and only
 * a full page load takes it away.
 */
export function LeaveChat() {
  useLayoutEffect(() => {
    if ("smartsupp" in window) location.reload();
  }, []);
  return null;
}
