/* eslint-disable react-hooks/set-state-in-effect */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AppShell, type NavItem } from "@/components/layout/app-shell";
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

const sidebarItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard/customer" },
  { label: "Projects", href: "/projects" },
  { label: "Deployments", href: "/deployments" },
  { label: "Domains", href: "/domains" },
  { label: "Settings", href: "/profile/customer/settings" },
];

interface Customer {
  userId?: number | string;
  id?: number | string;
  email: string;
  displayName?: string | null;
  name?: string | null;
  role?: string;
  status?: string;
}

async function readResponse(response: Response) {
  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result?.error?.message ||
        result?.message ||
        "The request could not be completed.",
    );
  }

  return result;
}

function extractCustomer(result: any): Customer {
  const customer = result?.data?.user ?? result?.data ?? result?.user ?? result;

  if (!customer || typeof customer.email !== "string") {
    throw new Error("Your account information could not be loaded.");
  }

  return customer as Customer;
}

export default function CustomerSettingsPage() {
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

      const result = await readResponse(response);
      const account = extractCustomer(result);

      setCustomer(account);
      setDisplayName(account.displayName ?? account.name ?? "");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load your account.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadCustomer();
  }, [loadCustomer]);

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaved(false);

    const trimmedName = displayName.trim();

    if (!trimmedName) {
      setError("Display name cannot be empty.");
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

      const result = await readResponse(response);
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
          : "Failed to save your profile.",
      );
    } finally {
      setSaving(false);
    }
  }

  const accountName =
    customer?.displayName || customer?.name || "Customer";

  return (
    <AppShell
      sidebarItems={sidebarItems}
      user={customer ? { name: accountName, email: customer.email } : null}
      fullBleed
    >
      <PageFrame
        eyebrow="Your preferences"
        icon={Settings}
        title="Settings"
        description="Manage your account, profile, history, and payments."
      >
        {error && (
          <div role="alert" className="mb-6 rounded-3xl bg-danger-soft p-5 text-sm text-danger">
            {error}
          </div>
        )}

        {saved && (
          <div role="status" className="mb-6 rounded-3xl bg-ok-soft p-5 text-sm text-ok">
            Profile updated successfully.
          </div>
        )}

        <div className="mb-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <LinkTile href="/profile/customer" icon={UserRound} title="My profile" description="View your customer profile and account details." action="View profile" />
          <LinkTile href="/profile/customer/history" icon={History} title="Customer history" description="Review your previous activity and account history." action="View history" />
          <LinkTile href="/profile/customer/payments" icon={CreditCard} title="Payments" description="Manage billing and review your payment information." action="View payments" />
        </div>

        <section className="mx-auto max-w-[720px] rounded-[28px] border border-line bg-surface p-6 shadow-composer sm:p-8">
          <h2 className="text-xl font-semibold tracking-tight text-ink">Profile settings</h2>
          <p className="mb-6 mt-1 text-[15px] leading-6 text-muted">
            Update your display name. Your email address is managed by your account and cannot be changed here.
          </p>

          {loading ? (
            <div className="flex items-center gap-2 py-6 text-sm text-muted">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading account information...
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-5">
              <div className="space-y-2">
                <label
                  htmlFor="displayName"
                  className="text-sm font-medium text-ink"
                >
                  Display name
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
                  placeholder="Your name"
                  className="h-11 rounded-full px-4"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="email"
                  className="text-sm font-medium text-ink"
                >
                  Email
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
                  Account type:{" "}
                  <span className="font-medium capitalize">
                    {customer.role}
                  </span>
                </div>
              )}

              <Button type="submit" disabled={saving} className={`h-11 px-6 ${PRIMARY_PILL}`}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {saving ? "Saving..." : "Save changes"}
              </Button>
            </form>
          )}
        </section>

        <section className={`${PANEL} mx-auto mt-4 flex max-w-[720px] flex-col gap-4 border-danger/25 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8`}>
          <div>
            <h2 className="text-base font-semibold text-danger">Danger zone</h2>
            <p className="mt-1 max-w-md text-sm leading-6 text-muted">
              Account deletion is permanent. Contact support if you need your account deleted until a verified
              account-deletion endpoint is available.
            </p>
          </div>
          <Button variant="destructive" size="sm" className="shrink-0 rounded-full px-4" disabled>
            Delete account
          </Button>
        </section>
      </PageFrame>
    </AppShell>
  );
}
