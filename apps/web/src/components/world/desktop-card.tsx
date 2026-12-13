"use client";
import { useCallback, useEffect, useState } from "react";
import { Download, EyeOff, Monitor, Pause, ShieldCheck, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { api, ApiRequestError } from "@/lib/api";
import { useT } from "@/lib/i18n";
import { useToast } from "@/lib/toast";
import { timeAgo } from "@/lib/time";

interface DeviceRow { id: string; name: string; platform: string | null; lastSeenAt: string | null }

/** Desktop companion: download, how it works, connected computers. */
export function DesktopCard() {
  const t = useT();
  const toast = useToast();
  const [devices, setDevices] = useState<DeviceRow[] | null>(null);
  const load = useCallback(() => api.get<DeviceRow[]>("/api/devices").then(setDevices).catch(() => setDevices([])), []);
  useEffect(() => { void load(); }, [load]);

  async function remove(id: string) {
    try { await api.del(`/api/devices/${id}`); await load(); toast(t("Computer disconnected")); }
    catch (e) { toast(e instanceof ApiRequestError ? e.message : t("Something went wrong"), "error"); }
  }

  return (
    <Card className="p-6">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-2xl bg-bg-2"><Monitor className="size-5 text-ink-2" /></span>
        <div>
          <h2 className="text-[16px] font-bold tracking-tight">{t("Automatic detection")}</h2>
          <p className="text-[12.5px] text-ink-3">{t("Little Us for Windows")}</p>
        </div>
      </div>
      <p className="mt-4 text-[13.5px] leading-relaxed text-ink-2">
        {t("A small app that sits in the tray and shows things like \"Playing Deadlock\" or \"Coding in VS Code\" without you lifting a finger")}
      </p>

      {devices && devices.length > 0 && (
        <ul className="mt-4 space-y-2">
          {devices.map((d) => (
            <li key={d.id} className="flex items-center gap-3 rounded-2xl bg-bg-2 px-3.5 py-2.5">
              <Monitor className="size-4 shrink-0 text-ink-3" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13.5px] font-semibold">{d.name}</p>
                <p className="text-[12px] text-ink-3">{d.lastSeenAt ? t("Active {when}", { when: timeAgo(t, d.lastSeenAt) }) : t("Not active yet")}</p>
              </div>
              <button onClick={() => remove(d.id)} className="grid size-8 place-items-center rounded-full text-ink-3 hover:bg-ink/5 hover:text-ink" aria-label={t("Disconnect {name}", { name: d.name })}>
                <X className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <a href="/download/LittleUs.exe" download className="mt-4 block">
        <Button className="w-full"><Download className="size-4" />{devices?.length ? t("Download again") : t("Download for Windows")}</Button>
      </a>
      <ol className="mt-3 list-decimal space-y-1 pl-5 text-[12.5px] leading-relaxed text-ink-3">
        <li>{t("Run LittleUs.exe. If Windows warns you, press \"More info\" → \"Run anyway\": the app isn't signed yet")}</li>
        <li>{t("It opens this site with a code. Press \"Connect\"")}</li>
        <li>{t("Done. Pause or quit from the tray icon next to the clock")}</li>
      </ol>

      <ul className="mt-4 space-y-2 text-[13px] text-ink-2">
        <li className="flex gap-2"><ShieldCheck className="size-4 shrink-0 text-[#6f9a69]" />{t("Only the app name and a category leave your computer. Never screenshots, keystrokes or browsing history")}</li>
        <li className="flex gap-2"><Pause className="size-4 shrink-0 text-ink-3" />{t("Pause any time from the tray icon")}</li>
        <li className="flex gap-2"><EyeOff className="size-4 shrink-0 text-ink-3" />{t("Turn off \"Share automatic activity\" in settings to keep it to yourself")}</li>
      </ul>
    </Card>
  );
}
