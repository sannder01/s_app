"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Copy, Link2, Hourglass, ArrowRight } from "lucide-react";
import type { InvitationView, SessionView } from "@little-us/shared";
import { Logo } from "@/components/auth/auth-shell";
import { Character } from "@/components/character/character";
import { Button } from "@/components/ui/button";
import { Card, Skeleton } from "@/components/ui/card";
import { api, ApiRequestError } from "@/lib/api";
import { useSession } from "@/lib/session";
import { useRealtimeEvent } from "@/lib/realtime";
import { useToast } from "@/lib/toast";
import { useT } from "@/lib/i18n";

export default function ConnectPage() {
  const router = useRouter();
  const { session, loading, refresh, setSession } = useSession();
  const toast = useToast();
  const t = useT();
  const [invite, setInvite] = useState<InvitationView | null>(null);
  const [creating, setCreating] = useState(false);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  useEffect(() => {
    if (loading || !session) return;
    if (!session.user) router.replace("/login");
    else if (!session.user.character) router.replace("/onboarding");
    else if (session.couple?.status === "active") router.replace("/world");
  }, [session, loading, router]);

  useRealtimeEvent("couple:update", () => { void refresh(); });
  // fallback polling while waiting, in case realtime is down
  useEffect(() => {
    if (session?.couple?.status !== "pending") return;
    const iv = setInterval(() => void refresh(), 8000);
    return () => clearInterval(iv);
  }, [session?.couple?.status, refresh]);

  async function createInvite() {
    setCreating(true);
    try { setInvite(await api.post<InvitationView>("/api/couple/invitations")); }
    catch (e) { toast(e instanceof ApiRequestError ? e.message : t("Couldn't create an invitation"), "error"); }
    finally { setCreating(false); }
  }

  async function act(kind: "confirm" | "decline") {
    setBusy(kind);
    try {
      if (kind === "confirm") { setSession(await api.post<SessionView>("/api/couple/confirm")); router.replace("/world"); }
      else { await api.post("/api/couple/decline"); await refresh(); }
    } catch (e) { toast(e instanceof ApiRequestError ? e.message : t("Something went wrong"), "error"); }
    finally { setBusy(null); }
  }

  const copy = async (text: string) => { await navigator.clipboard.writeText(text); toast(t("Copied")); };

  if (loading || !session?.user) return <main className="grid min-h-dvh place-items-center"><Skeleton className="h-64 w-80" /></main>;
  const me = session.user;
  const couple = session.couple;
  const partner = session.partner;

  return (
    <main className="glow-bg min-h-dvh px-5 pb-16 pt-6 sm:px-10">
      <Logo />
      <div className="mx-auto mt-10 max-w-3xl">
        <div className="flex items-end justify-center gap-2">
          <Character kind={me.character!} size={190} accessory={me.accessory} priority />
          {partner?.character ? (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}><Character kind={partner.character} size={190} mirrored accessory={partner.accessory} /></motion.div>
          ) : (
            <div className="mb-6 grid size-[150px] place-items-center rounded-full border-2 border-dashed border-ink/15 text-ink-3">
              <span className="font-display text-5xl">?</span>
            </div>
          )}
        </div>

        {couple?.status === "pending" && couple.awaitingConfirmationFrom === me.id && partner && (
          <Card className="mx-auto mt-8 max-w-md p-7 text-center">
            <h1 className="font-display text-3xl">{t("{name} wants to share a little world with you", { name: partner.displayName })}</h1>
            <p className="mt-2 text-[15px] text-ink-2">{t("Once you both agree, you'll see each other's activity, mood and little moments")}</p>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <Button variant="soft" className="flex-1" onClick={() => act("decline")} loading={busy === "decline"}>{t("Not now")}</Button>
              <Button className="flex-1" onClick={() => act("confirm")} loading={busy === "confirm"}>{t("Yes, connect us")}</Button>
            </div>
          </Card>
        )}

        {couple?.status === "pending" && couple.awaitingConfirmationFrom !== me.id && (
          <Card className="mx-auto mt-8 max-w-md p-7 text-center">
            <Hourglass className="mx-auto size-6 text-ink-3" />
            <h1 className="mt-3 font-display text-3xl">{t("Waiting for {name}", { name: partner?.displayName ?? t("your person") })}</h1>
            <p className="mt-2 text-[15px] text-ink-2">{t("They need to say yes once more. This page updates by itself")}</p>
            <Button variant="ghost" className="mt-4" onClick={() => act("decline")} loading={busy === "decline"}>{t("Cancel")}</Button>
          </Card>
        )}

        {!couple && (
          <>
            <div className="mt-8 text-center">
              <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-ink-3">{t("Step 2 of 2")}</p>
              <h1 className="mt-2 font-display text-[38px] leading-tight tracking-tight">{t("Now bring")} <span className="italic text-rose-ink">{t("your person")}</span></h1>
            </div>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              <Card className="p-6">
                <div className="grid size-10 place-items-center rounded-2xl bg-bg-2"><Link2 className="size-5 text-ink-2" /></div>
                <h2 className="mt-4 text-lg font-bold tracking-tight">{t("Invite them")}</h2>
                <p className="mt-1 text-[14px] text-ink-2">{t("A private link that works once and expires in 48 hours")}</p>
                {invite ? (
                  <div className="mt-5 space-y-3">
                    <button onClick={() => copy(invite.code)} className="flex w-full items-center justify-between rounded-2xl bg-bg-2 px-4 py-3 font-mono text-xl font-semibold tracking-[0.25em]">
                      {invite.code}<Copy className="size-4 text-ink-3" />
                    </button>
                    <Button variant="soft" className="w-full" onClick={() => copy(invite.url)}><Copy className="size-4" />{t("Copy invite link")}</Button>
                    <p className="text-center text-[12px] text-ink-3">{t("Expires {when}", { when: new Date(invite.expiresAt).toLocaleString(t.locale) })}</p>
                  </div>
                ) : (
                  <Button className="mt-5 w-full" onClick={createInvite} loading={creating}>{t("Create invite")}</Button>
                )}
              </Card>
              <Card className="p-6">
                <div className="grid size-10 place-items-center rounded-2xl bg-bg-2"><ArrowRight className="size-5 text-ink-2" /></div>
                <h2 className="mt-4 text-lg font-bold tracking-tight">{t("I have a code")}</h2>
                <p className="mt-1 text-[14px] text-ink-2">{t("Got an invite from your person? Enter it here")}</p>
                <form className="mt-5 space-y-3" onSubmit={(e) => { e.preventDefault(); if (code.trim()) router.push(`/invite/${code.trim().toUpperCase()}`); }}>
                  <input value={code} onChange={(e) => setCode(e.target.value)} maxLength={12} placeholder="ABCD1234" aria-label={t("Invite code")}
                    className="h-12 w-full rounded-2xl bg-bg-2 px-4 text-center font-mono text-xl font-semibold uppercase tracking-[0.25em] outline-none placeholder:text-ink-3/60 focus:shadow-[0_0_0_3px_var(--rose)]" />
                  <Button type="submit" variant="soft" className="w-full" disabled={!code.trim()}>{t("Open invite")}</Button>
                </form>
              </Card>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
