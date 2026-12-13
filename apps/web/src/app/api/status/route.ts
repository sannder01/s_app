import { db } from "@little-us/db";
import { currentActivity, endManual } from "@/server/activity";
import { requireActiveCouple } from "@/server/couple";
import { body, noContent, ok, route } from "@/server/http";
import { rateLimit } from "@/server/rate-limit";
import { emit } from "@/server/realtime";
import { statusSchema } from "@/server/schemas";
import { activityView } from "@/server/views";
import { ACTIVITY_LABELS } from "@/server/labels";

export const PUT = route(async (req: Request) => {
  const { user, couple } = await requireActiveCouple();
  rateLimit(`status:${user.id}`, 30);
  const input = await body(req, statusSchema);
  await endManual(user.id);
  const now = new Date();
  const a = await db.activity.create({
    data: {
      userId: user.id, source: "manual", kind: input.kind,
      label: input.kind === "custom" ? input.label! : ACTIVITY_LABELS[input.kind],
      startedAt: now,
      expiresAt: input.durationMinutes ? new Date(now.getTime() + input.durationMinutes * 60_000) : null,
    },
  });
  const view = activityView(a);
  void emit({ coupleId: couple.id }, "status:update", { userId: user.id, activity: view });
  return ok(view);
});

export const DELETE = route(async () => {
  const { user, couple, partner } = await requireActiveCouple();
  void partner;
  await endManual(user.id);
  // partner now sees the auto activity (if any and shared)
  void emit({ coupleId: couple.id }, "status:update", { userId: user.id, activity: await currentActivity(user, false) });
  return noContent();
});
