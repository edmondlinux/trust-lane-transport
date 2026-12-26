import { notFound, route } from "@/server/http";
import { getTracking } from "@/server/tracking";

export const GET = route(async (_request, { params }: RouteContext<"/api/track/[number]">) => {
  const tracking = await getTracking((await params).number);
  if (!tracking) throw notFound("The tracking number");
  return Response.json(tracking);
});
