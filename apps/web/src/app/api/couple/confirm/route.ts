import { after } from "next/server";
import { db } from "@little-us/db";
import { sendPush } from "@/server/push";
import { requireUser } from "@/server/auth";
import { addMoment, membershipOf, sessionView } from "@/server/couple";
import { errors, ok, route } from "@/server/http";
import { emit } from "@/server/realtime";

export const POST = route(async () => {
  const user = await requireUser();
  const m = await membershipOf(user.id);
  if (!m || m.couple.status !== "pending") throw errors.notFound("There's nothing to confirm");
  if (m.couple.awaitingUserId !== user.id) throw errors.forbidden("Waiting for your person to confirm");
  const now = new Date();
  const res = await db.couple.updateMany({ where: { id: m.couple.id, status: "pending" }, data: { status: "active", activatedAt: now, awaitingUserId: null } });
  if (res.count === 1) {
    await db.room.create({ data: { coupleId: m.couple.id } });
    await db.pet.create({ data: { coupleId: m.couple.id } });
    await db.inventoryItem.createMany({
      data: ["bed", "desk", "lamp", "plant", "rug", "photo_frame"].map((itemKey) => ({ coupleId: m.couple.id, itemKey, source: "starter" })),
    });
    const moment = await addMoment(m.couple.id, "joined", "Your little world was created");
    const ids = m.couple.members.map((x) => x.userId);
    void emit({ userIds: ids }, "couple:update", { coupleId: m.couple.id });
    const other = ids.find((id) => id !== user.id);
    if (other) after(() => sendPush(other, {
      en: { title: "Little Us", body: `${user.displayName} said yes. Your little world is ready` },
      ru: { title: "Little Us", body: `${user.displayName} говорит «да». Ваш маленький мир готов` },
      url: "/world",
    }));
    void emit({ coupleId: m.couple.id }, "moment:new", { id: moment.id, kind: "joined", text: moment.text, actorId: null, data: null, createdAt: moment.createdAt.toISOString() });
  }
  return ok(await sessionView(user));
});
