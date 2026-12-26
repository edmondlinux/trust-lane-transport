import { requireStaff } from "@/server/auth";
import { route } from "@/server/http";
import * as schemas from "@/server/shipments/schemas";
import { listEmails } from "@/server/shipments/service";
import { staffEmail } from "@/server/shipments/tree";

export const GET = route(
  async (_request, { params }: RouteContext<"/api/shipments/[id]/emails">) => {
    await requireStaff();
    const emails = await listEmails(schemas.id.parse((await params).id));
    return Response.json({ items: emails.map(staffEmail) });
  },
);
