"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CreditCard,
  History,
  Loader2,
  Settings,
  UserRound,
} from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { useAdminNavItems, useCustomerNavItems } from "@/components/layout/use-nav-items";
import { LinkTile, PageFrame, PANEL } from "@/components/layout/page-hero";
import { useLocale, useTexts } from "@/lib/i18n/provider";
import { localizedHref } from "@/lib/i18n/routes";

type ProfileRole = "admin" | "customer";

interface Account {
  email: string;
  displayName?: string | null;
  role?: string;
}

export function ProfileHome({ role }: { role: ProfileRole }) {
  const router = useRouter();
  const t = useTexts();
  const locale = useLocale();
  const [account, setAccount] = useState<Account | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function loadAccount() {
      try {
        const response = await fetch("/api/auth/me", {
          credentials: "same-origin",
          cache: "no-store",
        });
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result?.error?.message ?? t.dash.profileHome.loadFailed);
        }

        const user = result?.data?.user ?? result?.data;
        if (!user || typeof user.email !== "string") {
          throw new Error(t.dash.profileHome.invalidResponse);
        }
        if (cancelled) return;
        if (user.role?.toLowerCase() !== role) {
          router.replace(localizedHref(role === "admin" ? "/dashboard/customer" : "/dashboard/admin", locale));
          return;
        }
        setAccount(user);
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : t.dash.profileHome.loadFailed);
        }
      }
    }

    void loadAccount();
    return () => {
      cancelled = true;
    };
  }, [role, router, t, locale]);

  const adminNavItems = useAdminNavItems();
  const customerNavItems = useCustomerNavItems();
  const sidebarItems = role === "admin" ? adminNavItems : customerNavItems;

  const profileLinks = {
    admin: [
      { title: t.dash.profileHome.adminSettingsTitle, description: t.dash.profileHome.adminSettingsDescription, href: localizedHref("/profile/admin/settings", locale), icon: Settings },
      { title: t.dash.profileHome.adminAuditTitle, description: t.dash.profileHome.adminAuditDescription, href: localizedHref("/profile/admin/history", locale), icon: History },
      { title: t.dash.profileHome.adminPaymentsTitle, description: t.dash.profileHome.adminPaymentsDescription, href: localizedHref("/profile/admin/payments", locale), icon: CreditCard },
    ],
    customer: [
      { title: t.dash.profileHome.customerSettingsTitle, description: t.dash.profileHome.customerSettingsDescription, href: localizedHref("/profile/customer/settings", locale), icon: Settings },
      { title: t.dash.profileHome.customerHistoryTitle, description: t.dash.profileHome.customerHistoryDescription, href: localizedHref("/profile/customer/history", locale), icon: History },
      { title: t.dash.profileHome.customerPaymentsTitle, description: t.dash.profileHome.customerPaymentsDescription, href: localizedHref("/profile/customer/payments", locale), icon: CreditCard },
    ],
  };

  return (
    <AppShell
      sidebarItems={sidebarItems}
      user={account ? { name: account.displayName || account.email, email: account.email } : null}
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

          <PageFrame eyebrow={t.dash.profileHome.eyebrow} icon={UserRound} title={t.dash.profileHome.title} description={t.dash.profileHome.description}>
            {error ? (
              <div role="alert" className="rounded-3xl bg-danger-soft p-6 text-sm text-danger">
                {error}
              </div>
            ) : !account ? (
              <div className={`${PANEL} flex items-center justify-center gap-2 p-16 text-sm text-muted`}>
                <Loader2 className="h-4 w-4 animate-spin" />
                {t.dash.profileHome.loading}
              </div>
            ) : (
              <>
                <div className={`${PANEL} mb-4 flex items-center gap-4 p-6`}>
                  <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-lime text-xl font-semibold uppercase text-ink">
                    {(account.displayName || account.email).charAt(0)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xl font-semibold tracking-tight text-ink">{account.displayName || t.dash.profileHome.yourAccount}</p>
                    <p className="truncate text-sm text-muted">{account.email}</p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {profileLinks[role].map((link) => (
                    <LinkTile key={link.href} {...link} action={t.dash.common.open} />
                  ))}
                </div>
              </>
            )}
          </PageFrame>
        </div>
      </div>
    </AppShell>
  );
}