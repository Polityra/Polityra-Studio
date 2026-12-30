"use client";

import { useEffect, useState } from "react";
import { History, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useCustomerNavItems } from "@/components/layout/use-nav-items";
import { Badge } from "@/components/ui/badge";
import { EmptyPanel, PageFrame, PANEL } from "@/components/layout/page-hero";
import { useSessionUser } from "@/lib/use-session-user";
import { useLocale, useTexts } from "@/lib/i18n/provider";
import { format } from "@/lib/i18n/texts";

type ActivityType =
  | "generation"
  | "deployment"
  | "domain"
  | "project"
  | "account";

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

const ITEMS_PER_PAGE = 10;

const TYPE_BADGE: Record<
  ActivityType,
  "default" | "success" | "secondary" | "warning"
> = {
  generation: "default",
  deployment: "success",
  domain: "secondary",
  project: "warning",
  account: "secondary",
};

function formatDate(value?: string, locale?: string) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

export default function CustomerHistoryPage() {
  const sessionUser = useSessionUser();
  const t = useTexts();
  const locale = useLocale();
  const sidebarItems = useCustomerNavItems();

  const [activity, setActivity] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  const totalPages = Math.ceil(activity.length / ITEMS_PER_PAGE);

  const paginatedActivity = activity.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  const startItem = (currentPage - 1) * ITEMS_PER_PAGE + 1;
  const endItem = Math.min(
    currentPage * ITEMS_PER_PAGE,
    activity.length,
  );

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
            result.error?.message ?? t.dash.customerHistory.loadFailed,
          );
        }

        setActivity(Array.isArray(result.data) ? result.data : []);
        setCurrentPage(1);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") return;

        setError(
          err instanceof Error
            ? err.message
            : t.dash.customerHistory.loadFailed,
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

  function changePage(page: number) {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  return (
    <AppShell sidebarItems={sidebarItems} user={sessionUser} fullBleed>
      <div className="relative isolate min-h-screen w-full overflow-hidden">
        {/* Background */}
        <div
          aria-hidden="true"
          className="ovelora-hero absolute inset-0 -z-10"
        >
          <span className="ovelora-wash" />
          <span className="ovelora-mountain ovelora-mountain-left" />
          <span className="ovelora-mountain ovelora-mountain-right" />
          <span className="ovelora-valley" />
        </div>

        <div className="pt-20 sm:pt-24 lg:pt-28">
          <PageFrame
            eyebrow={t.dash.customerHistory.eyebrow}
            icon={History}
            title={t.dash.customerHistory.title}
            description={t.dash.customerHistory.description}
          >
            {loading ? (
              <div
                className={`${PANEL} flex items-center justify-center gap-2 p-16 text-sm text-muted`}
              >
                <Loader2 className="h-4 w-4 animate-spin" />
                {t.dash.customerHistory.loading}
              </div>
            ) : error ? (
              <div
                role="alert"
                className="rounded-3xl bg-danger-soft px-6 py-8 text-center"
              >
                <p className="text-sm text-danger">{error}</p>

                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="mt-4 rounded-full bg-surface px-4 py-2 text-sm font-medium text-ink shadow-panel transition-colors hover:bg-canvas"
                >
                  {t.dash.common.tryAgain}
                </button>
              </div>
            ) : activity.length === 0 ? (
              <EmptyPanel
                icon={History}
                title={t.dash.customerHistory.emptyTitle}
                description={t.dash.customerHistory.emptyDescription}
              />
            ) : (
              <div className="space-y-5">
                {/* Activity list */}
                <div
                  className={`${PANEL} divide-y divide-line overflow-hidden`}
                >
                  {paginatedActivity.map((log) => {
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
                            {t.dash.customerHistory.types[type]}
                          </Badge>
                        </div>

                        <p className="min-w-0 flex-1 break-words text-sm text-ink">
                          {log.action.replace(/[._]/g, " ")}
                        </p>

                        {(log.projectSlug ||
                          (log.resourceType && log.resourceId)) && (
                          <span className="break-all font-mono text-xs text-muted">
                            {log.projectSlug ||
                              `${log.resourceType}:${log.resourceId}`}
                          </span>
                        )}

                        <span className="shrink-0 text-xs text-muted">
                          {formatDate(log.createdAt ?? log.date, locale)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface/80 px-5 py-4 shadow-panel sm:flex-row sm:items-center sm:justify-between">
                    {/* Results counter */}
                    <p className="text-sm text-muted">
                      {t.dash.customerHistory.pagination.showing}{" "}
                      <span className="font-semibold text-ink">
                        {startItem}–{endItem}
                      </span>{" "}
                      {t.dash.customerHistory.pagination.of}{" "}
                      <span className="font-semibold text-ink">
                        {activity.length}
                      </span>{" "}
                      {t.dash.customerHistory.pagination.activities}
                    </p>

                    {/* Navigation */}
                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <button
                        type="button"
                        onClick={() => changePage(currentPage - 1)}
                        disabled={currentPage === 1}
                        aria-label={t.dash.customerHistory.pagination.previousPage}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-canvas disabled:pointer-events-none disabled:opacity-40"
                      >
                        <ChevronLeft className="h-4 w-4" />
                        {t.dash.customerHistory.pagination.previous}
                      </button>

                      <div className="flex items-center gap-1">
                        {Array.from(
                          { length: totalPages },
                          (_, index) => index + 1,
                        ).map((page) => (
                          <button
                            key={page}
                            type="button"
                            onClick={() => changePage(page)}
                            aria-label={format(t.dash.customerHistory.pagination.goToPage, { page })}
                            aria-current={
                              currentPage === page ? "page" : undefined
                            }
                            className={`flex h-9 min-w-9 items-center justify-center rounded-full px-3 text-sm font-medium transition-colors ${
                              currentPage === page
                                ? "bg-ink text-white"
                                : "text-muted hover:bg-canvas hover:text-ink"
                            }`}
                          >
                            {page}
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => changePage(currentPage + 1)}
                        disabled={currentPage === totalPages}
                        aria-label={t.dash.customerHistory.pagination.nextPage}
                        className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:bg-canvas disabled:pointer-events-none disabled:opacity-40"
                      >
                        {t.dash.customerHistory.pagination.next}
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </PageFrame>
        </div>
      </div>
    </AppShell>
  );
}