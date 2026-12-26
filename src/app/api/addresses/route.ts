import { requireStaff } from "@/server/auth";
import { readQuery, route } from "@/server/http";
import { searchAddresses } from "@/server/photon";
import { addressQuery } from "@/server/shipments/schemas";

/** Street addresses for the forms, from Photon. It gets the text, but not who typed it. */
export const GET = route(async (request) => {
  await requireStaff();
  const { q, near } = readQuery(request, addressQuery);
  return Response.json({ items: await searchAddresses(q, near) });
});
