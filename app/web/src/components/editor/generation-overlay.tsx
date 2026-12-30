"use client";

import { useEffect, useState } from "react";
import { Check, CircleDashed, LoaderCircle, Sparkles } from "lucide-react";
import { useTexts } from "@/lib/i18n/provider";
import { format, type Texts } from "@/lib/i18n/texts";
import { cn } from "@/lib/utils/cn";

/** What the user asked the AI to do; drives the title, estimate and steps. */
export type GenerationTask = "new-project" | "changes";

/**
 * Rough wall-clock estimates (seconds) for each task. The bar eases toward
 * the estimate instead of jumping, so it stays honest when a job runs long.
 */
const ESTIMATED_SECONDS: Record<GenerationTask, number> = {
  "new-project": 150,
  changes: 90,
};

/** The bar never claims "done" while the job is still running. */
const RUNNING_PROGRESS_CEILING = 94;

/** Exponential smoothing constant for the progress curve. */
const PROGRESS_EASING = 2.4;

/** Progress fraction (0-1 of the estimate) at which each phase begins. */
const PHASE_STARTS = [0, 0.18, 0.5, 0.82] as const;

type GenerationTexts = Texts["dash"]["editor"]["generation"];

function formatDuration(seconds: number, texts: GenerationTexts): string {
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return minutes > 0
    ? format(texts.timeMinSec, { min: minutes, sec: rest })
    : format(texts.timeSec, { sec: rest });
}

interface GenerationOverlayProps {
  task: GenerationTask;
  /** The prompt being generated from, shown as a quote while it runs. */
  prompt?: string;
  /** Epoch milliseconds when the task started; the estimate counts from here. */
  startedAt: number | null;
  className?: string;
}

/**
 * Full-panel loading animation for AI website generation: a live progress bar,
 * the build phases as a checklist, and a time estimate that counts down until
 * the task is finished (or admits it is running over).
 */
export function GenerationOverlay({ task, prompt, startedAt, className }: GenerationOverlayProps) {
  const t = useTexts();
  const texts = t.dash.editor.generation;
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (startedAt === null) return;
    const tick = () => setElapsedSeconds(Math.max(0, Math.round((Date.now() - startedAt) / 1000)));
    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, [startedAt]);

  const estimateSeconds = ESTIMATED_SECONDS[task];
  const ratio = startedAt === null ? 0 : elapsedSeconds / estimateSeconds;
  const eased = 1 - Math.exp(-PROGRESS_EASING * ratio);
  const progress = Math.min(
    RUNNING_PROGRESS_CEILING,
    (eased / (1 - Math.exp(-PROGRESS_EASING))) * RUNNING_PROGRESS_CEILING,
  );
  const overEstimate = startedAt !== null && ratio >= 1;
  const remainingSeconds = Math.max(0, estimateSeconds - elapsedSeconds);

  const steps = [texts.steps.reading, texts.steps.designing, texts.steps.coding, texts.steps.polishing];
  const activeStep = PHASE_STARTS.reduce<number>((acc, start, index) => (ratio >= start ? index : acc), 0);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={texts.progressAria}
      className={cn("flex h-full items-center justify-center overflow-auto bg-canvas p-6", className)}
    >
      <div className="w-full max-w-xl animate-fade-up">
        {/* Spinner + title */}
        <div className="flex items-center gap-4">
          <span className="relative flex h-12 w-12 shrink-0 items-center justify-center">
            <span
              aria-hidden="true"
              className="absolute inset-0 animate-spin rounded-full border-2 border-line [border-top-color:var(--color-cobalt)] [animation-duration:1.1s]"
            />
            <span className="absolute inset-1.5 animate-spin rounded-full border-2 border-transparent [border-bottom-color:var(--color-grape)] [animation-duration:1.6s] [animation-direction:reverse]" />
            <Sparkles className="h-4 w-4 text-cobalt" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold tracking-[-0.01em] text-ink">
              {task === "new-project" ? texts.newProjectTitle : texts.changesTitle}
            </p>
            <p className="mt-0.5 text-xs text-muted">
              {task === "new-project" ? texts.estimateNew : texts.estimateChanges}
            </p>
          </div>
        </div>

        {/* Prompt quote */}
        {prompt ? (
          <p className="mt-4 line-clamp-4 rounded-2xl rounded-tl-md bg-surface px-4 py-3 text-sm leading-6 text-ink ring-1 ring-line">
            {prompt}
          </p>
        ) : null}

        {/* Skeleton pages with a shimmer sweep */}
        <div aria-hidden="true" className="mt-4 grid grid-cols-3 gap-2">
          {[0, 1, 2].map((page) => (
            <div key={page} className="relative overflow-hidden rounded-lg border border-line bg-surface p-3">
              <div className="h-1.5 w-8 rounded-full bg-cobalt/70" />
              <div className="mt-2 h-1.5 w-full rounded-full bg-line" />
              <div className="mt-1.5 h-1.5 w-2/3 rounded-full bg-line" />
              <div className="mt-6 h-1.5 w-1/2 rounded-full bg-line" />
              <div className="animate-shimmer absolute inset-0 bg-gradient-to-r from-transparent via-white/60 to-transparent bg-[length:200%_100%]" />
            </div>
          ))}
        </div>

        {/* Progress bar with percentage */}
        <div className="mt-5">
          <div
            className="h-2 w-full overflow-hidden rounded-full bg-cobalt/10"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            aria-label={texts.progressAria}
          >
            <div
              className="animate-shimmer h-full rounded-full bg-gradient-to-r from-cobalt via-grape to-cobalt bg-[length:200%_100%] transition-[width] duration-1000 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 text-[11px] tabular-nums text-muted">
            <span>{overEstimate ? texts.longerThanUsual : format(texts.timeRemaining, { time: formatDuration(remainingSeconds, texts) })}</span>
            <span className="shrink-0">
              {format(texts.elapsed, { time: formatDuration(elapsedSeconds, texts) })} · {Math.round(progress)}%
            </span>
          </div>
        </div>

        {/* Build phases checklist */}
        <ol className="mt-5 grid gap-2 sm:grid-cols-2">
          {steps.map((step, index) => {
            const done = index < activeStep;
            const active = index === activeStep;
            return (
              <li
                key={step}
                className={cn(
                  "flex items-center gap-2 rounded-xl border px-3 py-2 text-xs transition-colors",
                  done && "border-line bg-surface text-muted",
                  active && "border-cobalt/40 bg-cobalt-50 font-medium text-ink",
                  !done && !active && "border-line bg-surface/60 text-muted/70",
                )}
              >
                {done ? (
                  <Check className="h-3.5 w-3.5 shrink-0 text-ok" aria-hidden="true" />
                ) : active ? (
                  <LoaderCircle className="h-3.5 w-3.5 shrink-0 animate-spin text-cobalt" aria-hidden="true" />
                ) : (
                  <CircleDashed className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                )}
                {step}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

