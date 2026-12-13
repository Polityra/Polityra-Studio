"use client";

import { useEffect, useState } from "react";
import { History, Loader2 } from "lucide-react";
import { AppShell, type NavItem } from "@/components/layout/app-shell";
import { Badge } from "@/components/ui/badge";
import { EmptyPanel, PageFrame, PANEL } from "@/components/layout/page-hero";
import { useSessionUser } from "@/lib/use-session-user";

const sidebarItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard/customer" },
  { label: "Projects", href: "/projects" },
  { label: "Deployments", href: "/deployments" },
  { label: "Domains", href: "/domains" },
  { label: "Settings", href: "/profile/customer/settings" },
];

type ActivityType = "generation" | "deployment" | "domain" | "project" | "account";

interface ActivityLog {
  id: string | number;
  action: string;
  date?: string;
  createdAt?: string;
  type?: ActivityType;
  resourceType?: string | null;
  resourceId?: string | number | null;
  projectSlug?: string | null;
}

interface ActivityResponse {
  data?: ActivityLog[];
  error?: {
    message?: string;
  };
}

const TYPE_BADGE: Record<ActivityType, "default" | "success" | "secondary" | "warning"> = {
  generation: "default",
  deployment: "success",
  domain: "secondary",
  project: "warning",
  account: "secondary",
};

function formatDate(value?: string) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export default function CustomerHistoryPage() {
  const sessionUser = useSessionUser();
  const [activity, setActivity] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadActivity() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch("/api/customer/activity", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
          signal: controller.signal,
        });

        const result: ActivityResponse = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error?.message ?? "Failed to load activity history.",
          );
        }

        setActivity(Array.isArray(result.data) ? result.data : []);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;

        setError(
          err instanceof Error
            ? err.message
            : "An unexpected error occurred.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadActivity();

    return () => controller.abort();
  }, []);

  return (
    <AppShell sidebarItems={sidebarItems} user={sessionUser} fullBleed>
      <PageFrame eyebrow="Your timeline" icon={History} title="Activity history" description="Track your recent actions.">
        {loading ? (
          <div className={`${PANEL} flex items-center justify-center gap-2 p-16 text-sm text-muted`}>
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading activity...
          </div>
        ) : error ? (
          <div role="alert" className="rounded-3xl bg-danger-soft px-6 py-8 text-center">
            <p className="text-sm text-danger">{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-4 rounded-full bg-surface px-4 py-2 text-sm font-medium text-ink shadow-panel"
            >
              Try again
            </button>
          </div>
        ) : activity.length === 0 ? (
          <EmptyPanel icon={History} title="No activity yet" description="No activity has been recorded yet." />
        ) : (
            <div className={`${PANEL} divide-y divide-line overflow-hidden`}>
              {activity.map((log) => {
                const type: ActivityType =
                  log.type && log.type in TYPE_BADGE
                    ? log.type
                    : "project";

                return (
                  <div
                    key={log.id}
                    className="flex flex-col gap-2 px-6 py-5 transition-colors hover:bg-canvas sm:flex-row sm:items-center sm:gap-4"
                  >
                    <div className="shrink-0">
                      <Badge variant={TYPE_BADGE[type]}>
                        {type}
                      </Badge>
                    </div>

                    <p className="min-w-0 flex-1 break-words text-sm text-ink">
                      {log.action.replace(/[._]/g, " ")}
                    </p>

                    {(log.projectSlug || (log.resourceType && log.resourceId)) && (
                      <span className="break-all font-mono text-xs text-muted">
                        {log.projectSlug || `${log.resourceType}:${log.resourceId}`}
                      </span>
                    )}

                    <span className="shrink-0 text-xs text-muted">
                      {formatDate(log.createdAt ?? log.date)}
                    </span>
                  </div>
                );
              })}
            </div>
        )}
      </PageFrame>
    </AppShell>
  );
}
