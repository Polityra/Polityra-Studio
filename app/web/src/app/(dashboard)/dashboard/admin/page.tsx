/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  FolderGit2,
  Shield,
  Users,
  DollarSign,
  Loader2,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { AppShell } from "@/components/layout/app-shell";
import { useAdminNavItems } from "@/components/layout/use-nav-items";
import { PageHeader } from "@/components/layout/types";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocale, useTexts } from "@/lib/i18n/provider";
import { localizedHref } from "@/lib/i18n/routes";

interface AdminUser {
  userId?: number | string;
  id?: number | string;
  email: string;
  displayName?: string | null;
  name?: string | null;
  role: string;
  status?: string;
}

interface AdminStats {
  totalUsers: number;
  totalProjects: number;
  activeSubscriptions: number;
  revenueThisMonth: number;
}

interface Activity {
  id: string | number;
  message: string;
  createdAt?: string;
  timeAgo?: string;
}

const emptyStats: AdminStats = {
  totalUsers: 0,
  totalProjects: 0,
  activeSubscriptions: 0,
  revenueThisMonth: 0,
};

async function apiGet(path: string) {
  const response = await fetch(path, {
    method: "GET",
    credentials: "include",
    cache: "no-store",
    headers: { Accept: "application/json" },
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result?.error?.message ||
      result?.message ||
      `Request failed (${response.status}).`,
    );
  }

  return result;
}

function unwrapData(result: any): any {
  return result?.data ?? result;
}

function extractUser(result: any): AdminUser {
  const user = unwrapData(result)?.user ?? unwrapData(result);

  if (!user || typeof user.email !== "string") {
    throw new Error("Could not verify your account.");
  }

  return user as AdminUser;
}

function extractStats(result: any): AdminStats {
  const value = unwrapData(result)?.stats ?? unwrapData(result) ?? {};

  return {
    totalUsers: Number(value.totalUsers ?? value.total_users ?? 0),
    totalProjects: Number(value.totalProjects ?? value.total_projects ?? 0),
    activeSubscriptions: Number(
      value.activeSubscriptions ?? value.active_subscriptions ?? 0,
    ),
    revenueThisMonth: Number(
      value.revenueThisMonth ??
      value.revenue_this_month ??
      value.revenueMTD ??
      value.revenue_mtd ??
      0,
    ),
  };
}

function extractActivity(result: any, activityRecorded: string): Activity[] {
  const value = unwrapData(result);
  const items = Array.isArray(value)
    ? value
    : value?.activity ?? value?.activities ?? value?.items ?? [];

  if (!Array.isArray(items)) return [];

  return items.map((item: any, index: number) => ({
    id: item.id ?? item.eventId ?? index,
    message:
      item.message ??
      item.description ??
      ([
        item.actor,
        typeof item.action === "string"
          ? item.action.replace(/[._]/g, " ")
          : null,
        item.resource ? `(${item.resource})` : null,
      ]
        .filter(Boolean)
        .join(" ") || activityRecorded),
    createdAt: item.createdAt ?? item.created_at,
    timeAgo: item.timeAgo ?? item.time_ago,
  }));
}

function formatTime(activity: Activity, locale: string, recent: string) {
  if (activity.timeAgo) return activity.timeAgo;
  if (!activity.createdAt) return recent;

  const date = new Date(activity.createdAt);
  if (Number.isNaN(date.getTime())) return recent;

  return date.toLocaleDateString(locale);
}

