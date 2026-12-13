"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bell, BellOff, Check, Download, MoreVertical, PlusSquare, Share, Smartphone, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useT } from "@/lib/i18n";
import { useInstallPrompt, usePlatform, usePush } from "@/lib/pwa";
import { useToast } from "@/lib/toast";

/** Step-by-step "add to home screen", per platform. */
export function InstallGuide() {
  const t = useT();
  const p = usePlatform();
  const { available, install } = useInstallPrompt();
  if (!p.ready) return null;
  if (p.standalone) {
    return <p className="flex items-center gap-2 text-[14px] text-ink-2"><Check className="size-4 text-[#5f9159]" />{t("Little Us is installed on this device")}</p>;
  }
  return (
    <div className="space-y-3">
      <p className="text-[14px] leading-relaxed text-ink-2">{t("Put Little Us on your home screen: it opens like a real app, full screen, and can send you notifications")}</p>
      {available && <Button onClick={() => void install()}><Download className="size-4" />{t("Install app")}</Button>}
      {p.ios ? (
        <ol className="space-y-2 text-[13.5px] text-ink-2">
          <Step n={1}>{t("Open this site in Safari")}</Step>
          <Step n={2}>{t("Tap Share")} <Share className="inline size-4 align-[-3px]" /> {t("at the bottom of the screen")}</Step>
          <Step n={3}>{t("Choose")} <b className="text-ink">{t("Add to Home Screen")}</b> <PlusSquare className="inline size-4 align-[-3px]" /></Step>
          <Step n={4}>{t("Open Little Us from the home screen and turn on notifications")}</Step>
        </ol>
      ) : !available && (
        <ol className="space-y-2 text-[13.5px] text-ink-2">
          <Step n={1}>{t("Open the browser menu")} <MoreVertical className="inline size-4 align-[-3px]" /></Step>
          <Step n={2}>{t("Choose")} <b className="text-ink">{p.android ? t("Add to Home screen") : t("Install Little Us")}</b></Step>
          <Step n={3}>{t("Open Little Us from there next time")}</Step>
        </ol>
      )}
    </div>
  );
}

function Step({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <li className="flex gap-2.5">
      <span className="grid size-5 shrink-0 place-items-center rounded-full bg-bg-2 text-[11px] font-bold text-ink">{n}</span>
      <span>{children}</span>
    </li>
  );
}

/** Turn notifications on/off for this device. */
export function PushToggle() {
  const t = useT();
  const toast = useToast();
  const { state, enable, disable } = usePush();
  const note: Record<string, string> = {
    unsupported: t("This browser can't show notifications from websites"),
    "needs-install": t("On iPhone, notifications work after you add Little Us to the home screen (see above)"),
    denied: t("Notifications are blocked for this site. Allow them in the browser's site settings"),
  };
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <p className="text-[15px] font-semibold">{t("Notifications on this device")}</p>
        <p className="text-[13px] text-ink-3">{note[state] ?? t("Hugs, kisses and invites, even when Little Us is closed")}</p>
      </div>
      {state === "on" ? (
        <Button variant="soft" onClick={() => void disable()}><BellOff className="size-4" />{t("Turn off")}</Button>
      ) : (state === "off" || state === "loading") && (
        <Button loading={state === "loading"} onClick={async () => { if (await enable()) toast(t("Notifications are on")); }}><Bell className="size-4" />{t("Turn on")}</Button>
      )}
    </div>
  );
}

/** Gentle one-time banner on the world page until notifications are on (or dismissed). */
export function NotifyBanner() {
  const t = useT();
  const toast = useToast();
  const { state, enable, platform } = usePush();
  const [hidden, setHidden] = useState(true);
  useEffect(() => { setHidden(localStorage.getItem("lu-notify-banner") === "hidden"); }, []);
  const close = () => { localStorage.setItem("lu-notify-banner", "hidden"); setHidden(true); };
  const show = !hidden && (state === "off" || state === "needs-install");
  return (
    <AnimatePresence>
      {show && (
        <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, height: 0 }}>
          <Card className="relative flex flex-wrap items-center gap-3 p-4 pr-12 sm:flex-nowrap sm:gap-4">
            <span className="hidden size-10 shrink-0 place-items-center rounded-2xl bg-bg-2 sm:grid">{state === "needs-install" ? <Smartphone className="size-5 text-ink-2" /> : <Bell className="size-5 text-ink-2" />}</span>
            <div className="min-w-[14rem] flex-1">
              <p className="text-[14.5px] font-semibold">{state === "needs-install" ? t("Add Little Us to your home screen") : t("Get hugs as notifications")}</p>
              <p className="text-[12.5px] text-ink-3">{state === "needs-install" ? t("Then it opens like an app and can notify you. Settings → App shows how") : t("So you don't miss a hug when the app is closed")}</p>
            </div>
            {state === "off" && <Button size="sm" onClick={async () => { if (await enable()) { toast(t("Notifications are on")); close(); } }}>{t("Turn on")}</Button>}
            {state === "needs-install" && platform.ios && <a href="/settings#app"><Button size="sm" variant="soft">{t("How")}</Button></a>}
            <button onClick={close} aria-label={t("Close")} className="absolute right-3 top-3 grid size-8 place-items-center rounded-full text-ink-3 hover:bg-ink/5 sm:static sm:shrink-0"><X className="size-4" /></button>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
