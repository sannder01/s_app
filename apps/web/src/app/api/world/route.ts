import { requireActiveCouple } from "@/server/couple";
import { ok, route } from "@/server/http";
import { buildWorld } from "@/server/world";

export const GET = route(async () => {
  const { user, couple, partner } = await requireActiveCouple();
  return ok(await buildWorld(user, couple, partner));
});
