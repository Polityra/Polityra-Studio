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
import { useCustomerNavItems } from "@/components/layout/use-nav-items";
import { PromptComposer } from "@/components/marketing/prompt-composer";
import { TypingPlaceholder } from "@/components/marketing/typing-placeholder";
import { useLocale, useTexts } from "@/lib/i18n/provider";
import { localizedHref } from "@/lib/i18n/routes";
import { format } from "@/lib/i18n/texts";
import { useDashboardUser } from "@/components/dashboard/user-provider";

/** Sentinel for the 401 error, kept untranslated until it reaches the UI. */
const SESSION_EXPIRED = "__SESSION_EXPIRED__";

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
      throw new Error(SESSION_EXPIRED);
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

function getDisplayName(user: DashboardUser, fallback: string): string {
  return (
    user.displayName ||
    user.full_name ||
    user.fullName ||
    user.name ||
    user.email ||
    fallback
  );
}

export default function CustomerDashboardPage() {
  const initialUser = useDashboardUser();
  const [user, setUser] = React.useState<DashboardUser | null>(initialUser);
  const [error, setError] = React.useState<string | null>(null);

  const router = useRouter();
  const t = useTexts();
  const locale = useLocale();
  const sidebarItems = useCustomerNavItems();

  const quickLinks = [
    { label: t.dash.customerDashboard.quickNewProject, href: "", icon: Plus },
    { label: t.dash.customerDashboard.quickYourProjects, href: localizedHref("/projects", locale), icon: FolderGit2 },
    { label: t.dash.customerDashboard.quickDeployments, href: localizedHref("/deployments", locale), icon: Rocket },
    { label: t.dash.customerDashboard.quickDomains, href: localizedHref("/domains", locale), icon: Globe },
  ];

  const loadSession = React.useCallback(async () => {
    setError(null);

    try {
      // Verify the signed-in user before rendering the workspace.
      const userResponse = await fetchJson<unknown>("/api/auth/me");
      const me = extractUser(userResponse);

      if (!me.email) {
        router.replace(localizedHref("/login", locale));
        return;
      }

      const role = me.role?.toLowerCase();

      if (role === "admin") {
        router.replace(localizedHref("/dashboard/admin", locale));
        return;
      }

      if (role !== "customer") {
        setError(t.dash.customerDashboard.noPermission);
        return;
      }

      setUser(me);
    } catch (err) {
      const raw = err instanceof Error ? err.message : "";

      if (
        raw === SESSION_EXPIRED ||
        raw.toLowerCase().includes("unauthenticated") ||
        raw.toLowerCase().includes("invalid session")
      ) {
        setError(t.dash.customerDashboard.sessionExpired);
        router.replace(localizedHref("/login", locale));
        return;
      }

      setError(raw || t.dash.customerDashboard.loadFailed);
    }
  }, [router, t]);

  React.useEffect(() => {
    void loadSession();
  }, [loadSession]);

  const greetingName = user?.email
    ? getDisplayName(user, t.dash.customerDashboard.there).split(/\s+/)[0] ||
    t.dash.customerDashboard.there
    : t.dash.customerDashboard.there;


  return (
    <AppShell
      sidebarItems={sidebarItems}
      user={
        user?.email
          ? { name: getDisplayName(user, t.dash.common.account), email: user.email }
          : null
      }
      fullBleed
    >
      <section className="relative isolate flex min-h-screen w-full flex-1 flex-col items-center justify-center overflow-hidden bg-white px-6 py-20 text-center">

        {/* Background atmosphere */}
        <div aria-hidden="true" className="ovelora-hero absolute inset-0 -z-10">
          <span className="ovelora-wash" />
          <span className="ovelora-mountain ovelora-mountain-left" />
          <span className="ovelora-mountain ovelora-mountain-right" />
          <span className="ovelora-valley" />
        </div>

        {/* Clean white fade at the top */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 -z-10 h-1/3 bg-gradient-to-b from-white via-white/70 to-transparent"
        />

        {/* Eyebrow */}
        <p className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-line bg-white/70 px-3.5 py-1.5 text-[13px] font-medium text-ink backdrop-blur">
          <Sparkles className="h-3.5 w-3.5 text-cobalt" aria-hidden="true" />
          {t.dash.customerDashboard.eyebrow}
        </p>

        {/* Main heading */}
        <h1 className="animate-fade-up mt-5 max-w-3xl text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-ink [animation-delay:60ms] sm:text-6xl">
          {format(t.dash.customerDashboard.greeting, { name: greetingName })}
        </h1>

        {/* Subtitle */}
        <p className="animate-fade-up mt-4 max-w-xl text-base text-ink/70 [animation-delay:100ms] sm:text-lg">
          {t.dash.customerDashboard.subtitle}
        </p>

        {/* Prompt composer */}
        <div className="hero-prompt animate-fade-up mt-8 w-full max-w-[720px] [animation-delay:160ms]">
          <PromptComposer id="hero-composer" />
          <TypingPlaceholder targetId="hero-composer" />
        </div>


        {/* Quick links */}
        <div className="animate-fade-up mt-6 flex flex-wrap items-center justify-center gap-2 [animation-delay:200ms]">
          {quickLinks.map(({ label, href, icon: Icon }) => (
            <Link
              key={href || "new-project"}
              href={href}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/50 bg-white/30 px-3.5 py-1.5 text-[13px] font-medium text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.6),0_4px_16px_-6px_rgb(21_24_39/0.2)] backdrop-blur-xl backdrop-saturate-150 transition-colors hover:bg-white/50"
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {label}
            </Link>
          ))}
        </div>

        {/* Error message */}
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