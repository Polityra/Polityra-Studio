import Image from "next/image";
import { getTexts } from "@/lib/i18n/server";

export default async function Loading() {
  const t = await getTexts();

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-canvas">

      {/* Animated mountain atmosphere */}
      <div className="ovelora-hero absolute inset-0">
        <div className="ovelora-mountain ovelora-mountain-left" />
        <div className="ovelora-mountain ovelora-mountain-right" />
        <div className="ovelora-valley" />
      </div>

      {/* Soft overlay */}
      <div className="pointer-events-none absolute inset-0 bg-white/30" />

      {/* Loading content */}
      <div className="relative z-10 flex flex-col items-center">

        {/* Logo */}
        <div className="relative mb-8 flex h-24 w-24 items-center justify-center rounded-[28px] border border-white/80 bg-white/70 shadow-[0_16px_50px_rgba(91,80,255,0.12)] backdrop-blur-2xl">
          <Image
            src="/img/symbol.png"
            alt="Polityra"
            width={60}
            height={60}
            priority
            className="h-14 w-14 animate-pulse object-contain"
          />
        </div>

        {/* Brand */}
        <h1 className="text-xl font-semibold tracking-[-0.04em] text-ink">
          Polityra
        </h1>

        <p className="mt-2 text-sm text-muted">
          {t.loading.preparing}
        </p>

        {/* Loading indicator */}
        <div className="mt-9 h-1 w-32 overflow-hidden rounded-full bg-cobalt-100">
          <div className="h-full w-1/2 animate-[loading_1.4s_ease-in-out_infinite] rounded-full bg-gradient-to-r from-cobalt to-grape" />
        </div>

        {/* Footer */}
        <span className="mt-8 text-[10px] font-medium uppercase tracking-[0.22em] text-ink/35">
          {t.loading.builtWith}
        </span>
      </div>

      {/* Loading animation */}
      <style>{`
        @keyframes loading {
          0% {
            transform: translateX(-110%);
          }
          100% {
            transform: translateX(210%);
          }
        }
      `}</style>
    </main>
  );
}