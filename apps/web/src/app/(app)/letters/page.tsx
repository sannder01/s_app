import { Soon } from "@/components/world/soon";
export const metadata = { title: "Letters" };
export default function Page() {
  return <Soon eyebrow="Letters" title={<>Slower than a text, <span className="italic text-rose-ink">warmer too</span></>} kind="penguin" state="reading" phase="Phase 3"
    text="Write letters that arrive in an envelope, with photos, drawings and voice notes. Leave ones to open later, when they miss you or can't sleep"
    items={["Open when you miss me", "Scheduled delivery", "Voice notes", "Read receipts", "Favorites"]} />;
}
