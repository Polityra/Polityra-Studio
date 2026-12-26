"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { useAdminNavItems } from "@/components/layout/use-nav-items";
import { PageHeader } from "@/components/layout/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLocale, useTexts } from "@/lib/i18n/provider";

interface AuditLog {
  id: number | string;
  action: string;
  createdAt: string;
  actor?: string | null;
  resource?: string | null;
  resourceType?: string | null;
  resourceId?: string | number | null;
}

interface ActivityResponse {
  data?: AuditLog[];
  error?: {
    message?: string;
  };
}

function formatDate(value: string, locale: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value || "—";
  }

  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export default function AdminHistoryPage() {
  const t = useTexts();
  const locale = useLocale();
  const sidebarItems = useAdminNavItems();

  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadActivity() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch("/api/admin/activity", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
          signal: controller.signal,
        });

        const result: ActivityResponse = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error?.message ?? t.dash.adminHistory.loadFailed,
          );
        }

        setLogs(Array.isArray(result.data) ? result.data : []);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : t.dash.adminHistory.loadFailed,
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadActivity();

    return () => controller.abort();
  }, [t]);

  return (
    <AppShell
      sidebarItems={sidebarItems}
      user={{ name: "Admin", email: "admin@cms.app" }}
    >
      <PageHeader
        title={t.dash.adminHistory.title}
        description={t.dash.adminHistory.description}
      />

      <Card className="overflow-hidden shadow-panel">
        <CardContent className="p-0">
          {loading ? (
            <div className="px-6 py-12 text-center text-sm text-muted">
              {t.dash.adminHistory.loading}
            </div>
          ) : error ? (
            <div className="px-6 py-8 text-center">
              <p className="text-sm text-danger">
                {error}
              </p>

              <button
                type="button"
                onClick={() => window.location.reload()}
                className="mt-3 text-sm font-medium text-cobalt underline underline-offset-4 hover:text-cobalt-700"
              >
                {t.dash.common.tryAgain}
              </button>
            </div>
          ) : logs.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-muted">
              {t.dash.adminHistory.empty}
            </div>
          ) : (
            <div className="divide-y divide-line">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="flex flex-col gap-2 px-6 py-4 sm:flex-row sm:items-center sm:gap-4"
                >
                  <div className="shrink-0">
                    <Badge variant="secondary">
                      {log.action || t.dash.adminHistory.activityFallback}
                    </Badge>
                  </div>

                  <span className="min-w-0 flex-1 break-all text-sm text-ink/80">
                    {log.actor || t.dash.adminHistory.unknownActor}
                  </span>

                  <span className="break-all font-mono text-xs text-muted">
                    {log.resource || (log.resourceType && log.resourceId
                      ? `${log.resourceType}:${log.resourceId}`
                      : "—")}
                  </span>

                  <span className="shrink-0 text-xs text-muted">
                    {formatDate(log.createdAt, locale)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}