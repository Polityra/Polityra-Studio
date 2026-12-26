import * as React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";

/** Frosted pill, matching the quick links on the dashboard. */
export const GLASS_PILL =
  "rounded-full border-0 bg-white/40 text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.6),0_4px_16px_-6px_rgb(21_24_39/0.2)] backdrop-blur-xl backdrop-saturate-150 hover:bg-white/70";

export const PRIMARY_PILL = "rounded-full bg-cobalt px-4 text-white hover:bg-cobalt-600";

export const PANEL = "rounded-3xl border border-line bg-surface shadow-panel";

interface PageFrameProps {
  eyebrow: string;
  icon: React.ElementType;
  title: string;
  description: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Mountain hero background shared by the dashboard and every PageFrame page.
 * Fill its parent: the parent needs `relative isolate overflow-hidden`.
 */
export function HeroBackground() {
  return (
    <div aria-hidden="true" className="ovelora-hero absolute inset-0 -z-10">
      <span className="ovelora-mountain ovelora-mountain-left" />
      <span className="ovelora-mountain ovelora-mountain-right" />
      <span className="ovelora-valley" />
    </div>
  );
}

/** Atmospheric header plus content column. Use inside <AppShell fullBleed>. */
export function PageFrame({ eyebrow, icon: Icon, title, description, actions, children }: PageFrameProps) {
  return (
    <div className="relative isolate min-h-screen w-full flex-1 overflow-hidden">
      <HeroBackground />

      <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
        <header className="animate-fade-up flex flex-col items-center pb-10 pt-12 text-center sm:pt-16">
          <p className="inline-flex items-center gap-2 rounded-full border border-line bg-surface/70 px-3.5 py-1.5 text-[13px] font-medium text-ink backdrop-blur">
            <Icon className="h-3.5 w-3.5 text-cobalt" aria-hidden="true" />
            {eyebrow}
          </p>
          <h1 className="mt-5 max-w-2xl text-[2.25rem] font-semibold leading-[1.05] tracking-[-0.035em] text-ink sm:text-[3rem]">
            {title}
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-ink/70">{description}</p>
          {actions && <div className="mt-6 flex flex-wrap items-center justify-center gap-2">{actions}</div>}
        </header>

        <div className="animate-fade-up [animation-delay:120ms]">{children}</div>
      </div>
    </div>
  );
}

interface EmptyPanelProps {
  icon: React.ElementType;
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
}

export function EmptyPanel({ icon: Icon, title, description, action, className }: EmptyPanelProps) {
  return (
    <div className={cn(PANEL, "flex flex-col items-center px-6 py-16 text-center", className)}>
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-cobalt-50 text-cobalt">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </span>
      <h3 className="mt-5 text-xl font-semibold tracking-tight text-ink">{title}</h3>
      <p className="mt-2 max-w-sm text-[15px] leading-6 text-muted">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

interface LinkTileProps {
  href: string;
  icon: React.ElementType;
  title: string;
  description: string;
  action: string;
}

export function LinkTile({ href, icon: Icon, title, description, action }: LinkTileProps) {
  return (
    <Link
      href={href}
      className={cn(PANEL, "group flex h-full flex-col p-7 transition-all hover:-translate-y-0.5 hover:border-cobalt/40 hover:shadow-composer")}
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-cobalt-50 text-cobalt">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <h2 className="mt-5 text-xl font-semibold tracking-tight text-ink">{title}</h2>
      <p className="mt-2 text-[15px] leading-6 text-muted">{description}</p>
      <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-medium text-ink">
        {action}
        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </span>
    </Link>
  );
}