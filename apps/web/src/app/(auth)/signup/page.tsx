"use client";
import Link from "next/link";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import type { SessionView } from "@little-us/shared";
import { AuthShell, FormError } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { api, ApiRequestError } from "@/lib/api";
import { useSession } from "@/lib/session";
import { useT } from "@/lib/i18n";

function SignupForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const { setSession } = useSession();
  const t = useT();
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true); setError(null); setFields({});
    try {
      const s = await api.post<SessionView>("/api/auth/signup", {
        displayName: f.get("displayName"),
        username: String(f.get("username") ?? "").toLowerCase(),
        email: f.get("email"),
        password: f.get("password"),
      });
      setSession(s);
      router.replace(`/onboarding${next ? `?next=${encodeURIComponent(next)}` : ""}`);
    } catch (err) {
      if (err instanceof ApiRequestError) { setError(err.fields ? null : err.message); setFields(err.fields ?? {}); }
      else setError(t("Couldn't create your account"));
      setBusy(false);
    }
  }

  return (
    <form method="post" onSubmit={onSubmit} className="space-y-4">
      <FormError message={error} />
      <Field label={t("Your name")} name="displayName" autoComplete="given-name" required maxLength={40} error={fields.displayName} placeholder={t("What should they call you?")} />
      <Field label={t("Username")} name="username" autoComplete="username" required minLength={3} maxLength={20} pattern="[a-zA-Z0-9_]+" error={fields.username} hint={t("Letters, numbers and _")} />
      <Field label={t("Email")} name="email" type="email" autoComplete="email" required error={fields.email} />
      <Field label={t("Password")} name="password" type="password" autoComplete="new-password" required minLength={8} error={fields.password} hint={t("At least 8 characters")} />
      <Button type="submit" size="lg" className="w-full" loading={busy}>{t("Create account")}</Button>
    </form>
  );
}

export default function SignupPage() {
  const t = useT();
  return (
    <AuthShell title={t("Make a little world")} subtitle={t("It takes a minute. Then you invite your person")} footer={<>{t("Already have an account?")} <Link className="font-semibold text-ink" href="/login">{t("Sign in")}</Link></>}>
      <Suspense><SignupForm /></Suspense>
    </AuthShell>
  );
}
