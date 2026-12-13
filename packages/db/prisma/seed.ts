/** Dev seed: two demo users in an active couple. Password for both: littleus123 */
import "dotenv/config";
import bcrypt from "bcryptjs";
import { db } from "../src/index";

async function main() {
  const passwordHash = await bcrypt.hash("littleus123", 12);
  const emails = ["mira@littleus.dev", "theo@littleus.dev"];
  const old = await db.user.findMany({ where: { email: { in: emails } }, include: { memberships: true } });
  const coupleIds = old.flatMap((u) => u.memberships.map((m) => m.coupleId));
  await db.couple.deleteMany({ where: { id: { in: coupleIds } } });
  await db.user.deleteMany({ where: { email: { in: emails } } });

  const mira = await db.user.create({ data: { email: emails[0], username: "mira", displayName: "Mira", character: "bunny", accessory: "flower", bio: "Collector of tiny moments", passwordHash } });
  const theo = await db.user.create({ data: { email: emails[1], username: "theo", displayName: "Theo", character: "capybara", passwordHash } });
  const activatedAt = new Date(Date.now() - 41 * 86_400_000);
  const couple = await db.couple.create({
    data: { status: "active", invitedById: mira.id, activatedAt, members: { create: [{ userId: mira.id, joinedAt: activatedAt }, { userId: theo.id, joinedAt: activatedAt }] } },
  });
  await db.room.create({ data: { coupleId: couple.id } });
  await db.pet.create({ data: { coupleId: couple.id, name: "Mochi" } });

  const now = Date.now();
  await db.activity.create({ data: { userId: mira.id, source: "manual", kind: "studying", label: "Studying", startedAt: new Date(now - 50 * 60_000), expiresAt: new Date(now + 3 * 3600_000) } });
  await db.activity.create({ data: { userId: theo.id, source: "auto", kind: "gaming", label: "Playing Deadlock", app: "Deadlock", startedAt: new Date(now - 95 * 60_000) } });
  await db.moodEntry.create({ data: { userId: mira.id, mood: "relaxed" } });
  await db.moodEntry.create({ data: { userId: theo.id, mood: "excited" } });
  await db.presence.createMany({ data: [
    { userId: mira.id, online: false, lastSeenAt: new Date(now - 4 * 60_000) },
    { userId: theo.id, online: false, lastSeenAt: new Date(now - 12 * 60_000) },
  ] });
  await db.interaction.create({ data: { coupleId: couple.id, fromUserId: theo.id, toUserId: mira.id, type: "hug", createdAt: new Date(now - 30 * 60_000) } });
  const moments: [string, string, number][] = [
    ["joined", "Your little world was created", 41 * 86_400_000],
    ["both_online", "You were both here at the same time", 3 * 3600_000],
    ["mood", "Theo is feeling excited", 90 * 60_000],
    ["interaction", "Theo sent a hug", 30 * 60_000],
    ["mood", "Mira is feeling relaxed", 10 * 60_000],
  ];
  for (const [kind, text, ago] of moments) await db.sharedEvent.create({ data: { coupleId: couple.id, kind, text, createdAt: new Date(now - ago) } });
  await db.togetherSession.create({ data: { coupleId: couple.id, startedAt: new Date(now - 3 * 3600_000), endedAt: new Date(now - 2 * 3600_000 + 12 * 60_000) } });
  console.log("Seeded: mira@littleus.dev / theo@littleus.dev (password littleus123)");
}

main().finally(() => db.$disconnect());
