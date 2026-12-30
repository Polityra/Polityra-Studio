"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/marketing/primitives";
import { Logo } from "@/components/marketing/logo";
import { LanguageSwitcher } from "@/components/marketing/language-switcher";
import { useLocale, useTexts } from "@/lib/i18n/provider";
import { localizedHref } from "@/lib/i18n/routes";
import { cn } from "@/lib/utils/cn";
import type { AuthStatus } from "@/lib/auth/server";

export function Navbar({ initialAuthStatus }: { initialAuthStatus: AuthStatus }) {
  const t = useTexts();
  const locale = useLocale();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [authStatus, setAuthStatus] = useState<AuthStatus>(initialAuthStatus);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Re-check on navigation so the navbar updates after login or logout.
  // The server already resolved the status for the initial page load, so the
  // check on mount is skipped unless SSR fell back to "loading".
  const skipInitialCheck = useRef(initialAuthStatus !== "loading");
  useEffect(() => {
    if (skipInitialCheck.current) {
      skipInitialCheck.current = false;
      return;
    }
    const controller = new AbortController();

    async function checkSession() {
      try {
        const response = await fetch("/api/auth/me", {
          credentials: "include",
          cache: "no-store",
          headers: { Accept: "application/json" },
          signal: controller.signal,
        });
        const data = await response.json().catch(() => null);
        const user = data?.user ?? data?.data?.user ?? data?.data;
        const loggedIn =
          response.ok && (user?.userId != null || user?.id != null);

        if (!controller.signal.aborted) {
          setAuthStatus(loggedIn ? "authenticated" : "guest");
        }
      } catch {
        if (!controller.signal.aborted) setAuthStatus("guest");
      }
    }

    checkSession();
    return () => controller.abort();
  }, [pathname]);

  const toggleRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // While the menu is open: lock scrolling, keep focus inside, close on Escape
  // or when the window grows to the desktop layout.
  useEffect(() => {
    if (!open) return;

    const toggle = toggleRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Wait a moment so the panel is visible before focusing inside it.
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 50);

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
      if (event.key !== "Tab") return;

      const items = menuRef.current?.querySelectorAll<HTMLElement>(
        "a[href], button:not([disabled])",
      );
      if (!items?.length) return;
      const first = items[0];
      const last = items[items.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    const desktop = window.matchMedia("(min-width: 768px)");
    const onResize = () => {
      if (desktop.matches) setOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onResize);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onResize);
      toggle?.focus();
    };
  }, [open]);

  const isLoggedIn = authStatus === "authenticated";
  const isLoading = authStatus === "loading";

  const primaryHref = localizedHref(
    isLoggedIn ? "/dashboard/customer" : "/signup",
    locale,
  );
  const primaryLabel = isLoggedIn ? t.nav.dashboard : t.nav.getStarted;

  return (
    <>
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        scrolled
          ? "border-b border-line bg-white/80 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent",
      )}
    >
      <Container className="flex h-14 items-center justify-between">
        <Logo id="ovelora-mark-nav" ariaLabel={t.nav.homeAria} />

        <nav aria-label={t.nav.mainLabel} className="hidden items-center gap-6 md:flex">
          {t.nav.links.map((link) => (
            <Link
              key={link.href}
              href={localizedHref(link.href, locale)}
              className="text-sm text-ink/70 transition-colors hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-1.5 md:flex">
          <LanguageSwitcher className="mr-1" />

          {/* Invisible while checking, to avoid flashing the wrong buttons. */}
          <div className={cn("flex items-center gap-1.5", isLoading && "invisible")}>
            {!isLoggedIn && (
              <Button
                asChild
                variant="outline"
                size="sm"
                className="h-7 rounded-full border-black/10 bg-white px-3 text-xs font-medium text-ink shadow-none transition-all hover:border-black/20 hover:bg-black/[0.03]"
              >
                <Link href={localizedHref("/login", locale)}>{t.nav.login}</Link>
              </Button>
            )}

            <Button
              asChild
              variant="dark"
              size="sm"
              className="h-7 rounded-full border border-lime bg-lime px-3 text-xs font-medium text-ink shadow-none transition-all hover:bg-lime/85"
            >
              <Link href={primaryHref}>{primaryLabel}</Link>
            </Button>
          </div>
        </div>

        {/* Menu toggle: two staggered lines */}
        <button
          ref={toggleRef}
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={t.nav.openMenu}
          className="group -mr-2 inline-flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt md:hidden"
        >
          <span aria-hidden="true" className="flex w-[18px] flex-col items-end gap-[5px]">
            <span className="h-[1.5px] w-full rounded-full bg-current" />
            <span className="h-[1.5px] w-3 rounded-full bg-current transition-[width] group-hover:w-full" />
          </span>
        </button>
      </Container>
    </header>

    {/* Outside the header: its backdrop blur would trap a fixed panel inside it. */}
    <div
      aria-hidden="true"
      onClick={() => setOpen(false)}
      className={cn(
        "fixed inset-0 z-[60] bg-ink/40 backdrop-blur-[2px] transition-opacity duration-300 md:hidden",
        open ? "opacity-100" : "pointer-events-none opacity-0",
      )}
    />

    <div
      ref={menuRef}
      id="mobile-menu"
      role="dialog"
      aria-modal="true"
      aria-label={t.nav.mainLabel}
      className={cn(
        "fixed right-0 top-0 z-[70] flex h-dvh w-[85%] max-w-sm flex-col bg-white shadow-2xl transition-[transform,visibility] duration-300 ease-out motion-reduce:transition-none md:hidden",
        open ? "visible translate-x-0" : "invisible translate-x-full",
      )}
    >
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-line pl-5 pr-3">
        <Logo id="ovelora-mark-menu" ariaLabel={t.nav.homeAria} />
        <button
          ref={closeRef}
          type="button"
          onClick={() => setOpen(false)}
          aria-label={t.nav.closeMenu}
          className="inline-flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt"
        >
          <X className="h-[18px] w-[18px]" strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>

      <nav aria-label={t.nav.mainLabel} className="flex-1 overflow-y-auto px-5 py-2">
        {t.nav.links.map((link) => (
          <Link
            key={link.href}
            href={localizedHref(link.href, locale)}
            onClick={() => setOpen(false)}
            className="block border-b border-line py-3.5 text-[15px] font-medium text-ink/80 transition-colors last:border-b-0 hover:text-ink"
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <div className="shrink-0 space-y-3 border-t border-line px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
        <LanguageSwitcher align="left" dropUp />

        <div className={cn("flex items-center gap-2", isLoading && "invisible")}>
          {!isLoggedIn && (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="h-9 flex-1 rounded-full border-black/10 bg-white text-xs font-medium"
            >
              <Link href={localizedHref("/login", locale)} onClick={() => setOpen(false)}>
                {t.nav.login}
              </Link>
            </Button>
          )}

          <Button
            asChild
            variant="dark"
            size="sm"
            className="h-9 flex-1 rounded-full border border-lime bg-lime text-xs font-medium text-ink hover:bg-lime/85"
          >
            <Link href={primaryHref} onClick={() => setOpen(false)}>
              {primaryLabel}
            </Link>
          </Button>
        </div>
      </div>
    </div>
    </>
  );
}