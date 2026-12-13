"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import type { SessionView } from "@little-us/shared";
import { AuthShell, FormError } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { api, ApiRequestError } from "@/lib/api";
import { homeFor, useSession } from "@/lib/session";

function LoginForm() {
  const router = useRouter();
  const next = useSearchParams().get("next");
  const { setSession } = useSession();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true); setError(null);
    try {
      const s = await api.post<SessionView>("/api/auth/login", { email: f.get("email"), password: f.get("password") });
      setSession(s);
      router.replace(next && next.startsWith("/") ? next : homeFor(s));
    } catch (err) {
      setError(err instanceof ApiRequestError ? err.message : "Couldn't sign you in");
      setBusy(false);
    }
  }

  return (
    <form method="post" onSubmit={onSubmit} className="space-y-4">
      <FormError message={error} />
      <Field label="Email" name="email" type="email" autoComplete="email" required />
      <Field label="Password" name="password" type="password" autoComplete="current-password" required />
      <div className="flex justify-end">
        <Link href="/forgot" className="text-[13px] font-semibold text-ink-2 hover:text-ink">Forgot password?</Link>
      </div>
      <Button type="submit" size="lg" className="w-full" loading={busy}>Sign in</Button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <AuthShell title="Welcome back" subtitle="Your little world missed you" footer={<>New here? <Link className="font-semibold text-ink" href="/signup">Create an account</Link></>}>
      <Suspense><LoginForm /></Suspense>
    </AuthShell>
  );
}
