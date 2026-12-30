/* eslint-disable react-hooks/immutability */
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUp, ChevronDown, Check, Loader2, AlertCircle } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { clearDraft, projectNameFromPrompt, readDraft, saveDraft } from "@/lib/project-draft";
import { useLocale, useTexts } from "@/lib/i18n/provider";
import { localizedHref } from "@/lib/i18n/routes";
import { format } from "@/lib/i18n/texts";
import { cn } from "@/lib/utils/cn";

/** English defaults; the labels and hints shown in the UI come from the selected language. */
export const BUILD_MODES = [
  { label: "Next.js", value: "nextjs", hint: "App Router site" },
  { label: "React", value: "react", hint: "Single-page app" },
  { label: "Static site", value: "static", hint: "Plain HTML, CSS, JS" },
  { label: "Node.js API", value: "node", hint: "Backend service" },
] as const;

const MIN_LENGTH = 10;
const MAX_LENGTH = 2000;

interface PromptComposerProps {
  /** "hero" is the large marketing composer, "compact" suits the dashboard. */
  size?: "hero" | "compact";
  /** Restore a prompt saved before sign-in (used in the dashboard). */
  restoreDraft?: boolean;
  /** Where to send people who are not signed in. */
  signupHref?: string;
  placeholder?: string;
  className?: string;
  id?: string;
  /** Render on a dark surface. */
  onDark?: boolean;
  /**
   * Pass these to reuse the composer for something other than creating a
   * project (e.g. editing in the editor). With `onSubmit` set, the text is
   * controlled by the caller and the build-mode menu is hidden.
   */
  value?: string;
  onValueChange?: (value: string) => void;
  onSubmit?: (prompt: string) => void;
  busy?: boolean;
  busyMessage?: string;
  errorMessage?: string;
  disabled?: boolean;
  submitLabel?: string;
}

