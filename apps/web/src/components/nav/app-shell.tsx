"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AppNav } from "@/components/nav/app-nav";
import { Skeleton } from "@/components/ui/card";
import { homeFor, useSession } from "@/lib/session";
import { InteractionOverlay } from "@/components/world/interaction-overlay";
import { WorldProvider } from "@/components/world/use-world";
import { resyncPush } from "@/lib/pwa";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { session, loading } = useSession();
  const router = useRouter();
  const path = usePathname();
  const ready = !!session?.user && session.couple?.status === "active";

  useEffect(() => {
    if (loading || !session) return;
    if (!ready) router.replace(session.user ? homeFor(session) : `/login?next=${encodeURIComponent(path)}`);
  }, [loading, session, ready, router, path]);
  useEffect(() => { if (ready) void resyncPush(); }, [ready]);

  return (
    <div className="glow-bg min-h-dvh">
      <AppNav />
      <div className="pb-28 md:pb-10 md:pl-[84px] lg:pl-[232px]">
        <div className="mx-auto max-w-[1180px] px-4 pt-6 sm:px-8 md:pt-8">
          {ready ? <WorldProvider>{children}<InteractionOverlay /></WorldProvider> : (
            <div className="space-y-4"><Skeleton className="h-10 w-64" /><Skeleton className="h-[420px] w-full rounded-[32px]" /></div>
          )}
        </div>
      </div>
    </div>
  );
}
