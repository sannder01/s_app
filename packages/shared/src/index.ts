// Little Us — shared contract between web frontend, API and realtime server.
// Changing anything here is a contract change: update docs/CONTRACT.md too.

export const CHARACTERS = ["capybara", "bunny", "bear", "cat", "fox", "seal", "penguin", "dog"] as const;
export type CharacterKind = (typeof CHARACTERS)[number];

export const MOODS = ["happy", "tired", "sad", "excited", "relaxed", "stressed", "romantic", "missing_you"] as const;
export type Mood = (typeof MOODS)[number];

export const ACTIVITY_KINDS = [
  "studying", "working", "gaming", "watching", "music", "sleeping", "walking",
  "eating", "relaxing", "busy", "missing_you", "coding", "browsing", "away", "custom",
] as const;
export type ActivityKind = (typeof ACTIVITY_KINDS)[number];

export const INTERACTION_TYPES = ["hug", "kiss", "heart", "wave"] as const;
export type InteractionType = (typeof INTERACTION_TYPES)[number];

export type DeviceKind = "web" | "mobile" | "desktop";

export interface ActivityView {
  source: "manual" | "auto";
  kind: ActivityKind;
  label: string;           // "Playing Deadlock", "Studying", custom text
  app?: string | null;     // detected app name for auto (e.g. "Deadlock")
  startedAt: string;       // ISO
  expiresAt?: string | null;
}

export interface PresenceView {
  online: boolean;
  device: DeviceKind | null;
  lastSeenAt: string | null; // null when hidden by privacy settings
}

export interface UserView {
  id: string;
  username: string;
  displayName: string;
  character: CharacterKind | null;   // null until onboarding is done
  characterColor: string | null;     // hex tint
  accessory: string | null;          // "scarf" | "bow" | "glasses" | "flower" | null
  bio: string | null;
}

export interface MeView extends UserView {
  email: string;
  createdAt: string;
  settings: PrivacySettings;
}

export interface PrivacySettings {
  hideOnlineStatus: boolean;
  hideLastSeen: boolean;
  shareAutoActivity: boolean;
}

export interface MemberState {
  user: UserView;
  presence: PresenceView;
  activity: ActivityView | null;
  mood: Mood | null;
  moodUpdatedAt: string | null;
}

export type CoupleStatus = "pending" | "active";

export interface CoupleView {
  id: string;
  status: CoupleStatus;
  createdAt: string;
  activatedAt: string | null;
  // pending only: who still has to confirm
  awaitingConfirmationFrom: string | null; // userId
}

export interface MomentView {
  id: string;
  kind: "both_online" | "together_time" | "interaction" | "mood" | "joined" | "status";
  text: string;           // English fallback sentence, e.g. "You were both online today"
  actorId: string | null; // who did it (interaction, mood)
  data: Record<string, string> | null; // { type } for interaction, { mood } for mood: lets clients phrase it in their language
  createdAt: string;
}

export interface WorldView {
  couple: CoupleView;
  me: MemberState;
  partner: MemberState;
  stats: {
    daysTogether: number;          // since couple.activatedAt
    togetherMinutesToday: number;  // both online at the same time
    interactionsToday: number;
  };
  moments: MomentView[];           // newest first, max 8
  recentInteractions: InteractionView[]; // last 2 minutes, newest first (lets polling clients animate them)
  serverTime: string;
}

export interface SessionView {
  user: MeView | null;
  couple: CoupleView | null;
  partner: UserView | null;
}

export interface InvitationView {
  code: string;
  url: string;
  expiresAt: string;
}

export interface InvitationPreview {
  code: string;
  inviter: Pick<UserView, "displayName" | "character" | "characterColor">;
  expiresAt: string;
  status: "valid" | "expired" | "used";
}

export interface InteractionView {
  id: string;
  fromUserId: string;
  type: InteractionType;
  createdAt: string;
}

export interface ApiError { error: { code: string; message: string; fields?: Record<string, string> } }

// ---- Socket.IO events ----
export interface ServerToClientEvents {
  "presence:update": (p: { userId: string; presence: PresenceView }) => void;
  "status:update": (p: { userId: string; activity: ActivityView | null }) => void;
  "mood:update": (p: { userId: string; mood: Mood | null; at: string }) => void;
  "interaction:new": (p: InteractionView) => void;
  "couple:update": (p: { coupleId: string }) => void;
  "moment:new": (p: MomentView) => void;
}
export interface ClientToServerEvents {
  "presence:ping": (p: { device: DeviceKind }) => void;
}

// ---------- Our Room ----------
export type RoomItemPlace = "floor" | "rug" | "wall";
/** Catalog of everything that can go in the room. Everything is free. `w` = width in % of the room. */
export const ROOM_CATALOG = {
  bed: { place: "floor", w: 30 }, sofa: { place: "floor", w: 25 }, armchair: { place: "floor", w: 14 }, desk: { place: "floor", w: 22 },
  floor_lamp: { place: "floor", w: 8 }, monstera: { place: "floor", w: 13 }, cactus: { place: "floor", w: 6 }, bookshelf: { place: "floor", w: 14 },
  rug: { place: "rug", w: 34 }, beanbag: { place: "floor", w: 12 }, coffee_table: { place: "floor", w: 12 }, tv: { place: "floor", w: 14 },
  window: { place: "wall", w: 18 }, heart_frame: { place: "wall", w: 9 }, poster: { place: "wall", w: 10 }, wall_shelf: { place: "wall", w: 16 },
  string_lights: { place: "wall", w: 30 }, clock: { place: "wall", w: 7 }, mirror: { place: "wall", w: 9 }, hanging_plant: { place: "wall", w: 9 },
  corkboard: { place: "wall", w: 14 }, landscape: { place: "wall", w: 13 }, neon_heart: { place: "wall", w: 10 }, calendar: { place: "wall", w: 7 },
} as const satisfies Record<string, { place: RoomItemPlace; w: number }>;
export type RoomItemKey = keyof typeof ROOM_CATALOG;
export const ROOM_ITEM_KEYS = Object.keys(ROOM_CATALOG) as RoomItemKey[];
export const WALLPAPERS = ["cream", "blush", "sage", "lavender", "night", "stripes"] as const;
export const FLOORS = ["oak", "walnut", "tiles", "carpet"] as const;
export type Wallpaper = (typeof WALLPAPERS)[number];
export type Floor = (typeof FLOORS)[number];
/** Wall occupies y 0..WALL_LINE of the room, floor the rest (percent of room height). */
export const WALL_LINE = 60;

export interface RoomItemView {
  id: string;
  itemKey: RoomItemKey;
  x: number;        // 0..100, horizontal centre
  y: number;        // 0..100, bottom edge (wall items: 6..WALL_LINE, floor items: WALL_LINE..100)
  z: number;        // tie-breaker within the same depth
  flipped: boolean;
  placedById: string;
  updatedAt: string;
}
export interface RoomView {
  wallpaper: Wallpaper;
  floor: Floor;
  items: RoomItemView[];
  updatedAt: string; // newest change: clients can skip re-render when unchanged
}