function formatRevenue(value: number, locale: string) {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(value);
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const t = useTexts();
  const locale = useLocale();
  const sidebarItems = useAdminNavItems();

  const [user, setUser] = useState<AdminUser | null>(null);
  const [stats, setStats] = useState<AdminStats>(emptyStats);
  const [activity, setActivity] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [error, setError] = useState("");

  const loadDashboardData = useCallback(async () => {
    setDataLoading(true);
    setError("");

    try {
      const [statsResult, activityResult] = await Promise.all([
        apiGet("/api/admin/stats"),
        apiGet("/api/admin/activity"),
      ]);

      setStats(extractStats(statsResult));
      setActivity(extractActivity(activityResult, t.dash.adminDashboard.activityRecorded));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t.dash.adminDashboard.loadFailed,
      );
    } finally {
      setDataLoading(false);
    }
  }, [t]);

  useEffect(() => {
    let cancelled = false;

    async function verifyAdmin() {
      try {
        const result = await apiGet("/api/auth/me");
        const account = extractUser(result);

        if (cancelled) return;

        if (account.role?.toLowerCase() !== "admin") {
          router.replace(localizedHref("/dashboard/customer", locale));
          return;
        }

        setUser(account);

        // Load admin-only data only after the role check succeeds.
        const [statsResult, activityResult] = await Promise.all([
          apiGet("/api/admin/stats"),
          apiGet("/api/admin/activity"),
        ]);

        if (cancelled) return;

        setStats(extractStats(statsResult));
        setActivity(extractActivity(activityResult, t.dash.adminDashboard.activityRecorded));
      } catch {
        if (cancelled) return;

        // An unauthenticated or unverifiable session must not see the dashboard.
        router.replace(localizedHref("/login", locale));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void verifyAdmin();

    return () => {
      cancelled = true;
    };
  }, [router]);

  const statCards = [
    {
      label: t.dash.adminDashboard.totalUsers,
      value: stats.totalUsers.toLocaleString(locale),
      icon: <Users className="h-5 w-5" />,
    },
    {
      label: t.dash.adminDashboard.totalProjects,
      value: stats.totalProjects.toLocaleString(locale),
      icon: <FolderGit2 className="h-5 w-5" />,
    },
    {
      label: t.dash.adminDashboard.activeSubscriptions,
      value: stats.activeSubscriptions.toLocaleString(locale),
      icon: <Shield className="h-5 w-5" />,
    },
    {
      label: t.dash.adminDashboard.revenueMtd,
      value: formatRevenue(stats.revenueThisMonth, locale),
      icon: <DollarSign className="h-5 w-5" />,
    },
  ];


  if (loading || !user) {
    return (
      <AppShell
        sidebarItems={sidebarItems}
        user={{ name: t.dash.common.loading, email: "" }}
      >
        <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-cobalt/20 bg-cobalt-50">
            <Loader2 className="h-5 w-5 animate-spin text-cobalt" />
          </div>
          <p className="text-sm text-muted">
            {t.dash.adminDashboard.verifying}
          </p>
        </div>
      </AppShell>
    );
  }


  return (

    <AppShell
      sidebarItems={sidebarItems}
      user={{
        name: user.displayName || user.name || t.dash.adminDashboard.administrator,
        email: user.email,
      }}
    >
      <div className="space-y-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <PageHeader
            title={t.dash.adminDashboard.title}
            description={t.dash.adminDashboard.description}
          />

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void loadDashboardData()}
            disabled={dataLoading}
            className="gap-2"
          >
            {dataLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            {t.dash.adminDashboard.refresh}
          </Button>
        </div>

        {error && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-2xl bg-danger-soft p-5 text-sm text-danger"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="font-medium text-danger">
                {t.dash.adminDashboard.statsFailedTitle}
              </p>
              <p className="mt-1 leading-6">{error}</p>
            </div>
          </div>
        )}

        <section>
          <div className="mb-4">
            <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
              {t.dash.adminDashboard.platformOverview}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statCards.map((stat) => (
              <Card
                key={stat.label}
                className="shadow-panel transition-all duration-200 hover:border-cobalt/30 hover:shadow-composer"
              >
                <CardContent className="flex items-center justify-between gap-4 p-5">
                  <div className="min-w-0">
                    <p className="text-sm text-muted">{stat.label}</p>
                    <p className="mt-2 truncate text-2xl font-semibold tracking-tight text-ink">
                      {stat.value}
                    </p>
                  </div>

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cobalt-50 text-cobalt">
                    {stat.icon}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <section>
          <Card className="shadow-panel">
            <CardContent className="p-5 sm:p-6">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold tracking-tight text-ink">
                    {t.dash.adminDashboard.recentActivity}
                  </h2>
                  <p className="mt-1 text-sm text-muted">
                    {t.dash.adminDashboard.latestEvents}
                  </p>
                </div>

                <Link
                  href={localizedHref("/profile/admin/history", locale)}
                  className="rounded-full border border-line bg-canvas px-3 py-1.5 text-xs text-muted transition-colors hover:border-cobalt/40 hover:text-cobalt"
                >
                  {t.dash.adminDashboard.viewAuditLog}
                </Link>
              </div>

              {activity.length === 0 ? (
                <div className="rounded-xl border border-dashed border-line-strong px-5 py-12 text-center">
                  <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-cobalt-50 text-cobalt">
                    <RefreshCw className="h-4 w-4 text-muted" />
                  </div>
                  <p className="text-sm text-muted">
                    {t.dash.adminDashboard.noActivity}
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-line">
                  {activity.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col gap-2 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-cobalt ring-4 ring-cobalt/10" />
                        <span className="text-sm leading-6 text-ink/80">
                          {item.message}
                        </span>
                      </div>

                      <span className="shrink-0 pl-5 text-xs text-muted sm:pl-0">
                        {formatTime(item, locale, t.dash.adminDashboard.recent)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </AppShell>

  );
}
