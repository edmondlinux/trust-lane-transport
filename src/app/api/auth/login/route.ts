import { login } from "@/server/auth";
import { readJson, route } from "@/server/http";
import { loginBody } from "@/server/shipments/schemas";

export const POST = route(async (request) => {
  const { email, password } = await readJson(request, loginBody);
  return Response.json({ user: await login(email, password) });
});
