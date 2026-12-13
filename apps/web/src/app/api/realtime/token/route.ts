import { requireUser } from "@/server/auth";
import { membershipOf } from "@/server/couple";
import { env } from "@/server/env";
import { ok, route } from "@/server/http";
import { realtimeToken } from "@/server/realtime";

export const GET = route(async () => {
  const user = await requireUser();
  const m = await membershipOf(user.id);
  const cid = m?.couple.status === "active" ? m.couple.id : null;
  return ok({ token: await realtimeToken(user.id, cid), url: env.realtimePublicUrl() });
});
