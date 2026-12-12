/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { createPortal } from "react-dom";
import {
  communityLink,
  productLinks,
  resourceLinks,
  solutionLinks,
  type SiteLink,
} from "./site-links";

const MENUS = [
  { label: "Product", links: productLinks },
  { label: "Solutions", links: solutionLinks },
  { label: "Resources", links: resourceLinks },
];

function MenuLink({ link, onClick }: { link: SiteLink; onClick?: () => void }) {
  const props = link.external ? { target: "_blank", rel: "noreferrer" } : {};
  return (
    <Link
      href={link.href}
      onClick={onClick}
      {...props}
      className="group flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-canvas focus-visible:bg-canvas focus-visible:outline-none"
    >
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1 text-sm font-medium text-ink">
          {link.label}
          {link.external && <ArrowUpRight className="h-3.5 w-3.5 text-muted" aria-hidden="true" />}
        </span>
        {link.description && <span className="mt-0.5 block text-[13px] leading-5 text-muted">{link.description}</span>}
      </span>
    </Link>
  );
}

function NavDropdown({ label, links }: { label: string; links: SiteLink[] }) {
  const [open, setOpen] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const rootRef = useRef<HTMLDivElement>(null);

  function show() {
    window.clearTimeout(timer.current);
    setOpen(true);
  }
  function hideSoon() {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(false), 120);
  }

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    function onClick(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onClick);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative" onMouseEnter={show} onMouseLeave={hideSoon}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "inline-flex h-9 items-center gap-1 rounded-full px-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt",
          open ? "bg-ink/[0.06] text-ink" : "text-ink/75 hover:text-ink",
        )}
      >
        {label}
        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} aria-hidden="true" />
      </button>

      {open && (
        <div className="absolute left-1/2 top-full z-50 w-[300px] -translate-x-1/2 pt-2">
          <div className="animate-fade-up rounded-2xl border border-line bg-surface p-1.5 shadow-panel">
            {links.map((link) => (
              <MenuLink key={link.label} link={link} onClick={() => setOpen(false)} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function NavbarClient({ authenticated }: { authenticated: boolean }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
const [mounted, setMounted] = useState(false);

useEffect(() => {
  setMounted(true);
}, []);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // Close the mobile menu whenever the route changes.
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  
return (
  <>
    <header
      className={cn(
        "sticky top-0 z-[9999] isolate w-full transition-[background-color,border-color,backdrop-filter] duration-200",
        scrolled || open
          ? "border-b border-line bg-canvas/95 backdrop-blur-xl"
          : "border-b border-transparent bg-canvas/80",
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5 sm:px-8">
        <Logo onClick={() => setOpen(false)} />

        {/* Desktop navigation */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-0.5 md:flex"
        >
          {MENUS.map((menu) => (
            <NavDropdown
              key={menu.label}
              label={menu.label}
              links={menu.links}
            />
          ))}

          <a
            href={communityLink.href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center rounded-full px-3 text-sm font-medium text-ink/75 transition-colors hover:text-ink"
          >
            {communityLink.label}
          </a>

          <Link
            href="/pricing"
            aria-current={pathname === "/pricing" ? "page" : undefined}
            className={cn(
              "inline-flex h-9 items-center rounded-full px-3 text-sm font-medium transition-colors",
              pathname === "/pricing"
                ? "text-ink"
                : "text-ink/75 hover:text-ink",
            )}
          >
            Pricing
          </Link>
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-2 md:flex">
          {authenticated ? (
            <Button asChild variant="dark" size="sm" className="rounded-full px-4">
              <Link href="/dashboard">Open workspace</Link>
            </Button>
          ) : (
            <>
              <Button
                asChild
                variant="outline"
                size="sm"
                className="rounded-full bg-transparent px-4"
              >
                <Link href="/login">Log in</Link>
              </Button>

              <Button
                asChild
                variant="dark"
                size="sm"
                className="rounded-full px-4"
              >
                <Link href="/signup">Get started</Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          className="relative z-20 inline-flex h-10 w-10 items-center justify-center rounded-full text-ink transition-colors hover:bg-ink/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt md:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
        >
          {open ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>
    </header>

    {/* Mobile menu rendered outside navbar stacking context */}
    {mounted &&
      createPortal(
        <div
          id="mobile-navigation"
          aria-hidden={!open}
          className={cn(
            "fixed inset-x-0 bottom-0 top-16 z-[10000] overflow-y-auto overscroll-contain",
            "border-t border-line bg-canvas px-5 pb-10 pt-5",
            "shadow-[0_20px_40px_rgba(0,0,0,0.10)]",
            "transition-[opacity,visibility] duration-200 md:hidden",
            open
              ? "visible opacity-100"
              : "invisible pointer-events-none opacity-0",
          )}
        >
          <div className="mx-auto max-w-xl">
            <nav
              aria-label="Mobile navigation"
              className="space-y-6"
            >
              {MENUS.map((menu) => (
                <section key={menu.label}>
                  <p className="px-3 pb-2 pt-3 text-xs font-medium uppercase tracking-[0.14em] text-muted">
                    {menu.label}
                  </p>

                  <div className="space-y-1">
                    {menu.links.map((link) => (
                      <MenuLink
                        key={link.label}
                        link={link}
                        onClick={() => setOpen(false)}
                      />
                    ))}
                  </div>
                </section>
              ))}

              <section className="border-t border-line pt-4">
                <MenuLink
                  link={{
                    label: "Community",
                    href: communityLink.href,
                    external: true,
                  }}
                  onClick={() => setOpen(false)}
                />

                <MenuLink
                  link={{ label: "Pricing", href: "/pricing" }}
                  onClick={() => setOpen(false)}
                />
              </section>
            </nav>

            {/* Mobile authentication actions */}
            <div className="mt-7 grid grid-cols-2 gap-3">
              {authenticated ? (
                <Button
                  asChild
                  variant="dark"
                  size="lg"
                  className="col-span-2"
                >
                  <Link
                    href="/dashboard"
                    onClick={() => setOpen(false)}
                  >
                    Open workspace
                  </Link>
                </Button>
              ) : (
                <>
                  <Button asChild variant="outline" size="lg">
                    <Link
                      href="/login"
                      onClick={() => setOpen(false)}
                    >
                      Log in
                    </Link>
                  </Button>

                  <Button asChild variant="dark" size="lg">
                    <Link
                      href="/signup"
                      onClick={() => setOpen(false)}
                    >
                      Get started
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>,
        document.body,
      )}
  </>
);

}
