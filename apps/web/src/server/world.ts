import "server-only";
import { db, type Couple, type User } from "@little-us/db";
import type { InteractionType, MemberState, Mood, WorldView } from "@little-us/shared";
import { currentActivity } from "./activity";
import { coupleView, momentView, presenceView, userView } from "./views";

async function member(owner: User, viewerIsOwner: boolean): Promise<MemberState> {
  const [presence, activity, mood] = await Promise.all([
    db.presence.findUnique({ where: { userId: owner.id } }),
    currentActivity(owner, viewerIsOwner),
    db.moodEntry.findFirst({ where: { userId: owner.id }, orderBy: { createdAt: "desc" } }),
  ]);
  return {
    user: userView(owner),
    presence: presenceView(presence, owner, viewerIsOwner),
    activity,
    mood: (mood?.mood as Mood | null) ?? null,
    moodUpdatedAt: mood?.createdAt.toISOString() ?? null,
  };
}

function startOfTodayUtc() {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

export async function buildWorld(user: User, couple: Couple, partner: User): Promise<WorldView> {
  const today = startOfTodayUtc();
  const now = new Date();
  const [me, them, sessions, interactionsToday, events, recent] = await Promise.all([
    member(user, true),
    member(partner, false),
    db.togetherSession.findMany({ where: { coupleId: couple.id, OR: [{ endedAt: null }, { endedAt: { gt: today } }] } }),
    db.interaction.count({ where: { coupleId: couple.id, createdAt: { gte: today } } }),
    db.sharedEvent.findMany({ where: { coupleId: couple.id }, orderBy: { createdAt: "desc" }, take: 8 }),
    db.interaction.findMany({ where: { coupleId: couple.id, createdAt: { gt: new Date(now.getTime() - 120_000) } }, orderBy: { createdAt: "desc" }, take: 10 }),
  ]);
  const togetherMs = sessions.reduce((sum, s) => {
    const start = Math.max(s.startedAt.getTime(), today.getTime());
    const end = (s.endedAt ?? now).getTime();
    return sum + Math.max(0, end - start);
  }, 0);
  const since = couple.activatedAt ?? couple.createdAt;
  return {
    couple: coupleView(couple),
    me,
    partner: them,
    stats: {
      daysTogether: Math.max(1, Math.ceil((now.getTime() - since.getTime()) / 86_400_000)),
      togetherMinutesToday: Math.round(togetherMs / 60_000),
      interactionsToday,
    },
    moments: events.map(momentView),
    recentInteractions: recent.map((i) => ({ id: i.id, fromUserId: i.fromUserId, type: i.type as InteractionType, createdAt: i.createdAt.toISOString() })),
    serverTime: now.toISOString(),
  };
}
