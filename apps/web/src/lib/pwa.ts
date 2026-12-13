"use client";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { api } from "./api";

// ---- install prompt (Chrome/Edge/Android fire it once, early: catch it at module load) ----
interface BeforeInstallPromptEvent extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> }
let deferred: BeforeInstallPromptEvent | null = null;
const subs = new Set<() => void>();
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e as BeforeInstallPromptEvent; subs.forEach((f) => f()); });
  window.addEventListener("appinstalled", () => { deferred = null; subs.forEach((f) => f()); });
}

export function usePlatform() {
  const [p, setP] = useState({ ios: false, android: false, standalone: false, ready: false });
  useEffect(() => {
    const ua = navigator.userAgent;
    const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const standalone = matchMedia("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
    setP({ ios, android: /Android/.test(ua), standalone, ready: true });
  }, []);
  return p;
}

export function useInstallPrompt() {
  const available = useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, () => !!deferred, () => false);
  const install = useCallback(async () => {
    if (!deferred) return false;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    deferred = null; subs.forEach((f) => f());
    return outcome === "accepted";
  }, []);
  return { available, install };
}

// ---- push ----
const VAPID = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY ?? "";

function keyBytes(b64: string) {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

export type PushState = "unsupported" | "needs-install" | "denied" | "off" | "on" | "loading";

async function registration() {
  return (await navigator.serviceWorker.getRegistration("/")) ?? navigator.serviceWorker.register("/sw.js", { scope: "/" });
}

async function save(sub: PushSubscription) {
  const j = sub.toJSON();
  await api.post("/api/push", { endpoint: j.endpoint, keys: j.keys });
}

export function usePush() {
  const platform = usePlatform();
  const [state, setState] = useState<PushState>("loading");

  const check = useCallback(async () => {
    if (!platform.ready) return;
    const supported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window && !!VAPID;
    if (!supported) { setState(platform.ios && !platform.standalone ? "needs-install" : "unsupported"); return; }
    if (Notification.permission === "denied") { setState("denied"); return; }
    const reg = await navigator.serviceWorker.getRegistration("/");
    const sub = await reg?.pushManager.getSubscription();
    setState(sub && Notification.permission === "granted" ? "on" : "off");
  }, [platform]);

  useEffect(() => { void check(); }, [check]);

  const enable = useCallback(async () => {
    setState("loading");
    try {
      const reg = await registration();
      await navigator.serviceWorker.ready;
      const perm = await Notification.requestPermission();
      if (perm !== "granted") { setState(perm === "denied" ? "denied" : "off"); return false; }
      const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(VAPID) }));
      await save(sub);
      setState("on");
      return true;
    } catch { await check(); return false; }
  }, [check]);

  const disable = useCallback(async () => {
    setState("loading");
    try {
      const reg = await navigator.serviceWorker.getRegistration("/");
      const sub = await reg?.pushManager.getSubscription();
      if (sub) { await api.del("/api/push", { endpoint: sub.endpoint }).catch(() => {}); await sub.unsubscribe(); }
    } finally { await check(); }
  }, [check]);

  return { state, enable, disable, platform };
}

/** On app start: keep an existing subscription attached to whoever is signed in (and in their language). */
export async function resyncPush() {
  try {
    if (!("serviceWorker" in navigator) || !VAPID || Notification.permission !== "granted") return;
    const reg = await navigator.serviceWorker.getRegistration("/");
    const sub = await reg?.pushManager.getSubscription();
    if (sub) await save(sub);
  } catch { /* best effort */ }
}
