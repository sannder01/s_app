import "server-only";
import type { Activity, Couple, Presence, User } from "@little-us/db";
import { isOnline } from "./presence";
import type {
  ActivityKind, ActivityView, CharacterKind, CoupleView, MeView, MomentView, PresenceView, UserView,
} from "@little-us/shared";

export function userView(u: User): UserView {
  return {
    id: u.id, username: u.username, displayName: u.displayName,
    character: (u.character as CharacterKind | null) ?? null,
    characterColor: u.characterColor, accessory: u.accessory, bio: u.bio,
  };
}

export function meView(u: User): MeView {
  return {
    ...userView(u), email: u.email, createdAt: u.createdAt.toISOString(),
    settings: { hideOnlineStatus: u.hideOnlineStatus, hideLastSeen: u.hideLastSeen, shareAutoActivity: u.shareAutoActivity },
  };
}

export function coupleView(c: Couple): CoupleView {
  return {
    id: c.id, status: c.status, createdAt: c.createdAt.toISOString(),
    activatedAt: c.activatedAt?.toISOString() ?? null,
    awaitingConfirmationFrom: c.status === "pending" ? c.awaitingUserId : null,
  };
}

export function activityView(a: Activity): ActivityView {
  return {
    source: a.source, kind: a.kind as ActivityKind, label: a.label, app: a.app,
    startedAt: a.startedAt.toISOString(), expiresAt: a.expiresAt?.toISOString() ?? null,
  };
}

/** Presence as seen by `viewerIsOwner` (self sees everything) — partner's privacy applied otherwise. */
export function presenceView(p: Presence | null, owner: User, viewerIsOwner: boolean): PresenceView {
  const hideOnline = !viewerIsOwner && owner.hideOnlineStatus;
  const hideSeen = !viewerIsOwner && (owner.hideLastSeen || owner.hideOnlineStatus);
  const online = isOnline(p);
  return {
    online: hideOnline ? false : online,
    device: hideOnline ? null : (online ? p?.device : null) ?? null,
    lastSeenAt: hideSeen ? null : p?.lastSeenAt?.toISOString() ?? null,
  };
}

export function momentView(e: { id: string; kind: string; text: string; actorId: string | null; data: unknown; createdAt: Date }): MomentView {
  const data = e.data && typeof e.data === "object" && !Array.isArray(e.data) ? (e.data as Record<string, string>) : null;
  return { id: e.id, kind: e.kind as MomentView["kind"], text: e.text, actorId: e.actorId, data, createdAt: e.createdAt.toISOString() };
}
