/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Eye, EyeOff, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AuthShell,
  Field,
  FormError,
} from "@/components/marketing/auth-shell";
import { useLocale, useTexts } from "@/lib/i18n/provider";
import { localizedHref } from "@/lib/i18n/routes";
import { readDraft } from "@/lib/project-draft";

type PasswordStrength = "weak" | "medium" | "strong";

function getPasswordStrength(password: string): {
  score: PasswordStrength | null;
  level: 0 | 1 | 2 | 3;
} {
  if (!password) return { score: null, level: 0 };

  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 2) return { score: "weak", level: 1 };
  if (score <= 4) return { score: "medium", level: 2 };
  return { score: "strong", level: 3 };
}

const strengthConfig: Record<
  PasswordStrength,
  { color: string; bar: string; label: string }
> = {
  weak: {
    color: "text-red-600",
    bar: "bg-red-500",
    label: "Weak",
  },
  medium: {
    color: "text-yellow-600",
    bar: "bg-yellow-500",
    label: "Medium",
  },
  strong: {
    color: "text-green-600",
    bar: "bg-green-500",
    label: "Strong",
  },
};

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [draftKept, setDraftKept] = useState(false);

  const router = useRouter();
  const locale = useLocale();
  const t = useTexts();

  useEffect(() => {
    setDraftKept(readDraft() !== null);
  }, []);

  const { score, level } = useMemo(
    () => getPasswordStrength(password),
    [password]
  );

  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword;
  const passwordsMismatch =
    confirmPassword.length > 0 && password !== confirmPassword;

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (password.length < 8) {
      setError(t.auth.signup.tooShort);
      return;
    }

    if (password !== confirmPassword) {
      setError(t.auth.signup.passwordMismatch);
      return;
    }

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: name.trim(),
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        const apiError = data?.error;

        setError(
          typeof apiError === "string"
            ? apiError
            : apiError?.message ||
            data?.message ||
            (response.status === 409
              ? t.auth.signup.emailExists
              : t.auth.signup.createFailed)
        );
        return;
      }

      router.push(localizedHref("/dashboard/customer", locale));
      router.refresh();
    } catch (err) {
      console.error("Signup error:", err);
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
        title={t.auth.signup.title}
        description={t.auth.signup.description}
        footer={
          <span className="text-xs text-muted">
            {t.auth.signup.haveAccount}{" "}
            <Link
              href={localizedHref("/login", locale)}
              className="font-medium text-ink transition-colors hover:text-cobalt"
            >
              {t.auth.login.submit}
            </Link>
          </span>
        }
      >
        <FormError message={error} />

        {draftKept && (
          <p className="mb-5 rounded-xl border border-lime/40 bg-lime-soft px-4 py-3 text-[13px] leading-6 text-ink">
            {t.auth.signup.promptKept}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field id="name" label={t.auth.signup.name}>
            <Input
              id="name"
              placeholder={t.auth.signup.namePlaceholder}
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="h-9 rounded-full px-3 text-xs placeholder:text-xs"
            />
          </Field>

          <Field id="email" label={t.auth.email}>
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-9 rounded-full px-3 text-xs placeholder:text-xs"
            />
          </Field>

          <Field
            id="password"
            label={t.auth.password}
            hint={t.auth.signup.passwordHint}
          >
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder={t.auth.signup.passwordPlaceholder}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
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

            {/* Password strength meter */}
            <div
              className={`overflow-hidden transition-all duration-300 ease-out ${score ? "mt-2 max-h-12 opacity-100" : "max-h-0 opacity-0"
                }`}
            >
              <div className="flex items-center gap-2">
                <div className="flex h-1 flex-1 gap-1">
                  {[1, 2, 3].map((segment) => (
                    <div
                      key={segment}
                      className="h-full flex-1 overflow-hidden rounded-full bg-black/10"
                    >
                      <div
                        className={`h-full rounded-full transition-all duration-500 ease-out ${score && segment <= level
                            ? `w-full ${strengthConfig[score].bar}`
                            : "w-0"
                          }`}
                        style={{ transitionDelay: `${segment * 75}ms` }}
                      />
                    </div>
                  ))}
                </div>

                <span
                  key={score ?? "none"}
                  className={`animate-[fadeIn_300ms_ease-out] text-[10px] font-medium ${score ? strengthConfig[score].color : "text-muted"
                    }`}
                >
                  {score ? strengthConfig[score].label : ""}
                </span>
              </div>
            </div>
          </Field>

          <Field id="confirmPassword" label={t.auth.signup.confirmPassword}>
            <div className="relative">
              <Input
                id="confirmPassword"
                type={showConfirm ? "text" : "password"}
                placeholder={t.auth.signup.passwordPlaceholder}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                aria-invalid={passwordsMismatch}
                className={`h-9 rounded-full px-3 pr-10 text-xs placeholder:text-xs transition-colors duration-300 ${passwordsMismatch
                    ? "border-red-500 focus-visible:ring-red-500"
                    : passwordsMatch
                      ? "border-green-500 focus-visible:ring-green-500"
                      : ""
                  }`}
              />

              <button
                type="button"
                onClick={() => setShowConfirm((value) => !value)}
                aria-label={
                  showConfirm ? t.auth.hidePassword : t.auth.showPassword
                }
                aria-pressed={showConfirm}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition-colors hover:text-ink"
              >
                {showConfirm ? (
                  <EyeOff className="h-3.5 w-3.5" />
                ) : (
                  <Eye className="h-3.5 w-3.5" />
                )}
              </button>
            </div>

            {/* Match indicator */}
            <div
              className={`flex items-center gap-1 overflow-hidden transition-all duration-300 ease-out ${passwordsMatch || passwordsMismatch
                  ? "mt-1.5 max-h-6 opacity-100"
                  : "max-h-0 opacity-0"
                }`}
            >
              {passwordsMatch ? (
                <>
                  <Check className="h-3 w-3 text-green-600" />
                  <span className="text-[10px] font-medium text-green-600">
                    {t.auth.signup.passwordsMatch}
                  </span>
                </>
              ) : (
                <>
                  <X className="h-3 w-3 text-red-500" />
                  <span className="text-[10px] font-medium text-red-500">
                    {t.auth.signup.passwordMismatch}
                  </span>
                </>
              )}
            </div>
          </Field>

          <Button
            type="submit"
            size="sm"
            loading={loading}
            className="h-9 w-full rounded-full border border-black bg-black px-4 text-xs font-medium text-white shadow-none transition-all hover:bg-black/80"
          >
            {loading ? (
              t.auth.signup.submitting
            ) : (
              <>
                {t.auth.signup.submit}
                <ArrowRight className="ml-1 h-3.5 w-3.5" />
              </>
            )}
          </Button>

          <p className="text-center text-[11px] leading-5 text-muted">
            {t.auth.signup.termsBefore}{" "}
            <Link
              href={localizedHref("/terms", locale)}
              className="underline underline-offset-2 transition-colors hover:text-ink"
            >
              {t.auth.signup.terms}
            </Link>{" "}
            {t.auth.signup.termsAnd}{" "}
            <Link
              href={localizedHref("/privacy", locale)}
              className="underline underline-offset-2 transition-colors hover:text-ink"
            >
              {t.auth.signup.privacy}
            </Link>
          </p>
        </form>
      </AuthShell>
    </div>
  );
}
