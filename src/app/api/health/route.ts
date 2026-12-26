import { route } from "@/server/http";

/** `route` connects first, so reaching this line means the database answers. */
export const GET = route(async () => Response.json({ ok: true }));
