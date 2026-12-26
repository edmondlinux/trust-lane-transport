import { requireStaff } from "@/server/auth";
import { route } from "@/server/http";
import { shipmentMap } from "@/server/shipments/map";
import * as schemas from "@/server/shipments/schemas";
import { getShipment } from "@/server/shipments/service";

export const GET = route(async (_request, { params }: RouteContext<"/api/shipments/[id]/map">) => {
  await requireStaff();
  const id = schemas.id.parse((await params).id);
  return Response.json(await shipmentMap(await getShipment(id)));
});
