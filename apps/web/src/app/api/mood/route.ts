import { db } from "@little-us/db";
import { addMoment, requireActiveCouple } from "@/server/couple";
import { body, ok, route } from "@/server/http";
import { MOOD_LABELS } from "@/server/labels";
import { rateLimit } from "@/server/rate-limit";
import { emit } from "@/server/realtime";
import { moodSchema } from "@/server/schemas";
import { momentView } from "@/server/views";

export const PUT = route(async (req: Request) => {
  const { user, couple } = await requireActiveCouple();
  rateLimit(`mood:${user.id}`, 20);
  const { mood } = await body(req, moodSchema);
  const entry = await db.moodEntry.create({ data: { userId: user.id, mood } });
  const at = entry.createdAt.toISOString();
  void emit({ coupleId: couple.id }, "mood:update", { userId: user.id, mood, at });
  if (mood) {
    // one mood moment per person per 30 min, so tapping around doesn't flood the feed
    const recent = await db.sharedEvent.findFirst({ where: { coupleId: couple.id, kind: "mood", actorId: user.id, createdAt: { gt: new Date(Date.now() - 30 * 60_000) } } });
    const text = `${user.displayName} is feeling ${MOOD_LABELS[mood]}`;
    const ev = recent
      ? await db.sharedEvent.update({ where: { id: recent.id }, data: { text, data: { mood }, createdAt: new Date() } })
      : await addMoment(couple.id, "mood", text, user.id, { mood });
    void emit({ coupleId: couple.id }, "moment:new", momentView(ev));
  }
  return ok({ mood, at });
});
