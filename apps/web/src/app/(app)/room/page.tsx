import { Soon } from "@/components/world/soon";
export const metadata = { title: "Our Room" };
export default function Page() {
  return <Soon eyebrow="Our Room" title={["A cozy room", "you decorate together"]} kind="cat" state="sleeping" phase="Phase 4"
    text="Lamps, plants, posters, a bed for naps. Every change shows up for both of you as it happens. Nothing to buy"
    items={["Furniture", "Wallpapers", "Photo frames", "Live sync"]} />;
}
