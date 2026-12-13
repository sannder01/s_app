"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import type { InvitationPreview, SessionView } from "@little-us/shared";
import { Logo } from "@/components/auth/auth-shell";
import { Character } from "@/components/character/character";
import { Button } from "@/components/ui/button";
import { Card, Skeleton } from "@/components/ui/card";
import { api, ApiRequestError } from "@/lib/api";
import { useSession } from "@/lib/session";
import { useT } from "@/lib/i18n";

export function InviteView() {
  const { code } = useParams<{ code: string }>();
  const router = useRouter();
  const t = useT();
  const { session, loading, setSession } = useSession();
  const [preview, setPreview] = useState<InvitationPreview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const here = `/invite/${code}`;

  useEffect(() => {
    api.get<InvitationPreview>(`/api/couple/invitations/${encodeURIComponent(code)}`)
      .then(setPreview)
      .catch((e) => setError(e instanceof ApiRequestError && e.status === 404 ? t("This invite doesn't exist. Check the code with your person") : t("Couldn't open this invite")));
  }, [code, t]);

  async function accept() {
    setBusy(true); setError(null);
    try {
      const s = await api.post<SessionView>(`/api/couple/invitations/${encodeURIComponent(code)}/accept`);
      setSession(s);
      router.replace("/connect");
    } catch (e) {
      setError(e instanceof ApiRequestError ? e.message : t("Couldn't accept the invite"));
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
        {error && !preview && <Card className="w-full p-7"><p className="text-[15px] text-ink-2">{error}</p><Link href="/connect"><Button variant="soft" className="mt-5">{t("Back")}</Button></Link></Card>}
        {preview && (
          <>
            {preview.inviter.character && <Character kind={preview.inviter.character} size={230} state={valid ? "happy" : "idle"} priority />}
            <h1 className="mt-4 font-display text-[34px] leading-tight tracking-tight">
              {valid ? <>{t("{name} invited you to", { name: preview.inviter.displayName })} <span className="italic text-rose-ink">{t("their little world")}</span></> : preview.status === "expired" ? t("This invite has expired") : t("This invite was already used")}
            </h1>
            {!valid && <p className="mt-2 text-ink-2">{t("Ask {name} for a fresh one", { name: preview.inviter.displayName })}</p>}
            {error && <p role="alert" className="mt-4 text-[14px] text-[#b5545a]">{error}</p>}
            {valid && (
              <div className="mt-8 w-full space-y-2.5">
                {loading ? <Skeleton className="h-13 w-full" /> : !user ? (
                  <>
                    <Link href={`/signup?next=${encodeURIComponent(here)}`}><Button size="lg" className="w-full">{t("Create an account")}</Button></Link>
                    <Link href={`/login?next=${encodeURIComponent(here)}`}><Button size="lg" variant="ghost" className="w-full">{t("I already have one")}</Button></Link>
                  </>
                ) : !user.character ? (
                  <Link href={`/onboarding?next=${encodeURIComponent(here)}`}><Button size="lg" className="w-full">{t("Pick your character first")}</Button></Link>
                ) : (
                  <Button size="lg" className="w-full" onClick={accept} loading={busy}>{t("Join {name}", { name: preview.inviter.displayName })}</Button>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
