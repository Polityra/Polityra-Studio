/* eslint-disable react-hooks/immutability */
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Check, ChevronDown } from "lucide-react";
import { localeCookie, locales, localeNames, type Locale } from "@/lib/i18n/config";
import { localeSwitchPath } from "@/lib/i18n/routes";
import { useLocale, useTexts } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils/cn";

// Flags come from public/flags/<locale>.svg, e.g. public/flags/fi.svg.
function Flag({ locale }: { locale: Locale }) {
  return (
    <Image
      src={`/flags/${locale}.svg`}
      alt=""
      width={18}
      height={12}
      unoptimized
      className="h-3 w-[18px] shrink-0 rounded-[2px] object-cover ring-1 ring-ink/10"
    />
  );
}

export function LanguageSwitcher({
  className,
  align = "right",
  dropUp = false,
}: {
  className?: string;
  align?: "left" | "right";
  /** Open the menu above the trigger, e.g. in the sidebar footer. */
  dropUp?: boolean;
}) {
  const current = useLocale();
  const t = useTexts();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function select(next: Locale) {
    setOpen(false);
    triggerRef.current?.focus();
    if (next === current) return;
    document.cookie = `${localeCookie}=${next}; path=/; max-age=31536000; samesite=lax`;

    // Reload the current page at the same route's slug in the new language
    // (e.g. /ominaisuudet → /features), keeping sub-paths, query strings and
    // hash fragments. The URL decides the language on slug routes, so a
    // cookie change alone would not switch the page — and a soft
    // router.replace() cannot be trusted here, because after a proxy
    // rewrite the router may already consider the canonical path current.
    // A full navigation always loads the new slug's URL fresh. Paths
    // without a slug (the home page) simply reload with the new cookie.
    const target = localeSwitchPath(window.location.pathname, next);
    if (target) {
      const url = new URL(target, window.location.origin);
      url.search = window.location.search;
      url.hash = window.location.hash;
      window.location.assign(url.toString());
    } else {
      window.location.reload();
    }
  }

  return (
    <div
      ref={rootRef}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      className={cn("relative inline-block", className)}
    >
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={`${t.nav.languageLabel}: ${localeNames[current]}`}
        className="inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-sm font-medium uppercase text-ink/70 transition-colors hover:bg-ink/5 hover:text-ink"
      >
        <Flag locale={current} />
        {current}
        <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} aria-hidden="true" />
      </button>

      {open && (
        <ul
          className={cn(
            "absolute z-50 min-w-40 rounded-xl border border-line bg-surface p-1 shadow-panel",
            dropUp ? "bottom-full mb-1.5" : "top-full mt-1.5",
            align === "right" ? "right-0" : "left-0",
          )}
        >
          {locales.map((locale) => (
            <li key={locale}>
              <button
                type="button"
                onClick={() => select(locale)}
                aria-current={locale === current ? "true" : undefined}
                lang={locale}
                className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm text-ink hover:bg-canvas"
              >
                <Flag locale={locale} />
                <span className="flex-1 whitespace-nowrap">{localeNames[locale]}</span>
                {locale === current && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}