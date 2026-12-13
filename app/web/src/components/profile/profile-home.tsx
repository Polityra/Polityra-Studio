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
import { AppShell, type NavItem } from "@/components/layout/app-shell";
import { LinkTile, PageFrame, PANEL } from "@/components/layout/page-hero";

type ProfileRole = "admin" | "customer";

interface Account {
  email: string;
  displayName?: string | null;
  role?: string;
}

const profileLinks = {
  admin: [
    { title: "Account settings", description: "Manage your profile details.", href: "/profile/admin/settings", icon: Settings },
    { title: "Audit log", description: "Review platform-wide activity.", href: "/profile/admin/history", icon: History },
    { title: "Payments", description: "View platform billing information.", href: "/profile/admin/payments", icon: CreditCard },
  ],
  customer: [
    { title: "Account settings", description: "Manage your profile details.", href: "/profile/customer/settings", icon: Settings },
    { title: "Activity history", description: "Review activity on your account.", href: "/profile/customer/history", icon: History },
    { title: "Payments", description: "View your payment information.", href: "/profile/customer/payments", icon: CreditCard },
  ],
} as const;

export function ProfileHome({ role }: { role: ProfileRole }) {
  const router = useRouter();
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
          throw new Error(result?.error?.message ?? "Could not load your account.");
        }

        const user = result?.data?.user ?? result?.data;
        if (!user || typeof user.email !== "string") {
          throw new Error("The account response was invalid.");
        }
        if (cancelled) return;
        if (user.role?.toLowerCase() !== role) {
          router.replace(role === "admin" ? "/dashboard/customer" : "/dashboard/admin");
          return;
        }
        setAccount(user);
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : "Could not load your account.");
        }
      }
    }

    void loadAccount();
    return () => {
      cancelled = true;
    };
  }, [role, router]);

  const sidebarItems: NavItem[] =
    role === "admin"
      ? [
          { label: "Overview", href: "/dashboard/admin" },
          { label: "Users", href: "/admin/users" },
          { label: "Projects", href: "/admin/projects" },
          { label: "Audit Log", href: "/profile/admin/history" },
          { label: "Settings", href: "/profile/admin/settings" },
        ]
      : [
          { label: "Dashboard", href: "/dashboard/customer" },
          { label: "Projects", href: "/projects" },
          { label: "Deployments", href: "/deployments" },
          { label: "Domains", href: "/domains" },
          { label: "Settings", href: "/profile/customer/settings" },
        ];

  return (
    <AppShell
      sidebarItems={sidebarItems}
      user={account ? { name: account.displayName || account.email, email: account.email } : null}
      fullBleed
    >
      <PageFrame eyebrow="Your account" icon={UserRound} title="Profile" description="Manage your account and review account activity.">
        {error ? (
          <div role="alert" className="rounded-3xl bg-danger-soft p-6 text-sm text-danger">
            {error}
          </div>
        ) : !account ? (
          <div className={`${PANEL} flex items-center justify-center gap-2 p-16 text-sm text-muted`}>
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading your profile...
          </div>
        ) : (
          <>
            <div className={`${PANEL} mb-4 flex items-center gap-4 p-6`}>
              <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-lime text-xl font-semibold uppercase text-ink">
                {(account.displayName || account.email).charAt(0)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-xl font-semibold tracking-tight text-ink">{account.displayName || "Your account"}</p>
                <p className="truncate text-sm text-muted">{account.email}</p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {profileLinks[role].map((link) => (
                <LinkTile key={link.href} {...link} action="Open" />
              ))}
            </div>
          </>
        )}
      </PageFrame>
    </AppShell>
  );
}
