"use client";
import { Card, Eyebrow, Skeleton } from "@/components/ui/card";
import { MemberCard } from "@/components/world/member-card";
import { MoodPicker, StatusPicker } from "@/components/world/status-sheet";
import { useWorld } from "@/components/world/use-world";
import { DesktopCard } from "@/components/world/desktop-card";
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
          <DesktopCard />
        </div>
      </div>
    </div>
  );
}
