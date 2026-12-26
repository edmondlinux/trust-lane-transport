import { requireStaffOrTracker } from "@/server/auth";
import { readJson, route } from "@/server/http";
import * as schemas from "@/server/shipments/schemas";
import { recordLocation } from "@/server/shipments/service";

export const POST = route(
  async (request, { params }: RouteContext<"/api/shipments/[id]/location">) => {
    const actor = await requireStaffOrTracker(request);
    const id = schemas.id.parse((await params).id);
    const input = await readJson(request, schemas.recordLocation);
    const { shipment } = await recordLocation(id, input, actor);
    return Response.json({ position: shipment.position }, { status: 201 });
  },
);
