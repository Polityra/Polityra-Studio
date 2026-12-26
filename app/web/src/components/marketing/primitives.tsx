import { cn } from "@/lib/utils/cn";
import { ReactNode } from "react";

export function Container({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return <div className={cn("mx-auto w-full max-w-6xl px-5 sm:px-8", className)}>{children}</div>;
}


export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p className={cn("text-[13px] font-medium tracking-wide text-cobalt", className)}>{children}</p>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  tone = "light",
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "left" | "center";
  tone?: "light" | "dark";
  className?: string;
}) {
  const dark = tone === "dark";
  const center = align === "center";
  return (
    <div className={cn(center && "mx-auto text-center", "max-w-2xl", className)}>
      {eyebrow && (
        <p
          className={cn(
            "mb-3 text-sm font-medium uppercase tracking-[0.14em]",
            dark ? "text-wisteria" : "text-grape",
          )}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className={cn(
          "text-[2rem] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-5xl",
          dark ? "text-white" : "text-ink",
        )}
      >
        {title}
      </h2>
      {description && (
        <p className={cn("mt-4 text-base leading-7 sm:text-lg", dark ? "text-white/70" : "text-muted")}>
          {description}
        </p>
      )}
    </div>
  );
}
export function PageIntro({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <section className="border-b border-line">
      <Container className="pb-14 pt-16 sm:pb-20 sm:pt-24">
        {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
        <h1 className="mt-3 max-w-3xl text-[2.5rem] font-semibold leading-[1.05] tracking-[-0.035em] sm:text-6xl">
          {title}
        </h1>
        {description && <p className="mt-6 max-w-2xl text-m leading-8 text-muted">{description}</p>}
        {children && <div className="mt-8">{children}</div>}
      </Container>
    </section>
  );
}

/** Lightweight browser chrome used to present real-looking product previews. */
export function BrowserFrame({
  url = "your-project.ovelora.com",
  children,
  className,
}: {
  url?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("overflow-hidden rounded-2xl border border-line bg-surface shadow-panel", className)}>
      <div className="flex items-center gap-3 border-b border-line bg-canvas px-4 py-2.5">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
          <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
          <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
        </div>
        <div className="mx-auto max-w-[260px] flex-1 truncate rounded-md bg-surface px-3 py-1 text-center text-[11px] text-muted ring-1 ring-line">
          {url}
        </div>
        <div className="w-10" aria-hidden="true" />
      </div>
      {children}
    </div>
  );
}
