/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Rocket,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocale, useTexts } from "@/lib/i18n/provider";
import { localizedHref } from "@/lib/i18n/routes";
import { format } from "@/lib/i18n/texts";

export type PublishProject = {
  id: string;
  name: string;
  slug: string;
  subdomain: string | null;
};

type PublishRequirement = {
  id: string;
  met: boolean;
  actionHref: string;
};

type PublishReadiness = {
  emailVerified: boolean;
  accountStatus: string;
  accountActive: boolean;
  stripe: {
    connected: boolean;
    chargesEnabled: boolean;
    payoutsEnabled: boolean;
    detailsSubmitted: boolean;
  };
  requirements: PublishRequirement[];
  canPublish: boolean;
};

type AvailabilityState =
  | "idle"
  | "checking"
  | "available"
  | "taken"
  | "invalid";

const SUBDOMAIN_PATTERN = /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])?$/;
const DOMAIN_PATTERN = /^[a-z0-9][a-z0-9-]*(?:\.[a-z0-9][a-z0-9-]*)*\.[a-z]{2,63}$/i;

function asRecord(value: unknown): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }

  return {};
}

function normalizeReadiness(response: unknown): PublishReadiness | null {
  const root = asRecord(response);
  const data = asRecord(root.data);
  const source = Object.keys(data).length > 0 ? data : root;

  if (typeof source.canPublish !== "boolean") return null;

  const stripe = asRecord(source.stripe);
  const requirements = Array.isArray(source.requirements)
    ? source.requirements
        .filter((item) => item && typeof item === "object")
        .map((item) => {
          const record = item as Record<string, unknown>;

          return {
            id: String(record.id ?? ""),
            met: Boolean(record.met),
            actionHref: String(record.actionHref ?? "/profile/customer/settings"),
          };
        })
    : [];

  return {
    emailVerified: Boolean(source.emailVerified),
    accountStatus: String(source.accountStatus ?? "pending"),
    accountActive: Boolean(source.accountActive),
    stripe: {
      connected: Boolean(stripe.connected),
      chargesEnabled: Boolean(stripe.chargesEnabled),
      payoutsEnabled: Boolean(stripe.payoutsEnabled),
      detailsSubmitted: Boolean(stripe.detailsSubmitted),
    },
    requirements,
    canPublish: source.canPublish,
  };
}

function suggestSubdomain(subdomain: string | null, slug: string, name: string): string {
  const source = subdomain || slug || name;
  const suggestion = source
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);

  return suggestion || "my-site";
}

function requirementCopy(texts: ReturnType<typeof useTexts>, id: string) {
  if (id === "account_active") {
    return { label: texts.publish.requirementAccount, action: texts.publish.actionProfile };
  }

  if (id === "email_verified") {
    return { label: texts.publish.requirementEmail, action: texts.publish.actionProfile };
  }

  return { label: texts.publish.requirementStripe, action: texts.publish.actionBilling };
}

