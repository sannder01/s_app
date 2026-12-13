import "server-only";
import { cookies } from "next/headers";
import { db, type User } from "@little-us/db";
import type { DeviceKind } from "@little-us/shared";
import { randomToken, sha256 } from "./crypto";
import { errors } from "./http";
import { env } from "./env";

const COOKIE = "lu_session";
const TTL_MS = 30 * 24 * 60 * 60 * 1000;

function deviceFrom(ua: string | null): DeviceKind {
  return ua && /Mobi|Android|iPhone|iPad/i.test(ua) ? "mobile" : "web";
}

export async function createSession(userId: string, req: Request) {
  const token = randomToken();
  const ua = req.headers.get("user-agent");
  await db.session.create({
    data: { userId, tokenHash: sha256(token), userAgent: ua?.slice(0, 300), device: deviceFrom(ua), expiresAt: new Date(Date.now() + TTL_MS) },
  });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: !env.dev, path: "/", maxAge: TTL_MS / 1000,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await db.session.deleteMany({ where: { tokenHash: sha256(token) } });
  jar.delete(COOKIE);
}

/** Current user or null. Expired sessions are cleaned up lazily. */
export async function currentUser(): Promise<User | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const s = await db.session.findUnique({ where: { tokenHash: sha256(token) }, include: { user: true } });
  if (!s) return null;
  if (s.expiresAt < new Date() || s.user.deletedAt) {
    await db.session.delete({ where: { id: s.id } }).catch(() => {});
    return null;
  }
  return s.user;
}

export async function requireUser(): Promise<User> {
  const u = await currentUser();
  if (!u) throw errors.unauthorized();
  return u;
}
