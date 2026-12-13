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
import { cn } from "@/lib/utils/cn";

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
  placeholder = "Describe what you want to build...",
  className,
  id = "prompt-composer",
  onDark = false,
  value,
  onValueChange,
  onSubmit,
  busy = false,
  busyMessage = "Generating your new version…",
  errorMessage = "",
  disabled = false,
  submitLabel,
}: PromptComposerProps) {
  const router = useRouter();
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

  // Grow with content up to a ceiling.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, size === "hero" ? 220 : 160)}px`;
  }, [prompt, size]);

  const mode = BUILD_MODES.find((m) => m.value === framework) ?? BUILD_MODES[0];
  const trimmed = prompt.trim();

  async function submit() {
    if (loading || disabled) return;

    if (onSubmit) {
      if (trimmed) onSubmit(trimmed);
      return;
    }

    if (trimmed.length < MIN_LENGTH) {
      setError("Add a little more detail so the first draft has something to work with.");
      textareaRef.current?.focus();
      return;
    }
    if (trimmed.length > MAX_LENGTH) {
      setError(`Keep the description under ${MAX_LENGTH.toLocaleString()} characters.`);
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
        router.push(signupHref);
        return;
      }

      if (!response.ok) {
        const apiError = result?.error;
        setError(
          typeof apiError === "string"
            ? apiError
            : apiError?.message || result?.message || "The project could not be created. Please try again.",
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
        router.push(`/editor/${encodeURIComponent(String(projectId))}${query}`);
      } else {
        router.push("/dashboard/customer");
      }
      router.refresh();
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
      setLoading(false);
    }
  }

  const hero = size === "hero";

  return (
    <div className={cn("w-full", className)}>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
        noValidate
        className={cn(
          "bg-surface text-left transition-shadow focus-within:ring-4 focus-within:ring-cobalt/20",
          hero
            ? "rounded-[28px] border border-line p-4 shadow-composer sm:p-5"
            : "rounded-2xl border border-line-strong p-3 shadow-panel",
          onDark && "border-white/10",
        )}
      >
        <label htmlFor={id} className="sr-only">
          Describe what you want to build
        </label>
        <textarea
          ref={textareaRef}
          id={id}
          value={prompt}
          rows={hero ? 3 : 2}
          maxLength={external ? undefined : MAX_LENGTH + 200}
          disabled={loading}
          placeholder={placeholder}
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
            hero ? "px-2 pt-1 text-[17px] leading-7" : "px-1.5 pt-0.5 text-[15px] leading-6",
          )}
        />

        <div className="mt-1 flex items-center justify-between gap-3">
          {external ? (
            <span className="px-2 text-[13px] text-muted">Changes create a new version</span>
          ) : (
          <DropdownMenu>
            <DropdownMenuTrigger
              disabled={loading}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-line px-3 text-[13px] font-medium text-ink transition-colors hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt disabled:opacity-50"
              aria-label={`Build mode: ${mode.label}`}
            >
              <span className="text-muted">Build</span>
              {mode.label}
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
                    <span className="block text-sm font-medium">{option.label}</span>
                    <span className="block text-xs text-muted">{option.hint}</span>
                  </span>
                  {option.value === framework && <Check className="h-4 w-4 text-cobalt" aria-hidden="true" />}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          )}

          <button
            type="submit"
            disabled={loading || disabled || trimmed.length === 0}
            aria-label={submitLabel ?? "Create project"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-cobalt text-white transition-colors hover:bg-cobalt-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 disabled:bg-ink/10 disabled:text-muted"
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
          <p className={cn(onDark ? "text-white/70" : "text-muted")}>{busy ? busyMessage : "Creating your project…"}</p>
        ) : restored ? (
          <p className="text-muted">Welcome back. Your idea is ready to build.</p>
        ) : null}
      </div>
    </div>
  );
}