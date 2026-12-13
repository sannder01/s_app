import { z } from "zod";
import { db } from "@little-us/db";
import { requireUser } from "@/server/auth";
import { body, noContent, route } from "@/server/http";
import { wantsRussian } from "@/server/i18n";
import { rateLimit } from "@/server/rate-limit";

const sub = z.object({
  endpoint: z.string().url().max(1000),
  keys: z.object({ p256dh: z.string().min(10).max(200), auth: z.string().min(8).max(100) }),
});

/** Save this browser's push subscription (or move it to the signed-in user). */
export const POST = route(async (req: Request) => {
  const user = await requireUser();
  rateLimit(`push:${user.id}`, 20);
  const s = await body(req, sub);
  const locale = wantsRussian(req) ? "ru" : "en";
  await db.pushSubscription.upsert({
    where: { endpoint: s.endpoint },
    create: { userId: user.id, endpoint: s.endpoint, p256dh: s.keys.p256dh, auth: s.keys.auth, locale },
    update: { userId: user.id, p256dh: s.keys.p256dh, auth: s.keys.auth, locale },
  });
  return noContent();
});

/** Stop notifications on this browser. */
export const DELETE = route(async (req: Request) => {
  const user = await requireUser();
  const { endpoint } = await body(req, z.object({ endpoint: z.string().max(1000) }));
  await db.pushSubscription.deleteMany({ where: { endpoint, userId: user.id } });
  return noContent();
});
