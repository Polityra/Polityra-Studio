/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import * as React from "react";
import Link from "next/link";
import {
  Plus,
  FolderGit2,
  Rocket,
  Globe,
  Sparkles,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { type NavItem } from "@/components/layout/sidebar-nav";
import { PromptComposer } from "@/components/marketing/prompt-composer";
import { TypingPlaceholder } from "@/components/marketing/typing-placeholder";

const sidebarItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard/customer" },
  { label: "Projects", href: "/projects" },
  { label: "Deployments", href: "/deployments" },
  { label: "Domains", href: "/domains" },
  { label: "Settings", href: "/profile/customer/settings" },
];

type DashboardUser = {
  id?: string | number;
  userId?: string | number;
  name?: string | null;
  displayName?: string | null;
  full_name?: string | null;
  fullName?: string | null;
  email?: string | null;
  role?: string | null;
  status?: string | null;
  plan?: string | null;
  subscription?: {
    plan?: string | null;
    name?: string | null;
  } | null;
};

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Your session has expired. Please sign in again.");
    }

    const body = await response.text().catch(() => "");

    throw new Error(
      `Request failed (${response.status}) for ${url}${body ? `: ${body.slice(0, 180)}` : ""}`,
    );
  }

  return response.json() as Promise<T>;
}

function extractUser(response: unknown): DashboardUser {
  if (
    response &&
    typeof response === "object" &&
    "data" in response &&
    response.data &&
    typeof response.data === "object"
  ) {
    return response.data as DashboardUser;
  }

  return (response ?? {}) as DashboardUser;
}

function getDisplayName(user: DashboardUser): string {
  return (
    user.displayName ||
    user.full_name ||
    user.fullName ||
    user.name ||
    user.email ||
    "Account"
  );
}

const QUICK_LINKS = [
  { label: "New project", href: "/projects/new", icon: Plus },
  { label: "Your projects", href: "/projects", icon: FolderGit2 },
  { label: "Deployments", href: "/deployments", icon: Rocket },
  { label: "Domains", href: "/domains", icon: Globe },
];

export default function CustomerDashboardPage() {
  const [user, setUser] = React.useState<DashboardUser | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const router = useRouter();

  const loadSession = React.useCallback(async () => {
    setError(null);

    try {
      // Verify the signed-in user before rendering the workspace.
      const userResponse = await fetchJson<unknown>("/api/auth/me");
      const me = extractUser(userResponse);

      if (!me.email) {
        router.replace("/login");
        return;
      }

      const role = me.role?.toLowerCase();

      if (role === "admin") {
        router.replace("/dashboard/admin");
        return;
      }

      if (role !== "customer") {
        setError(
          "Your account does not have permission to access this dashboard.",
        );
        return;
      }

      setUser(me);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to load your dashboard.";

      setError(message);

      if (
        message.toLowerCase().includes("session has expired") ||
        message.toLowerCase().includes("unauthenticated") ||
        message.toLowerCase().includes("invalid session")
      ) {
        router.replace("/login");
      }
    }
  }, [router]);

  React.useEffect(() => {
    void loadSession();
  }, [loadSession]);

  const greetingName = user?.email
    ? getDisplayName(user).split(/\s+/)[0] || "there"
    : "there";

  return (
    <AppShell
      sidebarItems={sidebarItems}
      user={
        user?.email
          ? { name: getDisplayName(user), email: user.email }
          : null
      }
      fullBleed
    >
      {/* Hero: the whole viewport is the atmosphere, greeting and composer. */}
      <section className="relative isolate flex min-h-screen w-full flex-1 flex-col items-center justify-center overflow-hidden px-6 py-20 text-center">
        <div
          aria-hidden="true"
          className="hero-atmosphere absolute inset-0 -z-10"
        />

        <p className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3.5 py-1.5 text-[13px] font-medium text-ink backdrop-blur">
          <Sparkles className="h-3.5 w-3.5 text-cobalt" aria-hidden="true" />
          Your AI website workspace
        </p>

        <h1 className="animate-fade-up mt-5 max-w-2xl text-[2.25rem] font-semibold leading-[1.05] tracking-[-0.035em] text-ink [animation-delay:60ms] sm:text-[3rem]">
          Let&apos;s build something, {greetingName}
        </h1>

       <div className="hero-prompt animate-fade-up mt-10 w-full max-w-[720px] [animation-delay:160ms]">
          <PromptComposer id="hero-composer" />
          <TypingPlaceholder targetId="hero-composer" />
        </div>

        <div className="animate-fade-up mt-6 flex flex-wrap items-center justify-center gap-2 [animation-delay:180ms]">
          {QUICK_LINKS.map(({ label, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
className="inline-flex items-center gap-1.5 rounded-full bg-white/30 px-3.5 py-1.5 text-[13px] font-medium text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.6),0_4px_16px_-6px_rgb(21_24_39/0.2)] backdrop-blur-xl backdrop-saturate-150 transition-colors hover:bg-white/50"
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {label}
            </Link>
          ))}
        </div>

        {error && (
          <p
            role="alert"
            className="animate-fade-up mt-6 max-w-md rounded-2xl bg-danger-soft px-4 py-3 text-sm text-danger"
          >
            {error}
          </p>
        )}
      </section>
    </AppShell>
  );
}
