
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

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const router = useRouter();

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
            : apiError?.message || data?.message || "Invalid email or password."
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
          sessionResponse.status === 401 || sessionResponse.status === 403
            ? "Your login was accepted, but no valid session was found. Check your session cookie configuration."
            : `Unable to verify your session (HTTP ${sessionResponse.status}).`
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
        setError("Your session could not be verified. Please try again.");
        return;
      }

      router.replace("/dashboard/customer");
      router.refresh();
    } catch (err) {
      console.error("Login error:", err);
      setError(
        "Unable to connect to the server. Please check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthShell
      title="Welcome back."
      description="Log in to continue building."
      footer={
        <>
          New to Polityra?{" "}
          <Link href="/signup" className="font-medium text-cobalt hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <FormError message={error} />
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field id="email" label="Email address">
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            aria-invalid={Boolean(error) || undefined}
          />
        </Field>

        <Field id="password" label="Password">
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              aria-invalid={Boolean(error) || undefined}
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
          {loading ? "Logging in..." : (<>Log in <ArrowRight className="h-4 w-4" /></>)}
        </Button>
      </form>
    </AuthShell>
  );
}
