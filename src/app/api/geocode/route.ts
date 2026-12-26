import { requireStaff } from "@/server/auth";
import { readQuery, route } from "@/server/http";
import { geocode } from "@/server/mapbox";
import { geocodeQuery } from "@/server/shipments/schemas";

export const GET = route(async (request) => {
  await requireStaff();
  const { q } = readQuery(request, geocodeQuery);
  return Response.json({ items: await geocode(q) });
});
