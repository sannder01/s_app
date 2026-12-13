// One-off: give moments created before SharedEvent.data existed their structured data, so they can be translated.
import { db } from "@little-us/db";
const SUFFIX: Record<string, string> = { "sent a hug": "hug", "sent a kiss": "kiss", "sent a heart": "heart", "waved hello": "wave" };
const MOODS: Record<string, string> = { happy: "happy", tired: "tired", "a bit sad": "sad", excited: "excited", relaxed: "relaxed", stressed: "stressed", romantic: "romantic", "like missing you": "missing_you" };
let n = 0;
for (const e of await db.sharedEvent.findMany({ where: { kind: { in: ["interaction", "mood"] } } })) {
  if (e.data) continue;
  let data: Record<string, string> | null = null;
  if (e.kind === "interaction") { const k = Object.keys(SUFFIX).find((s) => e.text.endsWith(s)); if (k) data = { type: SUFFIX[k] }; }
  else { const m = /is feeling (.+)$/.exec(e.text); if (m && MOODS[m[1]]) data = { mood: MOODS[m[1]] }; }
  if (data) { await db.sharedEvent.update({ where: { id: e.id }, data: { data } }); n++; }
}
console.log(`backfilled ${n} moments`);
await db.$disconnect();
