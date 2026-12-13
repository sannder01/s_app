"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { homeFor, useSession } from "@/lib/session";

/** Send the user to where they belong if this page isn't for their current state. */
export function useGuard(allowed: (path: string) => boolean) {
  const { session, loading } = useSession();
  const router = useRouter();
  useEffect(() => {
    if (loading || !session) return;
    const home = homeFor(session);
    if (!allowed(home)) router.replace(home);
  }, [session, loading, router, allowed]);
  return { session, loading };
}
