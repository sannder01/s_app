import "server-only";
import { db, type Couple, type User } from "@little-us/db";
import type { SessionView } from "@little-us/shared";
import { requireUser } from "./auth";
import { errors } from "./http";
import { coupleView, meView, userView } from "./views";

/** The user's current (pending or active) couple membership with the partner, if any. */
export async function membershipOf(userId: string) {
  const m = await db.coupleMember.findFirst({
    where: { userId, leftAt: null, couple: { deletedAt: null } },
    include: { couple: { include: { members: { where: { leftAt: null }, include: { user: true } } } } },
  });
  if (!m) return null;
  const partner = m.couple.members.find((x) => x.userId !== userId)?.user ?? null;
  return { couple: m.couple, partner };
}

export async function sessionView(user: User | null): Promise<SessionView> {
  if (!user) return { user: null, couple: null, partner: null };
  const m = await membershipOf(user.id);
  return { user: meView(user), couple: m ? coupleView(m.couple) : null, partner: m?.partner ? userView(m.partner) : null };
}

/** Authorization gate for every couple-scoped endpoint. */
export async function requireActiveCouple(): Promise<{ user: User; couple: Couple; partner: User }> {
  const user = await requireUser();
  const m = await membershipOf(user.id);
  if (!m || m.couple.status !== "active" || !m.partner) throw errors.noCouple();
  return { user, couple: m.couple, partner: m.partner };
}

export async function addMoment(coupleId: string, kind: string, text: string, actorId?: string, data?: Record<string, string>) {
  return db.sharedEvent.create({ data: { coupleId, kind, text, actorId, data } });
}
