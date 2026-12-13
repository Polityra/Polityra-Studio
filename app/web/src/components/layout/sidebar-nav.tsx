/* eslint-disable react-hooks/globals */
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  LogOut,
  Settings,
  User,
  Globe,
  Database,
  Code,
  FolderGit2,
  CreditCard,
  HelpCircle,
  Shield,
  Users,
  ChevronDown,
  Zap,
  Loader2,
  Plus,
} from "lucide-react";
import { useState } from "react";

import { Logo } from "@/components/brand/logo";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils/cn";

export interface NavItem {
  label: string;
  href: string;
  icon?: React.ElementType;
}

export interface SidebarUser {
  name: string;
  email: string;
}

interface SidebarNavProps {
  items: NavItem[];
  /**
   * Optional so the sidebar can render before the user has loaded.
   * If omitted (or still loading), the last known user is shown instead,
   * and a skeleton is shown only on the very first load.
   */
  user?: SidebarUser | null;
  mobileOpen?: boolean;
  onNavigate?: () => void;
}

/**
 * Remembers the last known user for the lifetime of the tab, so a remounted
 * sidebar starts with the right name and email instead of an empty state.
 */
let cachedUser: SidebarUser | null = null;

export function clearSidebarUserCache() {
  cachedUser = null;
}

const SIDEBAR_ICONS: Record<string, React.ElementType> = {
  "/dashboard": LayoutDashboard,
  "/dashboard/customer": LayoutDashboard,
  "/dashboard/admin": LayoutDashboard,

  "/projects": FolderGit2,
  "/editor": Code,
  "/domains": Globe,
  "/deployments": Database,

  "/settings": Settings,
  "/profile/customer/settings": Settings,
  "/profile/admin/settings": Settings,

  "/billing": CreditCard,
  "/support": HelpCircle,
  "/admin": Shield,
  "/admin/users": Users,
  "/admin/projects": FolderGit2,
  "/users": Users,
  "/profile/admin/history": Database,
  "/profile/admin": User,
  "/profile/customer": User,
};

function NavIcon({
  Icon,
  className,
}: {
  Icon?: React.ElementType;
  className?: string;
}) {
  const IconComponent = Icon ?? User;

  return (
    <IconComponent
      aria-hidden="true"
      className={cn("h-4 w-4 shrink-0", className)}
    />
  );
}

function isNavItemActive(pathname: string, href: string) {
  if (pathname === href) return true;

  // Match nested editor/project pages without activating unrelated links.
  if (
    href === "/editor" ||
    href === "/projects" ||
    href === "/domains" ||
    href === "/deployments" ||
    href === "/admin" ||
    href === "/users"
  ) {
    return pathname.startsWith(`${href}/`);
  }

  return false;
}

