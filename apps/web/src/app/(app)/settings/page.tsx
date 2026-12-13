"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Sun, Moon, Monitor, HeartCrack, Download, Trash2 } from "lucide-react";
import type { MeView, PrivacySettings } from "@little-us/shared";
import { Button } from "@/components/ui/button";
import { Card, Eyebrow } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Sheet } from "@/components/ui/sheet";
import { Toggle } from "@/components/ui/toggle";
import { Character } from "@/components/character/character";
import { api, ApiRequestError } from "@/lib/api";
import { useSession } from "@/lib/session";
import { useTheme, type ThemePref } from "@/lib/theme";
import { useToast } from "@/lib/toast";
import { CHARACTER_META } from "@/lib/characters";
import { cn } from "@/lib/cn";
import { InstallGuide, PushToggle } from "@/components/app/install-push";
import { LOCALES, useLocale, useT } from "@/lib/i18n";

function Section({ title, children, id }: { title: string; children: React.ReactNode; id?: string }) {
  return (
    <section id={id} className="grid gap-4 md:grid-cols-[220px_1fr]">
      <h2 className="pt-5 font-display text-[22px]">{title}</h2>
      <Card className="p-6">{children}</Card>
    </section>
  );
}

export default function SettingsPage() {
  const { session, refresh, setSession } = useSession();
  const router = useRouter();
  const toast = useToast();
  const theme = useTheme();
  const t = useT();
  const lang = useLocale();
  const [saving, setSaving] = useState(false);
  const [confirmLeave, setConfirmLeave] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const me = session!.user!;
  const partner = session!.partner;

  async function saveProfile(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setSaving(true);
    try {
      await api.patch<MeView>("/api/profile", { displayName: f.get("displayName"), bio: String(f.get("bio") ?? "").trim() || null });
      await refresh(); toast(t("Profile saved"));
    } catch (err) { toast(err instanceof ApiRequestError ? err.message : t("Couldn't save"), "error"); }
    finally { setSaving(false); }
  }

  async function setPrivacy(patch: Partial<PrivacySettings>) {
    try { await api.patch<MeView>("/api/profile/privacy", patch); await refresh(); }
    catch (err) { toast(err instanceof ApiRequestError ? err.message : t("Couldn't save"), "error"); }
  }

  async function logout() {
    await api.post("/api/auth/logout").catch(() => {});
    setSession({ user: null, couple: null, partner: null });
    router.replace("/login");
  }

  async function disconnect() {
    setLeaving(true);
    try { await api.del("/api/couple"); await refresh(); router.replace("/connect"); }
    catch (err) { toast(err instanceof ApiRequestError ? err.message : t("Couldn't disconnect"), "error"); setLeaving(false); }
  }

  const themes: { id: ThemePref; label: string; icon: typeof Sun }[] = [
    { id: "light", label: "Light", icon: Sun }, { id: "dark", label: "Dark", icon: Moon }, { id: "system", label: "System", icon: Monitor },
  ];

  return (
    <div className="space-y-8">
      <header>
        <Eyebrow>{t("Settings")}</Eyebrow>
        <h1 className="mt-1 font-display text-[36px] leading-tight tracking-tight">{t("Make it yours")}</h1>
      </header>

      <Section title={t("Profile")}>
        <form method="post" onSubmit={saveProfile} className="space-y-4">
          <Field label={t("Your name")} name="displayName" defaultValue={me.displayName} maxLength={40} required />
          <Field label={t("A line about you")} name="bio" defaultValue={me.bio ?? ""} maxLength={120} placeholder={t("Collector of tiny moments")} />
          <p className="px-1 text-[12.5px] text-ink-3">@{me.username} · {me.email}</p>
          <Button type="submit" loading={saving}>{t("Save")}</Button>
        </form>
      </Section>

      <Section title={t("Character")}>
        <div className="flex items-center gap-5">
          <div className="rounded-3xl" style={{ background: CHARACTER_META[me.character!].tint }}><Character kind={me.character!} accessory={me.accessory} size={120} /></div>
          <div>
            <p className="text-[17px] font-bold">{t(CHARACTER_META[me.character!].name)}</p>
            <p className="text-[13px] text-ink-2">{t(CHARACTER_META[me.character!].blurb)}</p>
            <Link href="/onboarding?next=/settings"><Button size="sm" variant="soft" className="mt-3">{t("Change character")}</Button></Link>
          </div>
        </div>
      </Section>

      <Section title={t("Appearance")}>
        <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label={t("Theme")}>
          {themes.map((th) => (
            <button key={th.id} role="radio" aria-checked={theme.pref === th.id} onClick={() => theme.set(th.id)}
              className={cn("flex flex-col items-center gap-2 rounded-2xl p-4 text-[13px] font-semibold transition-all", theme.pref === th.id ? "bg-ink text-bg" : "bg-bg-2 text-ink-2 hover:text-ink")}>
              <th.icon className="size-5" />{t(th.label)}
            </button>
          ))}
        </div>
      </Section>

      <Section title={t("Language")}>
        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={t("Language")}>
          {LOCALES.map((l) => (
            <button key={l.id} role="radio" aria-checked={lang.locale === l.id} onClick={() => lang.setLocale(l.id)}
              className={cn("rounded-2xl p-3.5 text-[14px] font-semibold transition-all", lang.locale === l.id ? "bg-ink text-bg" : "bg-bg-2 text-ink-2 hover:text-ink")}>
              {l.label}
            </button>
          ))}
        </div>
      </Section>

      <Section id="app" title={t("App & notifications")}>
        <InstallGuide />
        <div className="my-5 h-px bg-line" />
        <PushToggle />
      </Section>

      <Section title={t("Privacy")}>
        <div className="divide-y divide-line">
          <Toggle label={t("Share automatic activity")} description={t("When the desktop companion detects what you're doing")} checked={me.settings.shareAutoActivity} onChange={(v) => setPrivacy({ shareAutoActivity: v })} />
          <Toggle label={t("Hide when I'm online")} description={t("{name} will always see you as offline", { name: partner?.displayName ?? t("Your person") })} checked={me.settings.hideOnlineStatus} onChange={(v) => setPrivacy({ hideOnlineStatus: v })} />
          <Toggle label={t("Hide last seen")} checked={me.settings.hideLastSeen} onChange={(v) => setPrivacy({ hideLastSeen: v })} />
        </div>
      </Section>

      <Section title={t("Us")}>
        <p className="text-[14px] text-ink-2">{t("Connected with")} <span className="font-semibold text-ink">{partner?.displayName}</span>{session?.couple?.activatedAt && <> {t("since {date}", { date: new Date(session.couple.activatedAt).toLocaleDateString(t.locale) })}</>}</p>
        <Button variant="danger" className="mt-4" onClick={() => setConfirmLeave(true)}><HeartCrack className="size-4" />{t("Disconnect")}</Button>
      </Section>

      <Section title={t("Account")}>
        <div className="flex flex-wrap gap-2">
          <Button variant="soft" onClick={logout}><LogOut className="size-4" />{t("Sign out")}</Button>
          <Button variant="ghost" disabled title={t("Coming in a later update")}><Download className="size-4" />{t("Export my data")}</Button>
          <Button variant="ghost" disabled title={t("Coming in a later update")}><Trash2 className="size-4" />{t("Delete account")}</Button>
        </div>
        <p className="mt-3 text-[12.5px] text-ink-3">{t("Data export and account deletion are on the way")}</p>
      </Section>

      <Sheet open={confirmLeave} onClose={() => setConfirmLeave(false)} title={t("Disconnect?")}>
        <p className="text-[15px] leading-relaxed text-ink-2">{t("You and {name} will leave this little world. You'll stop seeing each other's activity and mood. You can connect again later with a new invite", { name: partner?.displayName ?? "" })}</p>
        <div className="mt-6 flex gap-2">
          <Button variant="soft" className="flex-1" onClick={() => setConfirmLeave(false)}>{t("Stay")}</Button>
          <Button variant="danger" className="flex-1" onClick={disconnect} loading={leaving}>{t("Disconnect")}</Button>
        </div>
      </Sheet>
    </div>
  );
}
