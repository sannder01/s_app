"use client";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { InvitationPreview, SessionView } from "@little-us/shared";
import { Logo } from "@/components/auth/auth-shell";
import { Character } from "@/components/character/character";
import { Button } from "@/components/ui/button";
import { Card, Skeleton } from "@/components/ui/card";
import { api, ApiRequestError } from "@/lib/api";
import { useSession } from "@/lib/session";

export default function InvitePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const router = useRouter();
  const { session, loading, setSession } = useSession();
  const [preview, setPreview] = useState<InvitationPreview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const here = `/invite/${code}`;

  useEffect(() => {
    api.get<InvitationPreview>(`/api/couple/invitations/${encodeURIComponent(code)}`)
      .then(setPreview)
      .catch((e) => setError(e instanceof ApiRequestError && e.status === 404 ? "This invite doesn't exist. Check the code with your person" : "Couldn't open this invite"));
  }, [code]);

  async function accept() {
    setBusy(true); setError(null);
    try {
      const s = await api.post<SessionView>(`/api/couple/invitations/${encodeURIComponent(code)}/accept`);
      setSession(s);
      router.replace("/connect");
    } catch (e) {
      setError(e instanceof ApiRequestError ? e.message : "Couldn't accept the invite");
      setBusy(false);
    }
  }

  const user = session?.user;
  const valid = preview?.status === "valid";

  return (
    <main className="glow-bg grid min-h-dvh grid-rows-[auto_1fr] px-5 py-6 sm:px-10">
      <Logo />
      <div className="mx-auto flex w-full max-w-md flex-col items-center justify-center py-10 text-center">
        {!preview && !error && <Skeleton className="h-72 w-full" />}
        {error && !preview && <Card className="w-full p-7"><p className="text-[15px] text-ink-2">{error}</p><Link href="/connect"><Button variant="soft" className="mt-5">Back</Button></Link></Card>}
        {preview && (
          <>
            {preview.inviter.character && <Character kind={preview.inviter.character} size={230} state={valid ? "happy" : "idle"} priority />}
            <h1 className="mt-4 font-display text-[34px] leading-tight tracking-tight">
              {valid ? <>{preview.inviter.displayName} invited you to <span className="italic text-rose-ink">their little world</span></> : preview.status === "expired" ? "This invite has expired" : "This invite was already used"}
            </h1>
            {!valid && <p className="mt-2 text-ink-2">Ask {preview.inviter.displayName} for a fresh one</p>}
            {error && <p role="alert" className="mt-4 text-[14px] text-[#b5545a]">{error}</p>}
            {valid && (
              <div className="mt-8 w-full space-y-2.5">
                {loading ? <Skeleton className="h-13 w-full" /> : !user ? (
                  <>
                    <Link href={`/signup?next=${encodeURIComponent(here)}`}><Button size="lg" className="w-full">Create an account</Button></Link>
                    <Link href={`/login?next=${encodeURIComponent(here)}`}><Button size="lg" variant="ghost" className="w-full">I already have one</Button></Link>
                  </>
                ) : !user.character ? (
                  <Link href={`/onboarding?next=${encodeURIComponent(here)}`}><Button size="lg" className="w-full">Pick your character first</Button></Link>
                ) : (
                  <Button size="lg" className="w-full" onClick={accept} loading={busy}>Join {preview.inviter.displayName}</Button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
