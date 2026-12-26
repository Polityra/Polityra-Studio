"use client";

import * as React from "react";
import { MessagesSquare, Wand2, PencilLine, Rocket } from "lucide-react";
import { useTexts } from "@/lib/i18n/provider";
import { cn } from "@/lib/utils/cn";

const ICONS = [MessagesSquare, Wand2, PencilLine, Rocket] as const;

/** One loop step lasts this long; four steps make a ~24s cycle. */
const STEP_MS = 6000;

/**
 * A looping product story under the hero composer:
 * describe, build, edit, publish.
 */
export function ProductLoop({ className }: { className?: string }) {
  const t = useTexts();
  const steps = t.hero.loop;
  const [active, setActive] = React.useState(0);

  React.useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || steps.length === 0) return;
    const id = window.setInterval(
      () => setActive((value) => (value + 1) % steps.length),
      STEP_MS,
    );
    return () => window.clearInterval(id);
  }, [steps.length]);

  if (steps.length === 0) return null;
  const current = steps[active] ?? steps[0];

  return (
    <div
      className={cn(
        "w-full rounded-[24px] border border-line bg-surface/90 p-5 text-left shadow-panel backdrop-blur sm:p-6",
        className,
      )}
      aria-label="How Polityra Studio works"
    >
      {/* Step pills */}
      <ol className="flex flex-wrap items-center gap-2">
        {steps.map((step, index) => {
          const Icon = ICONS[index % ICONS.length];
          const isActive = index === active;
          const isDone = index < active;
          return (
            <li
              key={step.title}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors duration-500",
                isActive
                  ? "border-lime bg-lime text-ink"
                  : isDone
                    ? "border-line bg-canvas text-ink/60"
                    : "border-line bg-white text-ink/40",
              )}
              aria-current={isActive ? "step" : undefined}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {step.title}
            </li>
          );
        })}
      </ol>

      {/* Mock preview for the active step */}
      <div className="mt-4 overflow-hidden rounded-2xl border border-line bg-canvas">
        <div className="flex items-center gap-2 border-b border-line bg-surface px-4 py-2">
          <span className="flex gap-1" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-line-strong" />
            <span className="h-2 w-2 rounded-full bg-line-strong" />
            <span className="h-2 w-2 rounded-full bg-line-strong" />
          </span>
          <span className="mx-auto max-w-[220px] flex-1 truncate rounded bg-canvas px-2 py-0.5 text-center font-mono text-[10px] text-muted ring-1 ring-line">
            ovelora
          </span>
          <span className="w-8" aria-hidden="true" />
        </div>
        <div key={active} className="animate-fade-up px-4 py-5 sm:px-6">
          <p className="text-[15px] font-medium text-ink">{current.text}</p>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cobalt via-grape to-lime"
              style={{
                width: "100%",
                transformOrigin: "left",
                animation: "loop-progress " + STEP_MS + "ms linear",
              }}
            />
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-3" aria-hidden="true">
            <div className="h-14 rounded-xl bg-surface ring-1 ring-line" />
            <div className="h-14 rounded-xl bg-surface ring-1 ring-line" />
            <div className="hidden h-14 rounded-xl bg-surface ring-1 ring-line sm:block" />
          </div>
        </div>
      </div>
    </div>
  );
}
