import { requireStaff } from "@/server/auth";
import { sendAfterResponse } from "@/server/email";
import { readJson, readQuery, route } from "@/server/http";
import * as schemas from "@/server/shipments/schemas";
import { createShipment, listShipments } from "@/server/shipments/service";
import { staffView } from "@/server/shipments/tree";

export const GET = route(async (request) => {
  await requireStaff();
  const { items, ...page } = await listShipments(readQuery(request, schemas.listShipments));
  return Response.json({ items: items.map(staffView), ...page });
});

export const POST = route(async (request) => {
  const staff = await requireStaff();
  const input = await readJson(request, schemas.createShipment);
  const { shipment, emailIds, warnings } = await createShipment(input, staff.email);
  sendAfterResponse(emailIds);
  return Response.json({ shipment: staffView(shipment), warnings }, { status: 201 });
});