export function SidebarNav({
  items,
  user,
  mobileOpen = false,
  onNavigate,
}: SidebarNavProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  // Keep the cache fresh whenever a real user is passed in, and fall back to
  // it while the user is still loading after a remount.
  if (user?.name && user?.email) {
    cachedUser = { name: user.name, email: user.email };
  }
  const resolvedUser = user?.name && user?.email ? user : cachedUser;

  const profileHref = items.some((item) => item.href.startsWith("/profile/admin"))
    ? "/profile/admin"
    : items.some((item) => item.href.startsWith("/profile/customer"))
      ? "/profile/customer"
      : null;

  async function handleLogout() {
    if (loggingOut) return;

    setLoggingOut(true);
    setLogoutError("");

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          result?.error?.message ||
          "Failed to sign out. Please try again.",
        );
      }

      // Don't leak the previous account into the next session on this tab.
      clearSidebarUserCache();

      router.replace("/login");
      router.refresh();
    } catch (error) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : "Failed to sign out. Please try again.",
      );
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-50 flex h-screen w-64 shrink-0 flex-col overflow-hidden border-r border-line bg-surface text-ink transition-transform duration-200 lg:sticky lg:top-0 lg:translate-x-0",
        mobileOpen ? "translate-x-0" : "-translate-x-full",
      )}
    >
      {/* Brand */}
      <div className="shrink-0 px-5 pb-1 pt-4">
        <Logo href="/" markClassName="h-6 w-6" />
      </div>

      {/* Workspace switcher */}
      <Link
        href={profileHref ?? "/billing"}
        aria-label="Open account"
        onClick={(event) => {
          onNavigate?.();
          if (!profileHref) event.preventDefault();
        }}
        className="mx-3 mt-3 flex shrink-0 items-center gap-2.5 rounded-xl border border-line bg-canvas px-3 py-2.5 transition-colors hover:border-line-strong"
      >
        <Avatar src={null} alt={resolvedUser?.name ?? "Account"} />

        <div className="min-w-0 flex-1">
          {resolvedUser ? (
            <>
              <p className="truncate text-[13px] font-medium text-ink">
                {resolvedUser.name}
              </p>
              <p className="mt-px truncate text-[11px] text-muted">
                {resolvedUser.email}
              </p>
            </>
          ) : (
            <div aria-hidden="true">
              <div className="h-[13px] w-24 animate-pulse rounded bg-line" />
              <div className="mt-1.5 h-[10px] w-32 animate-pulse rounded bg-line" />
            </div>
          )}
        </div>

        <ChevronDown className="h-4 w-4 shrink-0 text-muted/60" aria-hidden="true" />
      </Link>

      {/* Quick action */}
      <div className="mx-3 mt-3 shrink-0">
        <Link
          href="/dashboard/customer"
          onClick={onNavigate}
          className="flex h-9 w-full items-center justify-center gap-2 rounded-xl bg-cobalt text-[13px] font-medium text-white transition-colors hover:bg-cobalt-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New project
        </Link>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Main navigation"
        className="mt-4 flex-1 space-y-0.5 overflow-y-auto px-3 pb-4"
      >
        <p className="px-3 pb-1.5 pt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted/60">
          Menu
        </p>

        {items.map((item) => {
          const isActive = isNavItemActive(pathname, item.href);
          const IconComponent =
            SIDEBAR_ICONS[item.href] ?? item.icon ?? User;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors duration-150",
                isActive
                  ? "bg-ink/[0.06] text-ink"
                  : "text-muted hover:bg-ink/[0.04] hover:text-ink",
              )}
            >
              <NavIcon Icon={IconComponent} />

              <span className="min-w-0 flex-1 truncate">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>


      {/* Account footer */}
      <div className="shrink-0 px-3 pb-3">
        {logoutError && (
          <div
            role="alert"
            className="mb-2 rounded-xl bg-danger-soft px-3 py-2.5 text-xs leading-5 text-danger"
          >
            {logoutError}
          </div>
        )}

        <Link
          href="/billing"
          onClick={onNavigate}
          className="mb-2 flex items-center gap-3 rounded-xl border border-line bg-canvas p-3 transition-colors hover:border-line-strong"
        >
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold text-ink">
              Upgrade to plan
            </p>
            <p className="mt-0.5 text-[11px] text-muted">
              Unlock more features
            </p>
          </div>

          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cobalt-50 text-cobalt">
            <Zap className="h-4 w-4" aria-hidden="true" />
          </div>
        </Link>

        {/* Profile and logout */}
        <div className="flex items-center gap-2 rounded-xl border border-line bg-canvas p-2">
          <Link
            href={profileHref ?? "/billing"}
            onClick={(event) => {
              onNavigate?.();
              if (!profileHref) event.preventDefault();
            }}
            className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-1 py-1 transition-colors hover:bg-ink/[0.04]"
          >
            <Avatar
              src={null}
              alt={resolvedUser?.name ?? "Account"}
            />

            <div className="min-w-0 flex-1">
              <p className="truncate text-[12px] font-medium text-ink">
                {resolvedUser?.name ?? "Loading account..."}
              </p>
              <p className="truncate text-[10px] text-muted">
                {resolvedUser?.email ?? ""}
              </p>
            </div>
          </Link>

          <button
            type="button"
            aria-label={loggingOut ? "Signing out..." : "Sign out"}
            title="Sign out"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-danger-soft hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger disabled:opacity-50"
          >
            {loggingOut ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <LogOut className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

    </aside>
  );
}
