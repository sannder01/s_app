import "server-only";
import * as webpush from "web-push";
import { db } from "@little-us/db";
import { env } from "./env";

/** Message in both languages; each device gets the one it subscribed with. */
export interface PushMessage {
  en: { title: string; body: string };
  ru: { title: string; body: string };
  url?: string;
  tag?: string; // same tag replaces the previous notification instead of stacking
}

let configured = false;
function configure() {
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  if (!pub || !priv) return false;
  if (!configured) { webpush.setVapidDetails(env.appUrl(), pub, priv); configured = true; }
  return true;
}

export const pushEnabled = () => !!process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY && !!process.env.VAPID_PRIVATE_KEY;

/** Send to every device of a user. Dead subscriptions (404/410) are removed. Never throws. */
export async function sendPush(userId: string, msg: PushMessage) {
  if (!configure()) return;
  const subs = await db.pushSubscription.findMany({ where: { userId } });
  await Promise.all(subs.map(async (s) => {
    const text = s.locale === "ru" ? msg.ru : msg.en;
    const payload = JSON.stringify({ ...text, url: msg.url ?? "/world", tag: msg.tag });
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 60 * 60, urgency: "high" });
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await db.pushSubscription.delete({ where: { id: s.id } }).catch(() => {});
      else console.error("[push]", code ?? e);
    }
  }));
}
