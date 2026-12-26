"use client";

import { useEffect } from "react";
import Image from "next/image";
import {
  defaultLocale,
  isLocale,
  localeCookie,
  type Locale,
} from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/texts";
import "./globals.css";

function cookieLocale(): Locale {
  if (typeof document === "undefined") return defaultLocale;

  const match = document.cookie.match(
    new RegExp(`(?:^|; )${localeCookie}=([^;]*)`)
  );

  const value = match?.[1];
  return isLocale(value) ? value : defaultLocale;
}

export default function GlobalError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const locale = cookieLocale();
  const { errors } = getDictionary(locale);

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang={locale}>
      <body>
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-canvas px-6 py-24">

          {/* Animated mountain atmosphere */}
          <div className="ovelora-hero absolute inset-0">
            <div className="ovelora-mountain ovelora-mountain-left" />
            <div className="ovelora-mountain ovelora-mountain-right" />
            <div className="ovelora-valley" />
          </div>

          <div className="pointer-events-none absolute inset-0 bg-white/25" />

          {/* Error content */}
          <div className="relative z-10 mx-auto w-full max-w-2xl">
            <div className="rounded-[32px] border border-white/70 bg-white/65 px-7 py-12 text-center shadow-[0_24px_80px_rgba(43,34,168,0.10)] backdrop-blur-2xl sm:px-14 sm:py-16">

              {/* Logo */}
              <div className="mb-9 flex justify-center">
                <div className="flex h-[76px] w-[76px] items-center justify-center rounded-[24px] border border-cobalt-100/80 bg-white/80 shadow-[0_8px_30px_rgba(91,80,255,0.10)]">
                  <Image
                    src="/img/symbol.png"
                    alt="Polityra"
                    width={48}
                    height={48}
                    className="h-11 w-11 object-contain"
                    priority
                  />
                </div>
              </div>

              {/* Error badge */}
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-danger/15 bg-danger-soft/70 px-4 py-2">
                <span className="h-1.5 w-1.5 rounded-full bg-danger" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-danger">
                  System error
                </span>
              </div>

              {/* Heading */}
              <h1 className="mx-auto max-w-xl text-5xl font-semibold leading-[1.05] tracking-[-0.055em] text-ink sm:text-7xl">
                {errors.globalError.title}
              </h1>

              {/* Description */}
              <p className="mx-auto mt-6 max-w-md text-base leading-8 text-muted sm:text-lg">
                {errors.globalError.description}
              </p>

              {/* Retry */}
              <div className="mt-10 flex justify-center">
                <button
                  type="button"
                  onClick={() => retry()}
                  className="inline-flex h-12 items-center justify-center rounded-full bg-cobalt px-8 text-sm font-semibold text-white shadow-[0_8px_24px_rgba(91,80,255,0.22)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-cobalt-700 hover:shadow-[0_12px_30px_rgba(91,80,255,0.28)]"
                >
                  {errors.globalError.retry}
                </button>
              </div>

              {/* Footer */}
              <div className="mt-14 flex items-center justify-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-lime" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink/45">
                  OVELORA
                </span>
                <span className="text-ink/20">/</span>
                <span className="text-[10px] font-medium tracking-wide text-ink/40">
                  Something went wrong.
                </span>
              </div>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}