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
  Rocket,
  PanelLeft,
} from "lucide-react";
import { useEffect, useState, useSyncExternalStore } from "react";

import { useLocale, useTexts } from "@/lib/i18n/provider";
import { canonicalPath, localizedHref } from "@/lib/i18n/routes";

import { Logo } from "@/components/marketing/logo";
import { LanguageSwitcher } from "@/components/marketing/language-switcher";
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

/*
 * Collapsed state. Starts closed on every page load, and is remembered only
 * while the tab stays loaded, so it survives navigation between pages.
 */
const collapsedListeners = new Set<() => void>();
let collapsedCache = true;

function getCollapsed() {
  return collapsedCache;
}

function toggleCollapsed() {
  collapsedCache = !collapsedCache;
  collapsedListeners.forEach((listener) => listener());
}

function subscribeCollapsed(listener: () => void) {
  collapsedListeners.add(listener);
  return () => {
    collapsedListeners.delete(listener);
  };
}

const SIDEBAR_ICONS: Record<string, React.ElementType> = {
  "/dashboard": LayoutDashboard,
  "/dashboard/customer": LayoutDashboard,
  "/dashboard/admin": LayoutDashboard,

  "/projects": FolderGit2,
  "/editor": Code,
  "/domains": Globe,
  "/deployments": Rocket,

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
  const t = useTexts();
  const locale = useLocale();

  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  // Only affects large screens. The mobile drawer always shows in full.
  const collapsed = useSyncExternalStore(
    subscribeCollapsed,
    getCollapsed,
    () => true,
  );
  const toggleLabel = collapsed
    ? t.dash.nav.openSidebar
    : t.dash.nav.closeSidebar;

  // Press "[" to toggle, except while typing.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "[" || event.repeat || event.metaKey) return;
      // Ctrl + Alt is how AltGr arrives on some keyboards, so allow it.
      if (event.ctrlKey && !event.altKey) return;

      const target = event.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable='true']")) {
        return;
      }
      toggleCollapsed();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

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
          result?.error?.message || t.dash.nav.signOutFailed,
        );
      }

      // Don't leak the previous account into the next session on this tab.
      clearSidebarUserCache();

      router.replace("/");
      router.refresh();
    } catch (error) {
      setLogoutError(
        error instanceof Error
          ? error.message
          : t.dash.nav.signOutFailed,
      );
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-50 flex h-screen w-64 shrink-0 flex-col overflow-hidden border-r border-line bg-surface text-ink transition-[width,transform] duration-200 lg:sticky lg:top-0 lg:translate-x-0",
        collapsed && "lg:w-16",
        mobileOpen ? "translate-x-0" : "-translate-x-full",
      )}
    >
      {/* Brand and toggle */}
      <div
        className={cn(
          "flex shrink-0 items-center justify-between gap-2 px-5 pb-2 pt-4",
          collapsed && "lg:justify-center lg:px-0",
        )}
      >
        <div className={cn("flex h-8 items-center", collapsed && "lg:hidden")}>
          <Logo href="/" markClassName="h-8 w-auto" />
        </div>

        {/* Mobile: close the drawer */}
        <button
          type="button"
          onClick={onNavigate}
          aria-label={t.dash.nav.closeNavigation}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-ink/[0.06] hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt lg:hidden"
        >
          <PanelLeft className="h-4 w-4" aria-hidden="true" />
        </button>

        {/* Desktop: collapse or expand */}
        <button
          type="button"
          onClick={toggleCollapsed}
          aria-label={toggleLabel}
          aria-expanded={!collapsed}
          title={`${toggleLabel}  [`}
          className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:bg-ink/[0.06] hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt lg:flex"
        >
          <PanelLeft className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Workspace switcher */}
      <Link
        href={localizedHref(profileHref ?? "/billing", locale)}
        aria-label={t.dash.nav.openAccount}
        title={collapsed ? resolvedUser?.name : undefined}
        onClick={(event) => {
          onNavigate?.();
          if (!profileHref) event.preventDefault();
        }}
        className={cn(
          "mx-3 mt-3 flex shrink-0 items-center gap-2.5 rounded-xl border border-line bg-canvas px-3 py-2.5 transition-colors hover:border-line-strong",
          collapsed && "lg:justify-center lg:border-0 lg:bg-transparent lg:p-0",
        )}
      >
        <Avatar src={null} alt={resolvedUser?.name ?? t.dash.common.account} />

        <div className={cn("min-w-0 flex-1", collapsed && "lg:hidden")}>
          {resolvedUser ? (
            <>
              <p className="truncate text-xs font-medium text-ink lg:text-[13px]">
                {resolvedUser.name}
              </p>
              <p className="mt-px truncate text-[10px] text-muted lg:text-[11px]">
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

        <ChevronDown
          className={cn("h-4 w-4 shrink-0 text-muted/60", collapsed && "lg:hidden")}
          aria-hidden="true"
        />
      </Link>

      {/* Quick action */}
      <div className="mx-3 mt-3 shrink-0">
        <Link
          href={localizedHref("/dashboard/customer", locale)}
          onClick={onNavigate}
          aria-label={t.dash.nav.newProject}
          title={collapsed ? t.dash.nav.newProject : undefined}
          className="flex h-9 w-full items-center justify-center gap-2 rounded-xl bg-cobalt text-xs font-medium text-white transition-colors hover:bg-cobalt-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 lg:text-[13px]"
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className={cn("truncate", collapsed && "lg:hidden")}>
            {t.dash.nav.newProject}
          </span>
        </Link>
      </div>

      {/* Navigation */}
      <nav
        aria-label={t.dash.nav.mainNavigation}
        className="mt-4 flex-1 space-y-0.5 overflow-y-auto px-3 pb-4"
      >
        <p
          className={cn(
            "px-3 pb-1.5 pt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted/60",
            collapsed && "lg:hidden",
          )}
        >
          {t.dash.nav.menu}
        </p>

        {items.map((item) => {
          const isActive = isNavItemActive(canonicalPath(pathname), item.href);
          const IconComponent =
            SIDEBAR_ICONS[item.href] ?? item.icon ?? User;

          return (
            <Link
              key={item.href}
              href={localizedHref(item.href, locale)}
              onClick={onNavigate}
              aria-current={isActive ? "page" : undefined}
              aria-label={item.label}
              title={collapsed ? item.label : undefined}
              className={cn(
                "flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium lg:text-[13px] transition-colors duration-150",
                collapsed && "lg:h-9 lg:justify-center lg:px-0",
                isActive
                  ? "bg-ink/[0.06] text-ink"
                  : "text-muted hover:bg-ink/[0.04] hover:text-ink",
              )}
            >
              <NavIcon Icon={IconComponent} />

              <span className={cn("min-w-0 flex-1 truncate", collapsed && "lg:hidden")}>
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
            title={logoutError}
            className={cn(
              "mb-2 rounded-xl bg-danger-soft px-3 py-2.5 text-xs leading-5 text-danger",
              collapsed && "lg:px-0 lg:text-center",
            )}
          >
            <span className={cn(collapsed && "lg:sr-only")}>{logoutError}</span>
            {collapsed && (
              <span aria-hidden="true" className="hidden font-bold lg:inline">!</span>
            )}
          </div>
        )}

        {/* Language */}
        <div
          className={cn(
            "mb-2 flex items-center justify-between gap-2 rounded-xl border border-line bg-canvas p-1.5 pl-3",
            collapsed && "lg:hidden",
          )}
        >
          <span className="text-[11px] font-medium text-muted lg:text-[12px]">
            {t.nav.languageLabel}
          </span>
          <LanguageSwitcher align="right" dropUp />
        </div>

        <Link
          href={localizedHref("/billing", locale)}
          onClick={onNavigate}
          aria-label={t.dash.nav.upgradeToPlan}
          title={collapsed ? t.dash.nav.upgradeToPlan : undefined}
          className={cn(
            "mb-2 flex items-center gap-3 rounded-xl border border-line bg-canvas p-3 transition-colors hover:border-line-strong",
            collapsed && "lg:justify-center lg:border-0 lg:bg-transparent lg:p-0",
          )}
        >
          <div className={cn("min-w-0 flex-1", collapsed && "lg:hidden")}>
            <p className="text-xs font-semibold text-ink lg:text-[13px]">
              {t.dash.nav.upgradeToPlan}
            </p>
            <p className="mt-0.5 text-[10px] text-muted lg:text-[11px]">
              {t.dash.nav.unlockFeatures}
            </p>
          </div>

          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cobalt-50 text-cobalt">
            <Zap className="h-4 w-4" aria-hidden="true" />
          </div>
        </Link>

        {/* Profile and logout */}
        <div
          className={cn(
            "flex items-center gap-2 rounded-xl border border-line bg-canvas p-2",
            collapsed && "lg:justify-center lg:border-0 lg:bg-transparent lg:p-0",
          )}
        >
          <Link
            href={localizedHref(profileHref ?? "/billing", locale)}
            title={collapsed ? resolvedUser?.name : undefined}
            aria-label={t.dash.nav.openAccount}
            onClick={(event) => {
              onNavigate?.();
              if (!profileHref) event.preventDefault();
            }}
            className={cn(
              "flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-1 py-1 transition-colors hover:bg-ink/[0.04]",
              collapsed && "lg:hidden",
            )}
          >
            <Avatar
              src={null}
              alt={resolvedUser?.name ?? t.dash.common.account}
            />

            <div className={cn("min-w-0 flex-1", collapsed && "lg:hidden")}>
              <p className="truncate text-[11px] font-medium text-ink lg:text-[12px]">
                {resolvedUser?.name ?? t.dash.nav.loadingAccount}
              </p>
              <p className="truncate text-[10px] text-muted">
                {resolvedUser?.email ?? ""}
              </p>
            </div>
          </Link>

          <button
            type="button"
            aria-label={loggingOut ? t.dash.nav.signingOut : t.dash.nav.signOut}
            title={t.dash.nav.signOut}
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