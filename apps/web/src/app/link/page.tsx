import { Suspense } from "react";
import { LinkView } from "./link-view";

export const metadata = { title: "Connect computer" };

export default function LinkPage() {
  return (
    <Suspense fallback={<main className="glow-bg min-h-dvh" />}>
      <LinkView />
    </Suspense>
  );
}
