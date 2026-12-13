import { Soon } from "@/components/world/soon";
export const metadata = { title: "Memories" };
export default function Page() {
  return <Soon eyebrow="Memories" title={<>A scrapbook <span className="italic text-rose-ink">only you two</span> can open</>} kind="bear" state="happy" phase="Phase 5"
    text="Photos, screenshots, notes and dates, kept on a soft timeline. Albums for trips, firsts and the small stuff"
    items={["Timeline", "Albums", "Search", "Love map"]} />;
}
