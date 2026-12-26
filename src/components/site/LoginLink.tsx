"use client";

import { useSyncExternalStore } from "react";
import { staffCookie } from "@/lib/session-cookie";

/** Looks again when somebody comes back to the tab, because they may have logged in or out since. */
function onReturn(look: () => void) {
  document.addEventListener("visibilitychange", look);
  return () => document.removeEventListener("visibilitychange", look);
}

/** The public pages are made in advance, the same for everybody, so only the browser can tell. */
export const useLoggedIn = () =>
  useSyncExternalStore(
    onReturn,
    () => document.cookie.includes(`${staffCookie}=1`),
    () => false,
  );

/**
 * Login, or Dashboard for staff who are logged in. A plain link, so that the admin area is always
 * loaded as a page of its own. After a `Link`, the browser would keep it as part of the public
 * page, and its back button could show the shipments again after somebody has logged out.
 */
export function LoginLink({ className, onClick }: { className: string; onClick?: () => void }) {
  const loggedIn = useLoggedIn();
  return (
    <a href={loggedIn ? "/admin" : "/login"} onClick={onClick} className={className}>
      {loggedIn ? "Dashboard" : "Login"}
    </a>
  );
}
