import { requireStaff } from "@/server/auth";
import { sendAfterResponse } from "@/server/email";
import { readJson, readQuery, route } from "@/server/http";
import * as schemas from "@/server/shipments/schemas";
import { listEvents, recordEvent } from "@/server/shipments/service";
import { staffEvent, staffView } from "@/server/shipments/tree";

type Context = RouteContext<"/api/shipments/[id]/events">;

export const GET = route(async (request, { params }: Context) => {
  await requireStaff();
  const id = schemas.id.parse((await params).id);
  const { items, ...page } = await listEvents(id, readQuery(request, schemas.listEvents));
  return Response.json({
    items: items.map(staffEvent),
    ...page,
  });
});

export const POST = route(async (request, { params }: Context) => {
  const staff = await requireStaff();
  const id = schemas.id.parse((await params).id);
  const input = await readJson(request, schemas.recordEvent);
  const { shipment, emailIds } = await recordEvent(id, input, staff.email);
  sendAfterResponse(emailIds);
  return Response.json({ shipment: staffView(shipment) }, { status: 201 });
});
