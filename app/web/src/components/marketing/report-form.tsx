"use client";

import { useState } from "react";
import { AlertCircle, Check, ChevronDown, Loader2 } from "lucide-react";
import { useTexts } from "@/lib/i18n/provider";
import { format } from "@/lib/i18n/texts";
import { Input, fieldBase } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const MIN_DESCRIPTION = 10;
const MAX_DESCRIPTION = 5000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const selectBase = fieldBase + " flex h-11 appearance-none items-center pr-10";

type Status = "idle" | "submitting" | "done";

/**
 * Public notice-and-action intake form (DSA Art. 16). Submits to
 * /api/abuse without an account; the API answers with a reference ID that
 * the reporter can keep for follow-up correspondence.
 */
export function ReportForm() {
  const t = useTexts();
  const f = t.report.form;

  const [targetUrl, setTargetUrl] = useState("");
  const [reason, setReason] = useState("");
  const [description, setDescription] = useState("");
  const [reporterName, setReporterName] = useState("");
  const [reporterEmail, setReporterEmail] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");

  const reasonOptions = Object.entries(f.reasons).map(([value, label]) => ({ value, label }));

  function validate(): string {
    try {
      const url = new URL(targetUrl.trim());
      if (url.protocol !== "http:" && url.protocol !== "https:") return f.errors.targetUrl;
    } catch {
      return f.errors.targetUrl;
    }
    if (!reason) return f.errors.server;
    const trimmed = description.trim();
    if (trimmed.length < MIN_DESCRIPTION || trimmed.length > MAX_DESCRIPTION) {
      return format(f.errors.description, { min: MIN_DESCRIPTION, max: MAX_DESCRIPTION });
    }
    if (reporterEmail.trim() && !EMAIL_RE.test(reporterEmail.trim())) return f.errors.email;
    return "";
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (status === "submitting") return;

    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }

    setStatus("submitting");
    setError("");
    try {
      const res = await fetch("/api/abuse", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          targetUrl: targetUrl.trim(),
          reason,
          description: description.trim(),
          reporterName: reporterName.trim(),
          reporterEmail: reporterEmail.trim(),
        }),
      });
      const json = (await res.json().catch(() => null)) as
        | { data?: { referenceId?: string } }
        | { error?: { code?: string; message?: string } }
        | null;

      if (!res.ok) {
        const code = (json as { error?: { code?: string } })?.error?.code ?? "";
        if (code === "RATE_LIMITED" || res.status === 429) setError(f.errors.rateLimit);
        else if (code === "VALIDATION_ERROR") setError(f.errors.server);
        else setError(f.errors.network);
        setStatus("idle");
        return;
      }

      setReference((json as { data?: { referenceId?: string } })?.data?.referenceId ?? "");
      setStatus("done");
    } catch {
      setError(f.errors.network);
      setStatus("idle");
    }
  }

  function reset() {
    setTargetUrl("");
    setReason("");
    setDescription("");
    setReporterName("");
    setReporterEmail("");
    setReference("");
    setError("");
    setStatus("idle");
  }

  if (status === "done") {
    return (
      <div className="rounded-xl border border-line bg-surface">
        <div className="flex items-center gap-3 border-b border-line px-6 py-4 sm:px-8">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ok-soft text-ok">
            <Check className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2 className="text-sm font-semibold tracking-tight">{f.successTitle}</h2>
        </div>

        <div className="px-6 py-6 sm:px-8">
          <p className="text-sm leading-6 text-muted">
            {format(f.successBody, { reference })}
          </p>
          {reference ? (
            <p className="mt-4 inline-block rounded-lg border border-line bg-canvas px-4 py-2 font-mono text-sm tracking-wide">
              {reference}
            </p>
          ) : null}
          <div className="mt-6 border-t border-line pt-5">
            <button
              type="button"
              onClick={reset}
              className="text-sm font-medium text-cobalt transition-colors hover:underline"
            >
              {f.another}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="rounded-xl border border-line bg-surface p-6 sm:p-8"
    >
      <div className="space-y-6">
        <div>
          <label htmlFor="report-target-url" className="mb-1.5 block text-sm font-medium">
            {f.targetUrl}
          </label>
          <Input
            id="report-target-url"
            value={targetUrl}
            onChange={(event) => setTargetUrl(event.target.value)}
            placeholder={f.targetUrlPlaceholder}
            required
            autoComplete="off"
            inputMode="url"
          />
          <p className="mt-1.5 text-xs text-muted">{f.targetUrlHint}</p>
        </div>

        <div>
          <label htmlFor="report-reason" className="mb-1.5 block text-sm font-medium">
            {f.reason}
          </label>
          <div className="relative">
            <select
              id="report-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className={selectBase}
              required
            >
              <option value="" disabled>
                {f.reasonPlaceholder}
              </option>
              {reasonOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
          </div>
        </div>

        <div>
          <label htmlFor="report-description" className="mb-1.5 block text-sm font-medium">
            {f.description}
          </label>
          <Textarea
            id="report-description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder={f.descriptionPlaceholder}
            required
            rows={6}
          />
          <p className="mt-1.5 text-xs text-muted">
            {format(f.descriptionHint, { min: MIN_DESCRIPTION, max: MAX_DESCRIPTION })}
          </p>
        </div>
      </div>

      <div className="mt-8 border-t border-line pt-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="report-name" className="mb-1.5 block text-sm font-medium">
              {f.name}
            </label>
            <Input
              id="report-name"
              value={reporterName}
              onChange={(event) => setReporterName(event.target.value)}
              autoComplete="name"
            />
          </div>
          <div>
            <label htmlFor="report-email" className="mb-1.5 block text-sm font-medium">
              {f.email}
            </label>
            <Input
              id="report-email"
              type="email"
              value={reporterEmail}
              onChange={(event) => setReporterEmail(event.target.value)}
              autoComplete="email"
            />
            <p className="mt-1.5 text-xs text-muted">{f.emailHint}</p>
          </div>
        </div>
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-6 flex items-start gap-2 rounded-lg border border-danger/20 bg-danger/[0.04] px-4 py-3 text-sm text-danger"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-center sm:justify-end">
        <button
          type="submit"
          disabled={status === "submitting"}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-lime px-7 text-sm font-semibold text-ink transition-colors hover:bg-lime/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {status === "submitting" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              {f.submitting}
            </>
          ) : (
            f.submit
          )}
        </button>
      </div>
    </form>
  );
}
