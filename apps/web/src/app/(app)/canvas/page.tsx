import { Soon } from "@/components/world/soon";
export const metadata = { title: "Canvas" };
export default function Page() {
  return <Soon eyebrow="Canvas" title={<>Draw on <span className="italic text-rose-ink">the same page</span></>} kind="fox" state="working" phase="Phase 3"
    text="One shared canvas where you both draw at the same time, from anywhere. Keep the good ones, send them as letters"
    items={["Live drawing together", "Brushes & stickers", "Undo / redo", "Drawing history"]} />;
}
