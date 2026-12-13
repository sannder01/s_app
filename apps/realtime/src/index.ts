/**
 * Little Us realtime server (Socket.IO).
 * - Clients authenticate with a short-lived JWT from the web app (/api/realtime/token).
 * - Rooms: user:<id> (always) and couple:<cid> (when the couple is active).
 * - Presence: a user is online while at least one socket is connected.
 * - The web API pushes events through POST /internal/emit (shared secret).
 */
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { timingSafeEqual } from "node:crypto";
import { Server } from "socket.io";
import { jwtVerify } from "jose";
import { db, type User } from "@little-us/db";
import type { ClientToServerEvents, DeviceKind, PresenceView, ServerToClientEvents } from "@little-us/shared";

const PORT = Number(process.env.REALTIME_PORT ?? process.env.PORT ?? 4000);
const ORIGINS = (process.env.WEB_ORIGIN ?? "http://localhost:3000").split(",").map((s) => s.trim());
const JWT_SECRET = new TextEncoder().encode(required("REALTIME_JWT_SECRET"));
const INTERNAL_SECRET = required("REALTIME_INTERNAL_SECRET");

function required(name: string): string {
  const v = process.env[name];
  if (!v) { console.error(`Missing env ${name}`); process.exit(1); }
  return v;
}

interface SocketData { userId: string; coupleId: string | null; device: DeviceKind }

