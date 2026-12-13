import { z } from "zod";
import { requireUser } from "@/server/auth";
import { membershipOf } from "@/server/couple";
import { body, noContent, route } from "@/server/http";
import { heartbeat } from "@/server/presence";
import { rateLimit } from "@/server/rate-limit";

const schema = z.object({ device: z.enum(["web", "mobile", "desktop"]).default("web") });

/** Presence heartbeat — sent every ~25 s by open tabs. */
export const POST = route(async (req: Request) => {
  const user = await requireUser();
  rateLimit(`presence:${user.id}`, 12);
  const { device } = await body(req, schema);
  const m = await membershipOf(user.id);
  const partnerId = m?.couple.status === "active" ? m.partner?.id : undefined;
  await heartbeat(user.id, device, m && partnerId ? { id: m.couple.id, partnerId } : null);
  return noContent();
});
