"use client";
import Link from "next/link";
import { useState } from "react";
import { AuthShell, FormError } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { api, ApiRequestError } from "@/lib/api";
import { useT } from "@/lib/i18n";

export default function ForgotPage() {
  const t = useT();
  const [sent, setSent] = useState(false);
  const [devUrl, setDevUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      const r = await api.post<{ ok: true; devResetUrl?: string }>("/api/auth/password/forgot", { email: new FormData(e.currentTarget).get("email") });
      setSent(true); setDevUrl(r.devResetUrl ?? null);
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : t("Something went wrong"));
    } finally { setBusy(false); }
  }

  return (
    <AuthShell title={t("Forgot your password?")} subtitle={t("We'll send a link to reset it")} footer={<Link className="font-semibold text-ink" href="/login">{t("Back to sign in")}</Link>}>
      {sent ? (
        <div className="space-y-4">
          <p className="rounded-2xl bg-surface p-5 text-[15px] leading-relaxed shadow-soft">{t("If an account exists for that email, a reset link is on its way. It works for one hour")}</p>
          {devUrl && (
            <p className="rounded-2xl bg-bg-2 p-4 text-[13px] text-ink-2">
              {t("Development mode, no email provider set up yet:")} <Link className="break-all font-semibold text-ink underline" href={devUrl.replace(/^https?:\/\/[^/]+/, "")}>{t("open reset link")}</Link>
            </p>
          )}
        </div>
      ) : (
        <form method="post" onSubmit={onSubmit} className="space-y-4">
          <FormError message={error} />
          <Field label={t("Email")} name="email" type="email" autoComplete="email" required />
          <Button type="submit" size="lg" className="w-full" loading={busy}>{t("Send reset link")}</Button>
        </form>
      )}
    </AuthShell>
  );
}
