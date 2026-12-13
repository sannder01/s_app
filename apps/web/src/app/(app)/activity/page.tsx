"use client";
import { MonitorDown, ShieldCheck, EyeOff, Pause } from "lucide-react";
import { Card, Eyebrow, Skeleton } from "@/components/ui/card";
import { MemberCard } from "@/components/world/member-card";
import { MoodPicker, StatusPicker } from "@/components/world/status-sheet";
import { useWorld } from "@/components/world/use-world";
import { useT } from "@/lib/i18n";

export default function ActivityPage() {
  const { world, reload, patchMember } = useWorld();
  const t = useT();
  if (!world) return <div className="space-y-4"><Skeleton className="h-10 w-56" /><Skeleton className="h-96" /></div>;
  const { me, partner } = world;
  return (
    <div className="space-y-6">
      <header>
        <Eyebrow>{t("Activity")}</Eyebrow>
        <h1 className="mt-1 font-display text-[36px] leading-tight tracking-tight">{t("What you're both up to")}</h1>
      </header>
      <div className="grid gap-4 md:grid-cols-2">
        <MemberCard m={me} isMe />
        <MemberCard m={partner} />
      </div>
      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <Card className="p-6">
          <h2 className="font-display text-[22px]">{t("Set your status")}</h2>
          <p className="mb-5 mt-1 text-[13.5px] text-ink-2">{t("A manual status wins over automatic detection until it ends or you clear it")}</p>
          <StatusPicker current={me.activity} onSaved={(a) => { patchMember(me.user.id, (m) => ({ ...m, activity: a })); if (!a) void reload(); }} />
        </Card>
        <div className="min-w-0 space-y-4">
          <Card className="p-6">
            <h2 className="font-display text-[22px]">{t("Mood")}</h2>
            <div className="mt-4"><MoodPicker value={me.mood} onSaved={(mood) => patchMember(me.user.id, (m) => ({ ...m, mood }))} /></div>
          </Card>
          <Card className="p-6">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-2xl bg-bg-2"><MonitorDown className="size-5 text-ink-2" /></span>
              <div>
                <h2 className="text-[16px] font-bold tracking-tight">{t("Automatic detection")}</h2>
                <p className="text-[12.5px] text-ink-3">{t("Needs the Little Us desktop companion")}</p>
              </div>
            </div>
            <p className="mt-4 text-[13.5px] leading-relaxed text-ink-2">
              {t("A website can't see which apps you're running. The desktop companion (Windows, macOS, Linux) will show things like \"Playing Deadlock\" or \"Coding in VS Code\" without you lifting a finger. It's not released yet")}
            </p>
            <ul className="mt-4 space-y-2 text-[13px] text-ink-2">
              <li className="flex gap-2"><ShieldCheck className="size-4 shrink-0 text-[#6f9a69]" />{t("Only the app name and a category leave your computer. Never screenshots, keystrokes or browsing history")}</li>
              <li className="flex gap-2"><Pause className="size-4 shrink-0 text-ink-3" />{t("Pause any time from the tray icon")}</li>
              <li className="flex gap-2"><EyeOff className="size-4 shrink-0 text-ink-3" />{t("Hide specific apps from your person")}</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  );
}
