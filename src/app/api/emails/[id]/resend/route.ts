import { requireStaff } from "@/server/auth";
import { deliver } from "@/server/email";
import { ApiError, notFound, route } from "@/server/http";
import { Emails } from "@/server/models";
import * as schemas from "@/server/shipments/schemas";

/** Waits for Gmail, so the answer says whether it worked. */
export const POST = route(
  async (_request, { params }: RouteContext<"/api/emails/[id]/resend">) => {
    await requireStaff();
    const id = schemas.id.parse((await params).id);
    if (!(await Emails.exists({ _id: id }))) throw notFound("The email");
    const email = await deliver(id);
    if (!email) throw new ApiError(409, "already_sending", "This email is being sent right now.");
    return Response.json({
      email: { id, to: email.to, status: email.status, error: email.error ?? null },
    });
  },
);
