/** On its own, so that `src/proxy.ts` can read it without loading the database. */
export const sessionCookie = "trustlane_session";
export const sessionMs = 7 * 24 * 60 * 60 * 1000;

/**
 * "1" tells the menu of the website that somebody is logged in, because the browser hides
 * `sessionCookie` from scripts. "0" means that the admin area has refused the session.
 * It opens nothing: only the session counts for that.
 */
export const staffCookie = "trustlane_staff";
