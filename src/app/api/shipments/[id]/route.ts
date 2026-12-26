import { requireStaff } from "@/server/auth";
import { sendAfterResponse } from "@/server/email";
import { readJson, route } from "@/server/http";
import * as schemas from "@/server/shipments/schemas";
import {
  deleteShipment,
  getShipment,
  treeEvents,
  updateShipment,
} from "@/server/shipments/service";
import { staffView, transitTree } from "@/server/shipments/tree";

type Context = RouteContext<"/api/shipments/[id]">;
const readId = async ({ params }: Context) => schemas.id.parse((await params).id);

export const GET = route(async (_request, context: Context) => {
  await requireStaff();
  const shipment = await getShipment(await readId(context));
  const events = await treeEvents(shipment._id, false);
  return Response.json({
    shipment: staffView(shipment),
    transitTree: transitTree(shipment, events),
  });
});

export const PATCH = route(async (request, context: Context) => {
  const staff = await requireStaff();
  const id = await readId(context);
  const input = await readJson(request, schemas.updateShipment);
  const { shipment, emailIds, warnings } = await updateShipment(id, input, staff.email);
  sendAfterResponse(emailIds);
  return Response.json({ shipment: staffView(shipment), warnings });
});

export const DELETE = route(async (_request, context: Context) => {
  const staff = await requireStaff();
  await deleteShipment(await readId(context), staff.email);
  return new Response(null, { status: 204 });
});
