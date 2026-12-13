import "server-only";
import { db } from "@little-us/db";
import { errors } from "./http";
import { sha256 } from "./crypto";

/** Authenticates the desktop companion by its bearer token. */
export async function requireDevice(req: Request) {
  const h = req.headers.get("authorization") ?? "";
  const token = h.startsWith("Bearer ") ? h.slice(7).trim() : "";
  if (!token) throw errors.unauthorized();
  const device = await db.device.findUnique({ where: { tokenHash: sha256(token) }, include: { user: true } });
  if (!device || device.revokedAt) throw errors.unauthorized();
  return device;
}

export const AUTO_KINDS = ["gaming", "coding", "working", "watching", "music", "browsing", "away"] as const;
export type AutoKind = (typeof AUTO_KINDS)[number];

/** English fallback label stored with the activity; clients phrase it themselves from kind + app. */
export function autoLabel(kind: AutoKind, app: string | null): string {
  switch (kind) {
    case "gaming": return app ? `Playing ${app}` : "Gaming";
    case "coding": return app ? `Coding in ${app}` : "Coding";
    case "working": return app ? `Working in ${app}` : "Working";
    case "watching": return app ? `Watching ${app}` : "Watching something";
    case "music": return "Listening to music";
    case "browsing": return "Browsing the internet";
    case "away": return "Away from keyboard";
  }
}
