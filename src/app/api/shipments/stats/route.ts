import { requireStaff } from "@/server/auth";
import { route } from "@/server/http";
import { shipmentStats } from "@/server/shipments/service";

export const GET = route(async () => {
  await requireStaff();
  return Response.json(await shipmentStats());
});
