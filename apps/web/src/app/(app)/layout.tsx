import { AppShell } from "@/components/nav/app-shell";

// The private app is gated on the client by the session; its pages render after
// sign-in, so this segment is allowed to block on navigation.
export const instant = false;

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}
