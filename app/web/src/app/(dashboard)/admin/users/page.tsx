"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { useAdminNavItems } from "@/components/layout/use-nav-items";
import { PageHeader } from "@/components/layout/types";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { useLocale, useTexts } from "@/lib/i18n/provider";

interface AdminUser {
  id: number | string;
  email: string;
  display_name: string | null;
  role: string;
  status: string;
  created_at: string;
  project_count: number;
}

interface ApiResponse {
  data?: AdminUser[];
  error?: {
    message?: string;
  };
}

function formatDate(date: string, locale: string) {
  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) {
    return "—";
  }

  return new Intl.DateTimeFormat(locale, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(parsed);
}

export default function AdminUsersPage() {
  const t = useTexts();
  const locale = useLocale();
  const sidebarItems = useAdminNavItems();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadUsers() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch("/api/admin/users", {
          method: "GET",
          credentials: "same-origin",
          cache: "no-store",
          signal: controller.signal,
        });

        const result: ApiResponse = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error?.message ?? t.dash.users.loadFailed,
          );
        }

        setUsers(Array.isArray(result.data) ? result.data : []);
      } catch (err) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : t.dash.users.loadUnexpected,
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadUsers();

    return () => controller.abort();
  }, [t]);

  return (
    <AppShell
      sidebarItems={sidebarItems}
      user={{ name: "Admin", email: "admin@cms.app" }}
    >
      <PageHeader
        title={t.dash.users.title}
        description={t.dash.users.description}
      />

      <Card className="overflow-hidden shadow-panel">
        <CardContent className="p-0">
          {loading ? (
            <div className="px-6 py-12 text-center text-sm text-muted">
              {t.dash.users.loading}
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
          ) : users.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-muted">
              {t.dash.users.empty}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-line bg-canvas">
                    <th className="px-6 py-3 text-left font-semibold text-ink">
                      {t.dash.users.nameHeader}
                    </th>
                    <th className="px-6 py-3 text-left font-semibold text-ink">
                      {t.dash.users.emailHeader}
                    </th>
                    <th className="hidden px-6 py-3 text-left font-semibold text-ink sm:table-cell">
                      {t.dash.users.roleStatusHeader}
                    </th>
                    <th className="hidden px-6 py-3 text-left font-semibold text-ink sm:table-cell">
                      {t.dash.users.projectsHeader}
                    </th>
                    <th className="hidden px-6 py-3 text-left font-semibold text-ink md:table-cell">
                      {t.dash.users.joinedHeader}
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((user) => (
                    <tr
                      key={user.id}
                      className="border-b border-line/60 last:border-0"
                    >
                      <td className="px-6 py-4 font-medium text-ink">
                        {user.display_name?.trim() || t.dash.users.unnamed}
                      </td>

                      <td className="px-6 py-4 text-muted">
                        {user.email}
                      </td>

                      <td className="hidden px-6 py-4 sm:table-cell">
                        <div className="flex flex-col gap-1">
                          <span className="capitalize text-ink">
                            {user.role}
                          </span>
                          <span className="text-xs capitalize text-muted">
                            {user.status}
                          </span>
                        </div>
                      </td>

                      <td className="hidden px-6 py-4 text-muted sm:table-cell">
                        {Number(user.project_count) || 0}
                      </td>

                      <td className="hidden px-6 py-4 text-muted md:table-cell">
                        {formatDate(user.created_at, locale)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </AppShell>
  );
}