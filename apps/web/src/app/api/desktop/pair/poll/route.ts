import { z } from "zod";
import { db } from "@little-us/db";
import { body, clientIp, errors, ok, route } from "@/server/http";
import { randomToken, sha256 } from "@/server/crypto";
import { rateLimit } from "@/server/rate-limit";

const schema = z.object({ code: z.string().trim().toUpperCase(), pollSecret: z.string().min(10).max(200) });

/** The app polls until the person approved; then it gets its device token exactly once. */
export const POST = route(async (req: Request) => {
  rateLimit(`pair-poll:${clientIp(req)}`, 40);
  const { code, pollSecret } = await body(req, schema);
  const p = await db.devicePairing.findUnique({ where: { code } });
  if (!p || p.pollSecretHash !== sha256(pollSecret)) throw errors.notFound();
  if (p.expiresAt < new Date()) { await db.devicePairing.delete({ where: { id: p.id } }); throw errors.notFound("This code has expired. Start again from the app"); }
  if (!p.approvedUserId) return ok({ status: "pending" as const });

  const token = randomToken(32);
  const [, device] = await db.$transaction([
    db.devicePairing.delete({ where: { id: p.id } }),
    db.device.create({ data: { userId: p.approvedUserId, kind: "desktop", name: p.name, platform: p.platform, tokenHash: sha256(token), lastSeenAt: new Date() }, include: { user: true } }),
  ]);
  return ok({ status: "approved" as const, token, deviceId: device.id, displayName: device.user.displayName });
});
