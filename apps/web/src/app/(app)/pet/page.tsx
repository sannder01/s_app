import { Soon } from "@/components/world/soon";
export const metadata = { title: "Our Pet" };
export default function Page() {
  return <Soon eyebrow="Our Pet" title={<>One small pet, <span className="italic text-rose-ink">no chores</span></>} kind="seal" state="happy" phase="Phase 4"
    text="A shared pet that gets excited when you're both here. It never gets sad if you're busy for a few days"
    items={["Feed & play", "Reacts to both of you", "Accessories", "Pet diary"]} />;
}
