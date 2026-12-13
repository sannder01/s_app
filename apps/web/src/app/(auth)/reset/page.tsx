"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AuthShell, FormError } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { api, ApiRequestError } from "@/lib/api";
import { useT } from "@/lib/i18n";

function ResetForm() {
  const token = useSearchParams().get("token") ?? "";
  const t = useT();
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(token ? null : t("This reset link is incomplete. Request a new one"));
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (f.get("password") !== f.get("confirm")) { setError(t("Passwords don't match")); return; }
    setBusy(true); setError(null);
    try {
      await api.post("/api/auth/password/reset", { token, password: f.get("password") });
      setDone(true);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : t("Couldn't reset your password"));
    } finally { setBusy(false); }
  }

  if (done) return (
    <div className="space-y-5">
      <p className="rounded-2xl bg-surface p-5 text-[15px] shadow-soft">{t("Your password is updated. You were signed out everywhere for safety")}</p>
      <Link href="/login"><Button size="lg" className="w-full">{t("Sign in")}</Button></Link>
    </div>
  );
  return (
    <form method="post" onSubmit={onSubmit} className="space-y-4">
      <FormError message={error} />
      <Field label={t("New password")} name="password" type="password" autoComplete="new-password" minLength={8} required />
      <Field label={t("Repeat it")} name="confirm" type="password" autoComplete="new-password" minLength={8} required />
      <Button type="submit" size="lg" className="w-full" loading={busy} disabled={!token}>{t("Save new password")}</Button>
    </form>
  );
}

export default function ResetPage() {
  const t = useT();
  return <AuthShell title={t("Choose a new password")}><Suspense><ResetForm /></Suspense></AuthShell>;
}
