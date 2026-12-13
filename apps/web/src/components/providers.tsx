"use client";
import { MotionConfig } from "motion/react";
import { SessionProvider } from "@/lib/session";
import { RealtimeProvider } from "@/lib/realtime";
import { ToastProvider } from "@/lib/toast";
import { I18nProvider } from "@/lib/i18n";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <I18nProvider>
    <MotionConfig reducedMotion="user">
    <SessionProvider>
      <RealtimeProvider>
        <ToastProvider>{children}</ToastProvider>
      </RealtimeProvider>
    </SessionProvider>
    </MotionConfig>
    </I18nProvider>
  );
}
