import { route } from "@/server/http";
import { shipmentMap } from "@/server/shipments/map";
import { findByTrackingNumber } from "@/server/shipments/service";
import { withPublicRoute } from "@/server/shipments/tree";

export const GET = route(async (_request, { params }: RouteContext<"/api/track/[number]/map">) => {
  const shipment = await findByTrackingNumber((await params).number);
  return Response.json(await shipmentMap(withPublicRoute(shipment)));
});