export function PromptComposer({
  size = "hero",
  restoreDraft = false,
  signupHref = "/signup",
  placeholder,
  className,
  id = "prompt-composer",
  onDark = false,
  value,
  onValueChange,
  onSubmit,
  busy = false,
  busyMessage,
  errorMessage = "",
  disabled = false,
  submitLabel,
}: PromptComposerProps) {
  const router = useRouter();
  const locale = useLocale();
  const t = useTexts();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [ownPrompt, setOwnPrompt] = useState("");
  const external = Boolean(onSubmit);
  const prompt = external ? (value ?? "") : ownPrompt;
  const setPrompt = external ? (next: string) => onValueChange?.(next) : setOwnPrompt;
  const [framework, setFramework] = useState<string>("nextjs");
  const [creating, setLoading] = useState(false);
  const [ownError, setError] = useState("");
  const loading = creating || busy;
  const error = errorMessage || ownError;
  const [restored, setRestored] = useState(false);

  const hero = size === "hero";


  useEffect(() => {
    if (!restoreDraft) return;
    const draft = readDraft();
    if (draft) {
      // Restoring client-only storage after mount is the intended use of this effect.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOwnPrompt(draft.prompt);
      setFramework(draft.framework);
      setRestored(true);
    }
  }, [restoreDraft]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;

    const resizeTextarea = () => {
      const isMobile = window.matchMedia("(max-width: 639px)").matches;

      el.style.height = "auto";

      const minHeight = hero ? (isMobile ? 140 : 84) : 60;
      const maxHeight = hero ? (isMobile ? 240 : 220) : 160;

      el.style.height = `${Math.max(
        minHeight,
        Math.min(el.scrollHeight, maxHeight),
      )}px`;
    };

    resizeTextarea();

    window.addEventListener("resize", resizeTextarea);

    return () => {
      window.removeEventListener("resize", resizeTextarea);
    };
  }, [prompt, size, hero]);

  const modeValue = (BUILD_MODES.find((m) => m.value === framework) ?? BUILD_MODES[0]).value;
  const modeLabel = t.composer.modes[modeValue].label;
  const trimmed = prompt.trim();

  async function submit() {
    if (loading || disabled) return;

    if (onSubmit) {
      if (trimmed) onSubmit(trimmed);
      return;
    }

    if (trimmed.length < MIN_LENGTH) {
      setError(t.composer.tooShort);
      textareaRef.current?.focus();
      return;
    }
    if (trimmed.length > MAX_LENGTH) {
      setError(format(t.composer.tooLong, { max: MAX_LENGTH.toLocaleString() }));
      return;
    }

    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          name: projectNameFromPrompt(trimmed),
          prompt: trimmed,
          framework,
          businessType: null,
        }),
      });

      const result = await response.json().catch(() => null);

      if (response.status === 401) {
        // Not signed in: keep the idea, then continue after authentication.
        saveDraft({ prompt: trimmed, framework });
        router.push(localizedHref(signupHref, locale));
        return;
      }

      if (!response.ok) {
        const apiError = result?.error;
        setError(
          typeof apiError === "string"
            ? apiError
            : apiError?.message || result?.message || t.composer.createFailed,
        );
        setLoading(false);
        return;
      }

      const projectId = result?.data?.project?.id ?? result?.data?.projectId ?? result?.data?.id;
      const generationJobId = result?.data?.generationJobId;
      clearDraft();
      if (projectId != null) {
        // The API queued the generation workflow automatically; hand the job id
        // to the editor so it can show live progress while the project builds.
        const query = generationJobId != null ? `?job=${encodeURIComponent(String(generationJobId))}` : "";
        router.push(localizedHref(`/editor/${encodeURIComponent(String(projectId))}${query}`, locale));
      } else {
        router.push(localizedHref("/dashboard/customer", locale));
      }
      router.refresh();
    } catch {
      setError(t.composer.network);
      setLoading(false);
    }
  }



  return (
    <div className={cn("w-full", className)}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
        noValidate
        className={cn(
          "bg-surface text-left transition-shadow focus-within:ring-4 focus-within:ring-grape/20",
          hero
            ? "rounded-[28px] border border-line p-4 shadow-composer sm:p-5"
            : "rounded-2xl border border-line-strong p-3 shadow-panel",
          onDark && "border-white/10",
        )}
      >
        <label htmlFor={id} className="sr-only">
          {t.composer.label}
        </label>
        <textarea
          ref={textareaRef}
          id={id}
          value={prompt}
          rows={hero ? 5 : 2}
          maxLength={external ? undefined : MAX_LENGTH + 200}
          disabled={loading}
          placeholder={placeholder ?? t.composer.placeholder}
          aria-invalid={Boolean(error) || undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={(event) => {
            setPrompt(event.target.value);
            if (error) setError("");
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault();
              void submit();
            }
          }}
          className={cn(
            "block w-full resize-none bg-transparent text-ink placeholder:text-muted/70 focus:outline-none disabled:opacity-60",
            hero
              ? "px-2 pt-1 text-[17px] leading-7 min-h-[140px] sm:min-h-[84px]"
              : "px-1.5 pt-0.5 text-[15px] leading-6",
          )}


        />

        <div className="mt-1 flex items-center justify-between gap-3">
          {external ? (
            <span className="px-2 text-[13px] text-muted">{t.composer.changesNewVersion}</span>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger
                disabled={loading}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-[13px] font-medium text-ink transition-colors hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-grape disabled:opacity-50"
                aria-label={format(t.composer.buildModeAria, { mode: modeLabel })}
              >
                <span className="text-muted">{t.composer.build}</span>
                {modeLabel}
                <ChevronDown className="h-3.5 w-3.5 text-muted" aria-hidden="true" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" side="bottom" className="w-56 rounded-xl p-1.5">
                {BUILD_MODES.map((option) => (
                  <DropdownMenuItem
                    key={option.value}
                    onSelect={() => setFramework(option.value)}
                    className="rounded-lg"
                  >
                    <span className="flex-1">
                      <span className="block text-sm font-medium">{t.composer.modes[option.value].label}</span>
                      <span className="block text-xs text-muted">{t.composer.modes[option.value].hint}</span>
                    </span>
                    {option.value === framework && <Check className="h-4 w-4 text-grape" aria-hidden="true" />}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          <button
            type="submit"
            disabled={loading || disabled || trimmed.length === 0}
            aria-label={submitLabel ?? t.composer.createProject}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-lime text-ink text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-grape focus-visible:ring-offset-2 disabled:bg-none disabled:bg-ink/10 disabled:text-muted"
          >
            {loading ? (
              <Loader2 className="h-[18px] w-[18px] animate-spin" aria-hidden="true" />
            ) : (
              <ArrowUp className="h-[18px] w-[18px]" aria-hidden="true" />
            )}
          </button>
        </div>
      </form>

      <div className="min-h-6 pt-3 text-center text-sm" aria-live="polite">
        {error ? (
          <p
            id={`${id}-error`}
            role="alert"
            className="inline-flex items-center gap-1.5 rounded-full bg-danger-soft px-3 py-1 text-danger"
          >
            <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
            {error}
          </p>
        ) : loading ? (
          <p className={cn(onDark ? "text-white/70" : "text-muted")}>{busy ? (busyMessage ?? t.composer.generating) : t.composer.creating}</p>
        ) : restored ? (
          <p className="text-muted">{t.composer.welcomeBack}</p>
        ) : null}
      </div>

      {/* EU AI Act Art. 50(1): users are told they are working with AI. */}
      <p
        className={cn(
          "pt-2 text-center text-xs",
          onDark ? "text-white/50" : "text-muted/80",
        )}
      >
        {t.composer.aiDisclosure}
      </p>
    </div>
  );
}