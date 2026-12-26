import { requireStaff } from "@/server/auth";
import { searchCities } from "@/server/cities";
import { readQuery, route } from "@/server/http";
import { geocodeQuery } from "@/server/shipments/schemas";

/** Cities for the forms, from the built-in list. Needs no Mapbox key. */
export const GET = route(async (request) => {
  await requireStaff();
  const { q } = readQuery(request, geocodeQuery);
  return Response.json({ items: await searchCities(q) });
});
