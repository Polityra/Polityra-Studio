
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthShell, Field, FormError } from "@/components/marketing/auth-shell";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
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
                  ? "An account with this email already exists."
                  : "Failed to create your account. Please try again.")
        );
        return;
      }

      router.push("/dashboard/customer");
      router.refresh();
    } catch (err) {
      console.error("Signup error:", err);
      setError(
        "Unable to connect to the server. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Start with an idea."
      description="Create your account and turn your first prompt into a project."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-cobalt hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <FormError message={error} />
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field id="name" label="Name">
          <Input
            id="name"
            placeholder="Your name"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </Field>

        <Field id="email" label="Email address">
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </Field>

        <Field id="password" label="Password" hint="At least 8 characters.">
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Create a password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              className="pr-11"
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              aria-pressed={showPassword}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition-colors hover:text-ink"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </Field>

        <Button type="submit" size="lg" loading={loading} className="w-full">
          {loading ? "Creating account..." : (<>Create account <ArrowRight className="h-4 w-4" /></>)}
        </Button>

        <p className="text-center text-xs leading-5 text-muted">
          By continuing you agree to the{" "}
          <Link href="/terms" className="underline underline-offset-2 hover:text-ink">Terms</Link> and{" "}
          <Link href="/privacy" className="underline underline-offset-2 hover:text-ink">Privacy policy</Link>.
        </p>
      </form>
    </AuthShell>
  );
}
