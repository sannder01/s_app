"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, Monitor } from "lucide-react";
import { Logo } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Card, Skeleton } from "@/components/ui/card";
import { api, ApiRequestError } from "@/lib/api";
import { useSession } from "@/lib/session";
import { useT } from "@/lib/i18n";

/** Approve a desktop companion that showed this code. */
export function LinkView() {
  const code = (useSearchParams().get("code") ?? "").toUpperCase();
  const router = useRouter();
  const t = useT();
  const { session, loading } = useSession();
  const [info, setInfo] = useState<{ name: string; platform: string | null; approved: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!session?.user) { router.replace(`/login?next=${encodeURIComponent(`/link?code=${code}`)}`); return; }
    if (!code) { setError(t("Open this page from the Little Us app on your computer")); return; }
    api.get<{ name: string; platform: string | null; approved: boolean }>(`/api/desktop/pair/${encodeURIComponent(code)}`)
      .then((i) => { setInfo(i); setDone(i.approved); })
      .catch((e) => setError(e instanceof ApiRequestError ? e.message : t("Something went wrong")));
  }, [loading, session, code, router, t]);

  async function approve() {
    setBusy(true);
    try { await api.post("/api/desktop/pair/approve", { code }); setDone(true); }
    catch (e) { setError(e instanceof ApiRequestError ? e.message : t("Something went wrong")); }
    finally { setBusy(false); }
  }

  return (
    <main className="glow-bg grid min-h-dvh grid-rows-[auto_1fr] px-5 py-6 sm:px-10">
      <Logo />
      <div className="mx-auto flex w-full max-w-md items-center py-10">
        <Card className="w-full p-8 text-center">
          {error ? (
            <>
              <p className="text-[15px] text-ink-2">{error}</p>
              <Link href="/activity"><Button variant="soft" className="mt-5">{t("Back")}</Button></Link>
            </>
          ) : !info ? (
            <Skeleton className="h-48 w-full" />
          ) : done ? (
            <>
              <span className="mx-auto grid size-14 place-items-center rounded-full bg-[#dfeedd] text-[#4f8049]"><Check className="size-7" /></span>
              <h1 className="mt-4 font-display text-[30px] leading-tight">{t("Computer connected")}</h1>
              <p className="mt-2 text-[15px] text-ink-2">{t("You can close this tab. The app now sits in the tray next to the clock")}</p>
              <Link href="/world"><Button className="mt-6 w-full">{t("Go to our world")}</Button></Link>
            </>
          ) : (
            <>
              <span className="mx-auto grid size-14 place-items-center rounded-full bg-bg-2"><Monitor className="size-6 text-ink-2" /></span>
              <h1 className="mt-4 font-display text-[30px] leading-tight">{t("Connect this computer?")}</h1>
              <p className="mt-3 text-[17px] font-bold">{info.name}</p>
              <p className="mt-1 font-mono text-[15px] tracking-[0.2em] text-ink-3">{code}</p>
              <p className="mt-4 text-[14px] leading-relaxed text-ink-2">
                {t("Check that the app shows the same code. It will share which game or app is open, never screenshots or what you type")}
              </p>
              <Button className="mt-6 w-full" size="lg" onClick={approve} loading={busy}>{t("Connect")}</Button>
            </>
          )}
        </Card>
      </div>
    </main>
  );
}
