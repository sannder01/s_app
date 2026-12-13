"use client";
import { useEffect, useState } from "react";
import { PenLine, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, Eyebrow, Skeleton } from "@/components/ui/card";
import { Stage } from "@/components/world/stage";
import { MemberCard } from "@/components/world/member-card";
import { InteractionBar } from "@/components/world/interaction-bar";
import { Moments } from "@/components/world/moments";
import { MoodPicker, StatusSheet } from "@/components/world/status-sheet";
import { useWorld } from "@/components/world/use-world";
import { formatMinutes } from "@/lib/time";

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? "Still up" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
}

export default function WorldPage() {
  const { world, error, reload, patchMember, incoming } = useWorld();
  const [statusOpen, setStatusOpen] = useState(false);
  const [reacting, setReacting] = useState<string | null>(null);
  const [, tick] = useState(0);
  useEffect(() => { const t = setInterval(() => tick((x) => x + 1), 30_000); return () => clearInterval(t); }, []);

  const meId = world?.me.user.id;
  const partnerId = world?.partner.user.id;
  useEffect(() => {
    if (!incoming || !meId || !partnerId) return;
    // the receiver's character hops
    setReacting(incoming.fromUserId === meId ? partnerId : meId);
    const t = setTimeout(() => setReacting(null), 700);
    return () => clearTimeout(t);
  }, [incoming, meId, partnerId]);

  if (error && !world) {
    return (
      <Card className="mx-auto mt-10 max-w-md p-8 text-center">
        <p className="font-display text-2xl">Your world didn't load</p>
        <p className="mt-2 text-[14px] text-ink-2">{error}</p>
        <Button variant="soft" className="mt-5" onClick={reload}><RefreshCw className="size-4" />Try again</Button>
      </Card>
    );
  }
  if (!world) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-9 w-72" />
        <Skeleton className="h-[380px] w-full rounded-[36px]" />
        <div className="grid gap-4 md:grid-cols-2"><Skeleton className="h-40" /><Skeleton className="h-40" /></div>
      </div>
    );
  }

  const { me, partner, stats, moments } = world;
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Eyebrow>Our world</Eyebrow>
          <h1 className="mt-1 font-display text-[34px] leading-tight tracking-tight sm:text-[40px]">
            {greeting()}, <span className="italic text-rose-ink">{me.user.displayName}</span>
          </h1>
        </div>
        <div className="flex gap-5 text-[13px] text-ink-2">
          <p><span className="font-bold text-ink">{stats.daysTogether}</span> {stats.daysTogether === 1 ? "day" : "days"} in your world</p>
          {stats.togetherMinutesToday > 0 && <p><span className="font-bold text-ink">{formatMinutes(stats.togetherMinutesToday)}</span> together today</p>}
        </div>
      </header>

      <Stage me={me} partner={partner} reacting={reacting} />

      <div className="grid gap-4 lg:grid-cols-[1fr_1fr_1.1fr]">
        <MemberCard m={me} isMe action={<Button size="sm" variant="soft" onClick={() => setStatusOpen(true)}><PenLine className="size-3.5" />Set status</Button>} />
        <MemberCard m={partner} />
        <Card className="p-5">
          <p className="text-[13px] font-semibold text-ink-2">Send {partner.user.displayName} something small</p>
          <div className="mt-3"><InteractionBar partnerName={partner.user.displayName} /></div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <Card className="p-5">
          <div className="mb-3 flex items-baseline justify-between">
            <h2 className="font-display text-[22px]">Your little moments</h2>
            {stats.interactionsToday > 0 && <span className="text-[12px] text-ink-3">{stats.interactionsToday} today</span>}
          </div>
          <Moments items={moments} />
        </Card>
        <Card className="p-5">
          <h2 className="font-display text-[22px]">How are you feeling?</h2>
          <p className="mb-4 mt-1 text-[13.5px] text-ink-2">{partner.user.displayName} will see it next to your character</p>
          <MoodPicker value={me.mood} onSaved={(mood) => patchMember(me.user.id, (m) => ({ ...m, mood, moodUpdatedAt: new Date().toISOString() }))} />
        </Card>
      </div>

      <StatusSheet open={statusOpen} onClose={() => setStatusOpen(false)} current={me.activity}
        onSaved={(a) => { patchMember(me.user.id, (m) => ({ ...m, activity: a })); if (!a) void reload(); }} />
    </div>
  );
}
