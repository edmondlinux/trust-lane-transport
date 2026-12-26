"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

/** The browser's back button shows a page as it was. This gets what has changed since. */
export function RefreshOnReturn() {
  const router = useRouter();
  const seen = useRef(false);

  useEffect(() => {
    if (seen.current) router.refresh();
    seen.current = true;
  }, [router]);

  return null;
}
