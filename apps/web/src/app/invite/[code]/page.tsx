import { Suspense } from "react";
import { InviteView } from "./invite-view";

export const metadata = { title: "You're invited" };

export default function InvitePage() {
  return (
    <Suspense fallback={<main className="glow-bg min-h-dvh" />}>
      <InviteView />
    </Suspense>
  );
}
