"use client";
import { Monitor, Smartphone, Globe, Wand2, Hand } from "lucide-react";
import type { MemberState } from "@little-us/shared";
import { Card } from "@/components/ui/card";
import { ACTIVITY_META } from "@/lib/activities";
import { durationSince, timeAgo } from "@/lib/time";
import { cn } from "@/lib/cn";

const DEVICE = { desktop: { icon: Monitor, label: "Computer" }, mobile: { icon: Smartphone, label: "Phone" }, web: { icon: Globe, label: "Browser" } };

export function MemberCard({ m, isMe, action }: { m: MemberState; isMe?: boolean; action?: React.ReactNode }) {
  const a = m.activity;
  const meta = a ? ACTIVITY_META[a.kind] : null;
  const dev = m.presence.device ? DEVICE[m.presence.device] : null;
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <p className="text-[13px] font-semibold text-ink-2">{isMe ? "You" : m.user.displayName}</p>
        <span className={cn("flex items-center gap-1.5 text-[12px] font-semibold", m.presence.online ? "text-[#5f9159]" : "text-ink-3")}>
          <span className={cn("size-1.5 rounded-full", m.presence.online ? "bg-[#7fb07a]" : "bg-ink-3")} />
          {m.presence.online ? "Online" : m.presence.lastSeenAt ? `Seen ${timeAgo(m.presence.lastSeenAt)}` : "Offline"}
        </span>
      </div>
      <div className="mt-3 flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl" style={{ background: meta?.tone ?? "var(--bg-2)" }}>
          {meta ? <meta.icon className="size-5 text-ink" /> : <span className="size-2 rounded-full bg-ink-3" />}
        </span>
        <div className="min-w-0">
          <p className="truncate text-[17px] font-bold tracking-tight">{a ? a.label : isMe ? "No status yet" : "Nothing shared right now"}</p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[12.5px] text-ink-2">
            {a && <span>{durationSince(a.startedAt)}</span>}
            {a && (
              <span className="inline-flex items-center gap-1">
                {a.source === "auto" ? <Wand2 className="size-3" /> : <Hand className="size-3" />}
                {a.source === "auto" ? "Detected automatically" : "Set by hand"}
              </span>
            )}
            {a?.expiresAt && <span>until {new Date(a.expiresAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>}
          </p>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-between">
        {dev ? <span className="inline-flex items-center gap-1.5 text-[12px] text-ink-3"><dev.icon className="size-3.5" />{dev.label}</span> : <span />}
        {action}
      </div>
    </Card>
  );
}
