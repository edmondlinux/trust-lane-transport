import { requireStaff } from "@/server/auth";
import { route } from "@/server/http";

export const GET = route(async () => Response.json({ user: await requireStaff() }));
