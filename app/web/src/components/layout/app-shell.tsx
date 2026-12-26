/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";

import { cn } from "@/lib/utils/cn";
import { useTexts } from "@/lib/i18n/provider";
import { canonicalPath } from "@/lib/i18n/routes";
import { Button } from "@/components/ui/button";
import { LanguageSwitcher } from "@/components/marketing/language-switcher";
import { SidebarNav } from "./sidebar-nav";
import type { NavItem as NavItemType, SidebarUser } from "./sidebar-nav";

export type { NavItem } from "./sidebar-nav";

interface AppShellProps {
  sidebarItems: NavItemType[];
  user?: SidebarUser | null;
  /** Skip the content container so the page can own the full viewport. */
  fullBleed?: boolean;
  children: React.ReactNode;
}

/** Finds the label of the nav item that best matches the current route.
 *  The pathname may carry a localized slug (/projektit), so it is compared
 *  in canonical English space (/projects). */
function getPageTitle(
  items: NavItemType[],
  pathname: string,
  fallback: string,
) {
  const match = [...items]
    .sort((a, b) => b.href.length - a.href.length)
    .find(
      (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
    );

  return match?.label ?? fallback;
}

export function AppShell({ sidebarItems, user, fullBleed = false, children }: AppShellProps) {
  const pathname = usePathname();
  const t = useTexts();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const pageTitle = useMemo(
    () => getPageTitle(sidebarItems, canonicalPath(pathname), t.dash.nav.workspace),
    [sidebarItems, pathname, t],
  );

  // Close the drawer whenever the route changes.
  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  // While the drawer is open: close on Escape and lock page scrolling.
  useEffect(() => {
    if (!mobileNavOpen) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileNavOpen(false);
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileNavOpen]);

  return (
    <div className="flex min-h-screen w-full bg-canvas text-ink">
      {/* Mobile backdrop */}
      <button
        type="button"
        aria-label={t.dash.nav.closeNavigation}
        tabIndex={mobileNavOpen ? 0 : -1}
        onClick={() => setMobileNavOpen(false)}
        className={cn(
          "fixed inset-0 z-40 bg-ink/40 backdrop-blur-[2px] transition-opacity duration-200 lg:hidden",
          mobileNavOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <SidebarNav
        items={sidebarItems}
        user={user}
        mobileOpen={mobileNavOpen}
        onNavigate={() => setMobileNavOpen(false)}
      />

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        {/* Top bar: menu button on mobile, page title everywhere */}
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-3 border-b border-line bg-canvas/85 px-4 backdrop-blur-xl sm:px-6 lg:hidden">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t.dash.nav.openNavigation}
            aria-expanded={mobileNavOpen}
            onClick={() => setMobileNavOpen(true)}
            className="-ml-2 text-muted hover:text-ink lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </Button>

          <div className="min-w-0">
            <p className="hidden text-[10px] font-semibold uppercase tracking-[0.18em] text-muted/70 lg:block">
              Polityra Studio
            </p>
            <h1 className="truncate text-sm font-semibold tracking-tight text-ink lg:mt-0.5 lg:text-[15px]">
              {pageTitle}
            </h1>
          </div>

          <div className="ml-auto shrink-0">
            <LanguageSwitcher />
          </div>
        </header>

        {fullBleed ? (
          <main className="flex min-h-screen min-w-0 flex-1 flex-col">{children}</main>
        ) : (
          <main className="flex-1">
            <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
              {children}
            </div>
          </main>
        )}
      </div>
    </div>
  );
}
