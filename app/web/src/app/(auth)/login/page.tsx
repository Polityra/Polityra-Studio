"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AuthShell,
  Field,
  FormError,
} from "@/components/marketing/auth-shell";
import { useLocale, useTexts } from "@/lib/i18n/provider";
import { localizedHref } from "@/lib/i18n/routes";
import { format } from "@/lib/i18n/texts";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const router = useRouter();
  const locale = useLocale();
  const t = useTexts();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
        cache: "no-store",
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const apiError = data?.error;

        setError(
          typeof apiError === "string"
            ? apiError
            : apiError?.message ||
            data?.message ||
            t.auth.invalidCredentials
        );
        return;
      }

      // Confirm the server recognizes the new session.
      const sessionResponse = await fetch("/api/auth/me", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
        headers: { Accept: "application/json" },
      });

      const sessionData = await sessionResponse.json().catch(() => null);

      if (!sessionResponse.ok) {
        console.error("Session verification failed:", {
          status: sessionResponse.status,
          response: sessionData,
        });

        setError(
          sessionResponse.status === 401 ||
            sessionResponse.status === 403
            ? t.auth.sessionMissing
            : format(t.auth.sessionVerifyStatus, {
              status: sessionResponse.status,
            })
        );
        return;
      }

      const user =
        sessionData?.user ??
        sessionData?.data?.user ??
        sessionData?.data;

      if (
        !user ||
        typeof user !== "object" ||
        (user.userId == null && user.id == null)
      ) {
        console.error("Invalid session response:", sessionData);
        setError(t.auth.sessionVerifyFailed);
        return;
      }

      router.replace(localizedHref("/dashboard/customer", locale));
      router.refresh();
    } catch (err) {
      console.error("Login error:", err);
      setError(t.auth.connection);
    } finally {
      setLoading(false);
    }
  }

  return (

    <div className="relative isolate min-h-screen w-full overflow-hidden">

      <div aria-hidden="true" className="ovelora-hero absolute inset-0 -z-10">
        <span className="ovelora-wash" />
        <span className="ovelora-mountain ovelora-mountain-left" />
        <span className="ovelora-mountain ovelora-mountain-right" />
        <span className="ovelora-valley" />
      </div>
        <AuthShell
          title={t.auth.login.title}
          description={t.auth.login.description}
          footer={
            <span className="text-xs text-muted">
              {t.auth.login.newToOvelora}{" "}
              <Link
                href={localizedHref("/signup", locale)}
                className="font-medium text-ink transition-colors hover:text-cobalt"
              >
                {t.auth.login.createAccount}
              </Link>
            </span>
          }
        >
          <FormError message={error} />

          <form onSubmit={handleSubmit} className="space-y-4">
            <Field id="email" label={t.auth.email}>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                aria-invalid={Boolean(error) || undefined}
                className="h-9 rounded-full px-3 text-xs placeholder:text-xs"
              />
            </Field>

            <Field id="password" label={t.auth.password}>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder={t.auth.login.passwordPlaceholder}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  aria-invalid={Boolean(error) || undefined}
                  className="h-9 rounded-full px-3 pr-10 text-xs placeholder:text-xs"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={
                    showPassword
                      ? t.auth.hidePassword
                      : t.auth.showPassword
                  }
                  aria-pressed={showPassword}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition-colors hover:text-ink"
                >
                  {showPassword ? (
                    <EyeOff className="h-3.5 w-3.5" />
                  ) : (
                    <Eye className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </Field>

            <Button
              type="submit"
              size="sm"
              loading={loading}
              className="h-9 w-full rounded-full border border-black bg-black px-4 text-xs font-medium text-white shadow-none transition-all hover:bg-black/80"
            >
              {loading ? (
                t.auth.login.submitting
              ) : (
                <>
                  {t.auth.login.submit}
                  <ArrowRight className="ml-1 h-3.5 w-3.5" />
                </>
              )}
            </Button>
          </form>
        </AuthShell>
    </div>
  );
}