import { NextResponse, type NextRequest } from "next/server";
import { sessionCookie, sessionMs, staffCookie } from "@/lib/session-cookie";

/**
 * Sends people to the right page before anything loads. This only looks whether
 * there is a cookie. The API and `src/lib/admin/data.ts` check that it is still valid.
 */
export function proxy({ nextUrl, url, cookies }: NextRequest) {
  const { pathname, search, searchParams } = nextUrl;
  const atLogin = pathname === "/login";
  const hasCookie = cookies.has(sessionCookie);
  // With `next`, the admin area has just refused the cookie, so the form has to show.
  const loggedIn = hasCookie && !(atLogin && searchParams.has("next"));

  let response = NextResponse.next();
  if (atLogin && loggedIn) response = NextResponse.redirect(new URL("/admin", url));
  if (pathname.startsWith("/admin") && !loggedIn) {
    const login = new URL("/login", url);
    login.searchParams.set("next", pathname + search);
    response = NextResponse.redirect(login);
  }

  // The menu of the website goes by this one. Visitors never get it.
  const sign = loggedIn ? "1" : hasCookie ? "0" : undefined;
  if (sign === cookies.get(staffCookie)?.value) return response;
  if (sign) {
    response.cookies.set(staffCookie, sign, {
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: sessionMs / 1000,
    });
  } else {
    response.cookies.delete(staffCookie);
  }
  // Public pages may be kept for everybody, but not together with somebody's cookie.
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

/** Next.js reads this without running it, so the cookies can't come from `session-cookie.ts`. */
export const config = {
  matcher: [
    "/admin/:path*",
    "/login",
    // Any other page, as long as the menu doesn't know about a login.
    {
      source: "/((?!api/|_next/|.*\\.).*)",
      has: [{ type: "cookie", key: "trustlane_session" }],
      missing: [{ type: "cookie", key: "trustlane_staff" }],
    },
  ],
};
