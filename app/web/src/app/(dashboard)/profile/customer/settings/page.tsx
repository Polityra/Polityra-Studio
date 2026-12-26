/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { useCustomerNavItems } from "@/components/layout/use-nav-items";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LinkTile, PageFrame, PANEL, PRIMARY_PILL } from "@/components/layout/page-hero";
import {
  UserRound,
  History,
  CreditCard,
  Settings,
  Loader2,
} from "lucide-react";
import { useLocale, useTexts } from "@/lib/i18n/provider";
import { localizedHref } from "@/lib/i18n/routes";

interface Customer {
  userId?: number | string;
  id?: number | string;
  email: string;
  displayName?: string | null;
  name?: string | null;
  role?: string;
  status?: string;
}

async function readResponse(response: Response, requestFailed: string) {
  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result?.error?.message || result?.message || requestFailed,
    );
  }

  return result;
}

function extractCustomer(result: any, loadFailedMessage: string): Customer {
  const customer = result?.data?.user ?? result?.data ?? result?.user ?? result;

  if (!customer || typeof customer.email !== "string") {
    throw new Error(loadFailedMessage);
  }

  return customer as Customer;
}

export default function CustomerSettingsPage() {
  const t = useTexts();
  const locale = useLocale();
  const sidebarItems = useCustomerNavItems();

  const [customer, setCustomer] = useState<Customer | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const loadCustomer = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch("/api/auth/me", {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const result = await readResponse(
        response,
        t.dash.common.requestFailed,
      );
      const account = extractCustomer(
        result,
        t.dash.profileSettings.loadFailed,
      );

      setCustomer(account);
      setDisplayName(account.displayName ?? account.name ?? "");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t.dash.profileSettings.loadFailed,
      );
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void loadCustomer();
  }, [loadCustomer]);

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaved(false);

    const trimmedName = displayName.trim();

    if (!trimmedName) {
      setError(t.dash.profileSettings.nameEmpty);
      return;
    }

    setSaving(true);

    try {
      // Requires a matching Next.js API route and Express endpoint.
      const response = await fetch("/api/auth/profile", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName: trimmedName }),
      });

      const result = await readResponse(
        response,
        t.dash.common.requestFailed,
      );
      const updated = result?.data?.user ?? result?.data ?? result?.user;

      setCustomer((previous) =>
        previous
          ? {
            ...previous,
            ...(updated && typeof updated === "object" ? updated : {}),
            displayName: trimmedName,
          }
          : previous,
      );
      setDisplayName(trimmedName);
      setSaved(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t.dash.profileSettings.saveFailed,
      );
    } finally {
      setSaving(false);
    }
  }

  const accountName =
    customer?.displayName || customer?.name || t.dash.common.account;

  return (
    <AppShell
      sidebarItems={sidebarItems}
      user={customer ? { name: accountName, email: customer.email } : null}
      fullBleed
    >
      <div className="relative isolate min-h-screen w-full overflow-hidden">
        <div aria-hidden="true" className="ovelora-hero absolute inset-0 -z-10">
          <span className="ovelora-wash" />
          <span className="ovelora-mountain ovelora-mountain-left" />
          <span className="ovelora-mountain ovelora-mountain-right" />
          <span className="ovelora-valley" />
        </div>
        <div className="pt-20 sm:pt-24 lg:pt-28">

          <PageFrame
            eyebrow={t.dash.profileSettings.eyebrow}
            icon={Settings}
            title={t.dash.profileSettings.title}
            description={t.dash.profileSettings.description}
          >
            {error && (
              <div role="alert" className="mb-6 rounded-3xl bg-danger-soft p-5 text-sm text-danger">
                {error}
              </div>
            )}

            {saved && (
              <div role="status" className="mb-6 rounded-3xl bg-ok-soft p-5 text-sm text-ok">
                {t.dash.profileSettings.saved}
              </div>
            )}

            <div className="mb-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              <LinkTile href={localizedHref("/profile/customer", locale)} icon={UserRound} title={t.dash.profileSettings.tileProfileTitle} description={t.dash.profileSettings.tileProfileDescription} action={t.dash.profileSettings.tileProfileAction} />
              <LinkTile href={localizedHref("/profile/customer/history", locale)} icon={History} title={t.dash.profileSettings.tileHistoryTitle} description={t.dash.profileSettings.tileHistoryDescription} action={t.dash.profileSettings.tileHistoryAction} />
              <LinkTile href={localizedHref("/profile/customer/payments", locale)} icon={CreditCard} title={t.dash.profileSettings.tilePaymentsTitle} description={t.dash.profileSettings.tilePaymentsDescription} action={t.dash.profileSettings.tilePaymentsAction} />
            </div>

            <section className="mx-auto max-w-[720px] rounded-[28px] border border-line bg-surface p-6 shadow-composer sm:p-8">
              <h2 className="text-xl font-semibold tracking-tight text-ink">{t.dash.profileSettings.formTitle}</h2>
              <p className="mb-6 mt-1 text-[15px] leading-6 text-muted">
                {t.dash.profileSettings.formDescription}
              </p>

              {loading ? (
                <div className="flex items-center gap-2 py-6 text-sm text-muted">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {t.dash.profileSettings.loading}
                </div>
              ) : (
                <form onSubmit={handleSave} className="space-y-5">
                  <div className="space-y-2">
                    <label
                      htmlFor="displayName"
                      className="text-sm font-medium text-ink"
                    >
                      {t.dash.profileSettings.displayName}
                    </label>
                    <Input
                      id="displayName"
                      name="displayName"
                      autoComplete="name"
                      value={displayName}
                      onChange={(event) => {
                        setDisplayName(event.target.value);
                        setSaved(false);
                      }}
                      maxLength={100}
                      required
                      disabled={saving}
                      placeholder={t.dash.profileSettings.namePlaceholder}
                      className="h-11 rounded-full px-4"
                    />
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="email"
                      className="text-sm font-medium text-ink"
                    >
                      {t.dash.profileSettings.email}
                    </label>
                    <Input
                      id="email"
                      type="email"
                      value={customer?.email ?? ""}
                      disabled
                      readOnly
                      className="h-11 rounded-full px-4"
                    />
                  </div>

                  {customer?.role && (
                    <div className="text-sm text-muted">
                      {t.dash.profileSettings.accountType}{" "}
                      <span className="font-medium capitalize">
                        {customer.role}
                      </span>
                    </div>
                  )}

                  <Button type="submit" disabled={saving} className={`h-11 px-6 ${PRIMARY_PILL}`}>
                    {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    {saving ? t.dash.profileSettings.saving : t.dash.profileSettings.save}
                  </Button>
                </form>
              )}
            </section>

            <section className={`${PANEL} mx-auto mt-4 flex max-w-[720px] flex-col gap-4 border-danger/25 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8`}>
              <div>
                <h2 className="text-base font-semibold text-danger">{t.dash.profileSettings.dangerTitle}</h2>
                <p className="mt-1 max-w-md text-sm leading-6 text-muted">
                  {t.dash.profileSettings.dangerDescription}
                </p>
              </div>
              <Button variant="destructive" size="sm" className="shrink-0 rounded-full px-4" disabled>
                {t.dash.profileSettings.deleteAccount}
              </Button>
            </section>
          </PageFrame>
        </div>
      </div>
    </AppShell>
  );
}