"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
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

  const isLoggedIn = authStatus === "authenticated";
  const isLoading = authStatus === "loading";

  const primaryHref = localizedHref(
    isLoggedIn ? "/dashboard/customer" : "/signup",
    locale,
  );
  const primaryLabel = isLoggedIn ? t.nav.dashboard : t.nav.getStarted;

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        scrolled || open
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

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-ink hover:bg-ink/5 md:hidden"
        >
          {open ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
        </button>
      </Container>

      {open && (
        <div id="mobile-menu" className="border-t border-line bg-white md:hidden">
          <Container className="flex flex-col gap-0.5 py-3">
            {t.nav.links.map((link) => (
              <Link
                key={link.href}
                href={localizedHref(link.href, locale)}
                onClick={() => setOpen(false)}
                className="rounded-lg px-2 py-2.5 text-base text-ink/80 hover:bg-canvas hover:text-ink"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-2 flex items-center gap-2">
              <LanguageSwitcher align="left" />

              <div className={cn("flex flex-1 items-center gap-2", isLoading && "invisible")}>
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
          </Container>
        </div>
      )}
    </header>
  );
}