// ---------- HTTP: health + internal emit ----------
function safeEqual(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

async function readJson(req: IncomingMessage, limit = 64 * 1024): Promise<unknown> {
  let size = 0;
  const chunks: Buffer[] = [];
  for await (const c of req) {
    size += (c as Buffer).length;
    if (size > limit) throw new Error("too large");
    chunks.push(c as Buffer);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

const httpServer = createServer(async (req: IncomingMessage, res: ServerResponse) => {
  if (req.method === "GET" && req.url === "/health") {
    res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({ ok: true }));
    return;
  }
  if (req.method === "POST" && req.url === "/internal/emit") {
    if (!safeEqual(String(req.headers["x-internal-secret"] ?? ""), INTERNAL_SECRET)) { res.writeHead(401).end(); return; }
    try {
      const { coupleId, userIds, event, payload } = (await readJson(req)) as { coupleId?: string; userIds?: string[]; event: keyof ServerToClientEvents; payload: unknown };
      const rooms = [...(coupleId ? [`couple:${coupleId}`] : []), ...(userIds ?? []).map((u) => `user:${u}`)];
      if (rooms.length && typeof event === "string") (io.to(rooms) as unknown as { emit: (e: string, p: unknown) => void }).emit(event, payload);
      // a couple just changed (activated / disconnected): make sockets re-auth so they join the right rooms
      if (event === "couple:update" && userIds?.length) {
        for (const u of userIds) io.in(`user:${u}`).disconnectSockets(false);
      }
      res.writeHead(204).end();
    } catch {
      res.writeHead(400).end();
    }
    return;
  }
  res.writeHead(404).end();
});

const io = new Server<ClientToServerEvents, ServerToClientEvents, Record<string, never>, SocketData>(httpServer, {
  cors: { origin: ORIGINS, credentials: true },
  pingInterval: 20_000,
  pingTimeout: 15_000,
});

// ---------- auth ----------
io.use(async (socket, next) => {
  try {
    const token = String(socket.handshake.auth?.token ?? "");
    const { payload } = await jwtVerify(token, JWT_SECRET, { algorithms: ["HS256"] });
    if (!payload.sub) throw new Error("no sub");
    socket.data.userId = payload.sub;
    socket.data.coupleId = typeof payload.cid === "string" ? payload.cid : null;
    socket.data.device = "web";
    next();
  } catch {
    next(new Error("unauthorized"));
  }
});

// ---------- presence ----------
const sockets = new Map<string, Set<string>>(); // userId -> socket ids
const offlineTimers = new Map<string, NodeJS.Timeout>();

function viewFor(owner: User, online: boolean, device: DeviceKind | null, lastSeenAt: Date | null, viewerIsOwner: boolean): PresenceView {
  const hideOnline = !viewerIsOwner && owner.hideOnlineStatus;
  const hideSeen = !viewerIsOwner && (owner.hideLastSeen || owner.hideOnlineStatus);
  return {
    online: hideOnline ? false : online,
    device: hideOnline || !online ? null : device,
    lastSeenAt: hideSeen ? null : lastSeenAt?.toISOString() ?? null,
  };
}

async function partnerOf(userId: string, coupleId: string | null) {
  if (!coupleId) return null;
  const m = await db.coupleMember.findFirst({ where: { coupleId, leftAt: null, userId: { not: userId }, couple: { status: "active", deletedAt: null } } });
  return m?.userId ?? null;
}

async function broadcastPresence(userId: string, coupleId: string | null, online: boolean, device: DeviceKind | null) {
  const now = new Date();
  const p = await db.presence.upsert({
    where: { userId },
    create: { userId, online, device, lastSeenAt: now, connectedAt: online ? now : null },
    update: { online, device, lastSeenAt: now, ...(online ? { connectedAt: now } : {}) },
    include: { user: true },
  });
  io.to(`user:${userId}`).emit("presence:update", { userId, presence: viewFor(p.user, online, device, p.lastSeenAt, true) });
  const partnerId = await partnerOf(userId, coupleId);
  if (partnerId) {
    io.to(`user:${partnerId}`).emit("presence:update", { userId, presence: viewFor(p.user, online, device, p.lastSeenAt, false) });
    await updateTogether(coupleId!, userId, partnerId, online);
  }
}

/** Together time: a session is open while both partners are online. */
async function updateTogether(coupleId: string, userId: string, partnerId: string, online: boolean) {
  const open = await db.togetherSession.findFirst({ where: { coupleId, endedAt: null } });
  const partnerOnline = (sockets.get(partnerId)?.size ?? 0) > 0;
  if (online && partnerOnline && !open) {
    await db.togetherSession.create({ data: { coupleId } });
    const recent = await db.sharedEvent.findFirst({ where: { coupleId, kind: "both_online", createdAt: { gt: new Date(Date.now() - 3 * 3600_000) } } });
    if (!recent) {
      const ev = await db.sharedEvent.create({ data: { coupleId, kind: "both_online", text: "You were both here at the same time" } });
      io.to(`couple:${coupleId}`).emit("moment:new", { id: ev.id, kind: "both_online", text: ev.text, actorId: null, data: null, createdAt: ev.createdAt.toISOString() });
    }
  } else if (!online && open) {
    await db.togetherSession.update({ where: { id: open.id }, data: { endedAt: new Date() } });
  }
}

io.on("connection", (socket) => {
  const { userId, coupleId } = socket.data;
  void socket.join([`user:${userId}`, ...(coupleId ? [`couple:${coupleId}`] : [])]);

  const set = sockets.get(userId) ?? new Set<string>();
  const wasOnline = set.size > 0;
  set.add(socket.id);
  sockets.set(userId, set);
  const pending = offlineTimers.get(userId);
  if (pending) { clearTimeout(pending); offlineTimers.delete(userId); }

  let announced = wasOnline || !!pending;
  socket.on("presence:ping", ({ device }) => {
    const d: DeviceKind = device === "mobile" || device === "desktop" ? device : "web";
    const changed = socket.data.device !== d;
    socket.data.device = d;
    if (!announced || changed) {
      announced = true;
      broadcastPresence(userId, coupleId, true, d).catch((e) => console.error("[presence]", e));
    } else {
      db.presence.update({ where: { userId }, data: { lastSeenAt: new Date() } }).catch(() => {});
    }
  });

  socket.on("disconnect", () => {
    const s = sockets.get(userId);
    s?.delete(socket.id);
    if (s && s.size === 0) {
      sockets.delete(userId);
      // small grace period so a page reload doesn't flicker offline
      offlineTimers.set(userId, setTimeout(() => {
        offlineTimers.delete(userId);
        if (!sockets.has(userId)) broadcastPresence(userId, coupleId, false, null).catch((e) => console.error("[presence]", e));
      }, 8000));
    }
  });
});

// on boot nobody is connected: reset stale presence & open sessions from a previous run
await db.presence.updateMany({ where: { online: true }, data: { online: false } });
await db.togetherSession.updateMany({ where: { endedAt: null }, data: { endedAt: new Date() } });

httpServer.listen(PORT, () => console.log(`Little Us realtime on :${PORT} (origins: ${ORIGINS.join(", ")})`));