export function PublishDialog({
  project,
  open,
  onOpenChange,
}: {
  project: PublishProject;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const texts = useTexts();
  const locale = useLocale();

  const [readiness, setReadiness] = useState<PublishReadiness | null>(null);
  const [checking, setChecking] = useState(false);
  const [checkError, setCheckError] = useState("");
  const [target, setTarget] = useState<"platform" | "custom">("platform");
  const [subdomain, setSubdomain] = useState("");
  const [availability, setAvailability] = useState<{ subdomain: string; url: string } | null>(null);
  const [availabilityState, setAvailabilityState] = useState<AvailabilityState>("idle");
  const [domain, setDomain] = useState("");
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const [publishedUrl, setPublishedUrl] = useState("");
  const [domainSaved, setDomainSaved] = useState(false);

  const loadReadiness = useCallback(async () => {
    setChecking(true);
    setCheckError("");

    try {
      const response = await fetch("/api/verification/status", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
        headers: { Accept: "application/json" },
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        const details = asRecord(asRecord(result).error);
        throw new Error(String(details.message ?? texts.publish.checkFailed));
      }

      const normalized = normalizeReadiness(result);
      if (!normalized) throw new Error(texts.publish.checkFailed);

      setReadiness(normalized);
    } catch (err) {
      setReadiness(null);
      setCheckError(err instanceof Error ? err.message : texts.publish.checkFailed);
    } finally {
      setChecking(false);
    }
  }, [texts]);

  // Reset the dialog and re-check the account every time it opens.
  useEffect(() => {
    if (!open) return;

    setSubdomain(suggestSubdomain(project.subdomain, project.slug, project.name));
    setTarget("platform");
    setDomain("");
    setAvailability(null);
    setAvailabilityState("idle");
    setActionError("");
    setPublishedUrl("");
    setDomainSaved(false);
    void loadReadiness();
    // Depend on primitives: the page passes a fresh object literal each render.
  }, [open, project.subdomain, project.slug, project.name, loadReadiness]);

  // Debounced subdomain availability check for the platform tab.
  useEffect(() => {
    if (!open || target !== "platform" || !readiness?.canPublish) return;

    const value = subdomain.trim().toLowerCase();

    if (!value) {
      setAvailability(null);
      setAvailabilityState("idle");
      return;
    }

    if (!SUBDOMAIN_PATTERN.test(value)) {
      setAvailability(null);
      setAvailabilityState("invalid");
      return;
    }

    setAvailabilityState("checking");

    const timer = setTimeout(() => {
      void (async () => {
        try {
          const response = await fetch(
            "/api/projects/subdomain-availability?name=" + encodeURIComponent(value),
            {
              method: "GET",
              credentials: "same-origin",
              cache: "no-store",
              headers: { Accept: "application/json" },
            },
          );
          const result = await response.json().catch(() => ({}));
          const data = asRecord(asRecord(result).data);

          if (!response.ok) {
            setAvailabilityState("invalid");
            return;
          }

          const available = Boolean(data.available);
          setAvailability({
            subdomain: String(data.subdomain ?? value),
            url: String(data.url ?? ""),
          });
          setAvailabilityState(available ? "available" : "taken");
        } catch {
          setAvailabilityState("idle");
        }
      })();
    }, 400);

    return () => clearTimeout(timer);
  }, [open, target, readiness, subdomain]);

  const handlePublish = useCallback(async () => {
    if (!readiness?.canPublish || busy) return;

    setBusy(true);
    setActionError("");

    try {
      const response = await fetch("/api/deployments", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ projectId: Number(project.id), target: "platform" }),
      });
      const result = await response.json().catch(() => ({}));

      if (response.status === 403) {
        // The account lost readiness (or never had it) — show the popup.
        void loadReadiness();
        return;
      }

      if (!response.ok) {
        const details = asRecord(asRecord(result).error);
        throw new Error(String(details.message ?? texts.publish.publishFailed));
      }

      setPublishedUrl(availability?.url ?? "");
    } catch (err) {
      setActionError(err instanceof Error ? err.message : texts.publish.publishFailed);
    } finally {
      setBusy(false);
    }
  }, [availability, busy, loadReadiness, project.id, readiness, texts]);

  const handleAddDomain = useCallback(async () => {
    const domainName = domain.trim().toLowerCase();

    if (!DOMAIN_PATTERN.test(domainName)) {
      setActionError(texts.publish.domainInvalid);
      return;
    }

    setBusy(true);
    setActionError("");

    try {
      const response = await fetch("/api/domains", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ projectId: Number(project.id), domainName }),
      });
      const result = await response.json().catch(() => ({}));

      if (response.status === 403) {
        void loadReadiness();
        return;
      }

      if (!response.ok) {
        const details = asRecord(asRecord(result).error);
        throw new Error(String(details.message ?? texts.publish.publishFailed));
      }

      setDomainSaved(true);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : texts.publish.publishFailed);
    } finally {
      setBusy(false);
    }
  }, [domain, loadReadiness, project.id, texts]);

  const missing = readiness ? readiness.requirements.filter((item) => !item.met) : [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={texts.publish.title} description={texts.publish.description}>
        <DialogTitle>{texts.publish.title}</DialogTitle>
        <DialogDescription>{texts.publish.description}</DialogDescription>

        {checking ? (
          <div className="flex items-center gap-3 py-8 text-sm text-muted">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            {texts.publish.loading}
          </div>
        ) : checkError ? (
          <div className="space-y-4 py-2">
            <p className="flex items-start gap-2 text-sm text-danger">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {checkError}
            </p>
            <Button type="button" variant="outline" onClick={() => void loadReadiness()}>
              {texts.publish.recheck}
            </Button>
          </div>
        ) : !readiness?.canPublish ? (
          <div className="space-y-4 py-2">
            <div className="flex items-start gap-3 rounded-xl border border-line bg-canvas p-4">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-cobalt" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-ink">{texts.publish.verificationTitle}</p>
                <p className="mt-1 text-sm text-muted">{texts.publish.verificationDescription}</p>
              </div>
            </div>

            <ul className="space-y-2">
              {missing.map((item) => {
                const copy = requirementCopy(texts, item.id);

                return (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line px-4 py-3"
                  >
                    <span className="flex items-center gap-2 text-sm text-ink">
                      <AlertCircle className="h-4 w-4 shrink-0 text-warn" aria-hidden="true" />
                      {copy.label}
                    </span>
                    <Button asChild size="sm" variant="secondary">
                      <Link href={localizedHref(item.actionHref, locale)}>{copy.action}</Link>
                    </Button>
                  </li>
                );
              })}
            </ul>

            <div className="flex justify-end">
              <Button type="button" variant="outline" onClick={() => void loadReadiness()} disabled={checking}>
                {checking ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : null}
                {texts.publish.recheck}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 py-2">
            {publishedUrl || domainSaved ? (
              <div className="flex items-start gap-3 rounded-xl border border-ok/30 bg-ok-soft p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-ok" aria-hidden="true" />
                <div className="space-y-2 text-sm text-ink">
                  {publishedUrl ? (
                    <p>{format(texts.publish.publishedPlatform, { url: publishedUrl })}</p>
                  ) : null}
                  {domainSaved ? (
                    <p>{texts.publish.domainAdded}</p>
                  ) : null}
                  <Button asChild size="sm" variant="outline">
                    <Link href={localizedHref("/domains", locale)}>
                      {texts.publish.viewDomains}
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted">
                {format(texts.publish.readyDescription, { name: project.name })}
              </p>
            )}

            <Tabs value={target} onValueChange={(value) => setTarget(value === "custom" ? "custom" : "platform")}>
              <TabsList>
                <TabsTrigger value="platform">{texts.publish.tabPlatform}</TabsTrigger>
                <TabsTrigger value="custom">{texts.publish.tabCustom}</TabsTrigger>
              </TabsList>
            </Tabs>

            {target === "platform" ? (
              <div className="space-y-3">
                <label htmlFor="publish-subdomain" className="block text-sm font-medium text-ink">
                  {texts.publish.subdomainLabel}
                </label>
                <Input
                  id="publish-subdomain"
                  value={subdomain}
                  onChange={(event) => setSubdomain(event.target.value.toLowerCase())}
                  placeholder={texts.publish.subdomainPlaceholder}
                  aria-invalid={availabilityState === "invalid" || availabilityState === "taken"}
                  autoComplete="off"
                  spellCheck={false}
                />
                <p className="text-xs text-muted" aria-live="polite">
                  {availabilityState === "checking"
                    ? texts.publish.subdomainChecking
                    : availabilityState === "available" && availability
                      ? format(texts.publish.subdomainAvailable, { url: availability.url })
                      : availabilityState === "taken"
                        ? texts.publish.subdomainTaken
                        : availabilityState === "invalid"
                          ? texts.publish.subdomainInvalid
                          : ""}
                </p>
                <Button
                  type="button"
                  onClick={() => void handlePublish()}
                  disabled={busy || availabilityState !== "available"}
                >
                  {busy ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Rocket className="h-4 w-4" aria-hidden="true" />
                  )}
                  {busy ? texts.publish.publishing : texts.publish.publishNow}
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <label htmlFor="publish-domain" className="block text-sm font-medium text-ink">
                  {texts.publish.customDomainLabel}
                </label>
                <Input
                  id="publish-domain"
                  value={domain}
                  onChange={(event) => setDomain(event.target.value)}
                  placeholder={texts.publish.customDomainPlaceholder}
                  autoComplete="off"
                  spellCheck={false}
                />
                <p className="text-xs text-muted">{texts.publish.customDomainHint}</p>
                <Button
                  type="button"
                  onClick={() => void handleAddDomain()}
                  disabled={busy || !DOMAIN_PATTERN.test(domain.trim())}
                >
                  {busy ? (
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Rocket className="h-4 w-4" aria-hidden="true" />
                  )}
                  {busy ? texts.publish.addingDomain : texts.publish.addDomain}
                </Button>
              </div>
            )}

            {actionError ? (
              <p className="flex items-start gap-2 text-sm text-danger">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {actionError}
              </p>
            ) : null}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
