/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Globe,
  Globe2,
  Plus,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  RefreshCw,
  Loader2,
} from "lucide-react";

import { AppShell } from "@/components/layout/app-shell";
import { useCustomerNavItems } from "@/components/layout/use-nav-items";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { EmptyPanel, GLASS_PILL, PageFrame, PANEL, PRIMARY_PILL } from "@/components/layout/page-hero";
import { useTexts } from "@/lib/i18n/provider";
import { format } from "@/lib/i18n/texts";

type Project = {
  id: string | number;
  name?: string;
  slug?: string;
  platform_subdomain?: string | null;
  platformSubdomain?: string | null;
};

type Domain = {
  id: string | number;
  projectId?: string | number;
  project_id?: string | number;
  projectName?: string;
  project_name?: string;
  name?: string;
  domain?: string;
  domainName?: string;
  domain_name?: string;
  status?: string;
  tls?: string;
  tlsStatus?: string;
  tls_status?: string;
  verified?: boolean;
  dnsConfigured?: boolean;
  dns_configured?: boolean;
  verificationStatus?: string;
  verification_status?: string;
};

type User = {
  userId?: string | number;
  id?: string | number;
  email?: string;
  displayName?: string;
};

const STATUS_META: Record<
  string,
  "success" | "secondary" | "warning" | "destructive"
> = {
  active: "success",
  verified: "success",
  pending: "warning",
  failed: "destructive",
  removed: "secondary",
};

const TLS_META: Record<
  string,
  "success" | "warning" | "destructive" | "secondary"
> = {
  active: "success",
  issued: "success",
  ready: "success",
  pending: "warning",
  provisioning: "warning",
  failed: "destructive",
  inactive: "secondary",
};

async function apiRequest<T>(
  url: string,
  options: RequestInit = {},
  fallbackMessage = "Request failed",
): Promise<T> {
  const response = await fetch(url, {
    ...options,
    credentials: "include",
    cache: "no-store",
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  const body = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      body?.error?.message ?? body?.message ?? fallbackMessage,
    );
  }

  return body as T;
}

function extractRows<T>(response: unknown): T[] {
  if (Array.isArray(response)) {
    return response as T[];
  }

  if (!response || typeof response !== "object") {
    return [];
  }

  const result = response as {
    data?: unknown;
    projects?: unknown;
    domains?: unknown;
  };

  if (Array.isArray(result.domains)) {
    return result.domains as T[];
  }

  if (Array.isArray(result.projects)) {
    return result.projects as T[];
  }

  if (Array.isArray(result.data)) {
    return result.data as T[];
  }

  if (result.data && typeof result.data === "object") {
    return extractRows<T>(result.data);
  }

  return [];
}

function extractUser(response: unknown): User {
  if (!response || typeof response !== "object") {
    return {};
  }

  const result = response as {
    user?: User;
    data?: unknown;
  };

  if (result.user) {
    return result.user;
  }

  if (result.data && typeof result.data === "object") {
    const data = result.data as { user?: User };

    if (data.user) {
      return data.user;
    }

    return result.data as User;
  }

  return {};
}

function getDomainName(domain: Domain, unnamed: string): string {
  return (
    domain.domainName ??
    domain.domain_name ??
    domain.domain ??
    domain.name ??
    unnamed
  );
}

function getDomainStatus(domain: Domain): string {
  const status = (domain.status ?? "pending").toLowerCase();

  if (status === "active" || status === "verified") {
    return status;
  }

  return STATUS_META[status] ? status : "pending";
}

function getTlsStatus(domain: Domain): string {
  const status = (
    domain.tlsStatus ??
    domain.tls_status ??
    domain.tls ??
    "pending"
  ).toLowerCase();

  return TLS_META[status] ? status : "pending";
}

function isDomainVerified(domain: Domain): boolean {
  if (typeof domain.verified === "boolean") {
    return domain.verified;
  }

  const verificationStatus =
    domain.verificationStatus ??
    domain.verification_status;

  if (verificationStatus) {
    return ["verified", "active", "success"].includes(
      verificationStatus.toLowerCase(),
    );
  }

  return ["active", "verified"].includes(getDomainStatus(domain));
}

function isDnsConfigured(domain: Domain): boolean {
  return (
    domain.dnsConfigured ??
    domain.dns_configured ??
    isDomainVerified(domain)
  );
}

function getProjectSubdomain(project: Project): string | null {
  return project.platform_subdomain ?? project.platformSubdomain ?? null;
}

function normalizeDomain(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/+$/, "")
    .replace(/\.$/, "");
}

function isValidDomain(value: string): boolean {
  if (value.length > 253 || value.length === 0) {
    return false;
  }

  const labels = value.split(".");

  if (labels.length < 2) {
    return false;
  }

  return labels.every(
    (label) =>
      label.length >= 1 &&
      label.length <= 63 &&
      /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(label),
  );
}

export default function DomainsPage() {
  const t = useTexts();
  const sidebarItems = useCustomerNavItems();

  const [projects, setProjects] = useState<Project[]>([]);
  const [domains, setDomains] = useState<Domain[]>([]);
  const [user, setUser] = useState<User>({});

  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [newDomain, setNewDomain] = useState("");

  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadDomains = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [projectsResponse, userResponse] = await Promise.all([
        apiRequest<unknown>("/api/projects", {}, t.dash.common.requestFailed),
        apiRequest<unknown>("/api/auth/me", {}, t.dash.common.requestFailed),
      ]);

      const loadedProjects = extractRows<Project>(projectsResponse);
      const loadedUser = extractUser(userResponse);

      setProjects(loadedProjects);
      setUser(loadedUser);

      if (loadedProjects.length === 0) {
        setDomains([]);
        setSelectedProjectId("");
        return;
      }

      setSelectedProjectId((current) => {
        if (
          current &&
          loadedProjects.some(
            (project) => String(project.id) === current,
          )
        ) {
          return current;
        }

        return String(loadedProjects[0].id);
      });

      // The existing API requires a projectId for domain queries.
      const domainResults = await Promise.all(
        loadedProjects.map(async (project) => {
          const response = await apiRequest<unknown>(
            `/api/domains?projectId=${encodeURIComponent(
              String(project.id),
            )}`,
            {},
            t.dash.common.requestFailed,
          );

          return extractRows<Domain>(response).map((domain) => ({
            ...domain,
            projectId:
              domain.projectId ??
              domain.project_id ??
              project.id,
            projectName:
              domain.projectName ??
              domain.project_name ??
              project.name ??
              project.slug ??
              format(t.dash.deployments.projectId, { id: project.id }),
          }));
        }),
      );

      const allDomains = domainResults.flat();

      // Deduplicate records returned by the API.
      const uniqueDomains = Array.from(
        new Map(
          allDomains.map((domain) => [
            `${domain.projectId ?? ""}:${domain.id}`,
            domain,
          ]),
        ).values(),
      );

      setDomains(uniqueDomains);
    } catch (err) {
      console.error("Failed to load domains:", err);

      setError(
        err instanceof Error
          ? err.message
          : t.dash.domains.loadFailed,
      );
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void loadDomains();
  }, [loadDomains]);

  const platformSubdomains = useMemo(() => {
    return projects
      .map((project) => ({
        project,
        subdomain: getProjectSubdomain(project),
      }))
      .filter(
        (
          item,
        ): item is {
          project: Project;
          subdomain: string;
        } => Boolean(item.subdomain),
      );
  }, [projects]);

  const selectedProject = projects.find(
    (project) => String(project.id) === selectedProjectId,
  );

  async function handleAddDomain(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const domainName = normalizeDomain(newDomain);

    if (!selectedProjectId) {
      setError(t.dash.domains.createProjectFirst);
      return;
    }

    if (!isValidDomain(domainName)) {
      setError(t.dash.domains.invalidDomain);
      return;
    }

    setAdding(true);
    setError(null);
    setSuccess(null);

    try {
      await apiRequest(
        "/api/domains",
        {
          method: "POST",
          body: JSON.stringify({
            projectId: selectedProjectId,
            domainName,
          }),
        },
        t.dash.common.requestFailed,
      );

      setNewDomain("");
      setSuccess(
        format(t.dash.domains.submitted, { domain: domainName }),
      );

      await loadDomains();
    } catch (err) {
      console.error("Failed to add domain:", err);

      setError(
        err instanceof Error
          ? err.message
          : t.dash.domains.connectFailed,
      );
    } finally {
      setAdding(false);
    }
  }

  return (
    <AppShell
      sidebarItems={sidebarItems}
      user={{
        name: user.displayName || user.email || t.dash.common.account,
        email: user.email || "",
      }}
      fullBleed
    >
      <div className="relative isolate min-h-screen w-full overflow-hidden">
        <div aria-hidden="true" className="ovelora-hero absolute inset-0 -z-10">
          <span className="ovelora-wash" />
          <span className="ovelora-mountain ovelora-mountain-left" />
          <span className="ovelora-mountain ovelora-mountain-right" />
          <span className="ovelora-valley" />
        </div>
        <div className="pt-20 sm:pt-24 lg:pt-28">
         <PageFrame
  eyebrow={t.dash.domains.eyebrow}
  icon={Globe}
  title={t.dash.domains.title}
  description={t.dash.domains.description}
  actions={
    <Button
      variant="outline"
      size="sm"
      onClick={() => void loadDomains()}
      disabled={loading}
      className={`gap-2 px-4 ${GLASS_PILL}`}
    >
      <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
      {t.dash.domains.refresh}
    </Button>
  }
>
  <div className="rounded-[28px] border border-black/[0.06] bg-white p-5 text-gray-950 shadow-sm sm:p-8 lg:p-10">
    <div className="flex flex-col gap-10">
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-3xl bg-danger-soft p-5 text-sm text-danger"
                >
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

                  <div>
                    <p className="font-medium">{t.dash.domains.requestFailed}</p>
                    <p className="mt-1">{error}</p>
                  </div>
                </div>
              )}

              {success && (
                <div
                  role="status"
                  className="flex items-start gap-3 rounded-3xl bg-ok-soft p-5 text-sm text-ok"
                >
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                  <p>{success}</p>
                </div>
              )}

              <section className="mx-auto w-full max-w-[720px] rounded-[28px] border border-line bg-surface p-5 shadow-composer sm:p-7">
                <h2 className="text-xl font-semibold tracking-tight text-ink">{t.dash.domains.connectTitle}</h2>
                <p className="mb-5 mt-1 text-[15px] text-muted">{t.dash.domains.connectDescription}</p>
                {projects.length === 0 && !loading ? (
                  <p className="text-sm text-muted">
                    {t.dash.domains.needsProject}
                  </p>
                ) : (
                  <form onSubmit={handleAddDomain} className="space-y-4">
                    <div className="space-y-2">
                      <label
                        htmlFor="domain-project"
                        className="text-sm font-medium text-ink"
                      >
                        {t.dash.domains.projectLabel}
                      </label>

                      <select
                        id="domain-project"
                        value={selectedProjectId}
                        onChange={(event) =>
                          setSelectedProjectId(event.target.value)
                        }
                        disabled={loading || adding || projects.length === 0}
                        className="flex h-11 w-full rounded-full border border-line-strong bg-surface px-4 py-2 text-sm text-ink outline-none focus:border-cobalt focus:ring-4 focus:ring-cobalt/15 disabled:opacity-50"
                      >
                        {projects.map((project) => (
                          <option key={project.id} value={String(project.id)}>
                            {project.name ||
                              project.slug ||
                              format(t.dash.deployments.projectId, {
                                id: project.id,
                              })}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                      <Input
                        id="domain-name"
                        placeholder={t.dash.domains.domainPlaceholder}
                        value={newDomain}
                        onChange={(event) => setNewDomain(event.target.value)}
                        aria-label={t.dash.domains.domainNameAria}
                        className="h-11 flex-1 rounded-full px-4"
                        disabled={adding}
                      />

                      <Button
                        type="submit"
                        disabled={
                          !newDomain.trim() ||
                          !selectedProjectId ||
                          adding ||
                          loading
                        }
                        className={`h-11 gap-2 px-5 ${PRIMARY_PILL}`}
                      >
                        {adding ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Plus className="h-4 w-4" />
                        )}

                        {adding ? t.dash.domains.connecting : t.dash.domains.connect}
                      </Button>
                    </div>

                    <p className="text-xs text-muted">
                      {t.dash.domains.dnsNote}
                    </p>

                    {selectedProject && (
                      <p className="text-xs text-muted">
                        {t.dash.domains.selectedProject}{" "}
                        {selectedProject.name ||
                          selectedProject.slug ||
                          selectedProject.id}
                      </p>
                    )}
                  </form>
                )}
              </section>

              <section>
                <div className="mb-4">
                  <h2 className="text-xl font-semibold tracking-tight text-ink">{t.dash.domains.platformTitle}</h2>
                  <p className="mt-1 text-sm text-muted">{t.dash.domains.platformDescription}</p>
                </div>

                {loading && platformSubdomains.length === 0 ? (
                  <LoadingState />
                ) : platformSubdomains.length === 0 ? (
                  <EmptyPanel
                    icon={Globe}
                    title={t.dash.domains.platformEmptyTitle}
                    description={t.dash.domains.platformEmptyDescription}
                    className="py-12"
                  />
                ) : (
                  <div className="space-y-3">
                    {platformSubdomains.map(({ project, subdomain }) => (
                      <article
                        key={project.id}
                        className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-5 shadow-panel"
                      >
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-canvas text-ink">
                          <Globe2 className="h-4 w-4" />
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-ink">
                            {project.name || project.slug || t.dash.domains.projectLabel}
                          </p>

                          <a
                            href={`https://${subdomain}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex max-w-full items-center gap-1 truncate font-mono text-sm text-ok hover:underline"
                          >
                            {subdomain}
                            <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        </div>

                        <Badge variant="success">{t.dash.domains.platformBadge}</Badge>
                      </article>
                    ))}
                  </div>
                )}
              </section>

              <section>
                <div className="mb-4">
                  <h2 className="text-xl font-semibold tracking-tight text-ink">{t.dash.domains.customTitle}</h2>
                  <p className="mt-1 text-sm text-muted">
                    {format(
                      domains.length === 1
                        ? t.dash.domains.connectedOne
                        : t.dash.domains.connectedMany,
                      { count: domains.length },
                    )}
                  </p>
                </div>

                {loading && domains.length === 0 ? (
                  <LoadingState />
                ) : domains.length === 0 ? (
                  <EmptyPanel
                    icon={Globe}
                    title={t.dash.domains.emptyTitle}
                    description={t.dash.domains.emptyDescription}
                    className="py-12"
                  />
                ) : (
                  <div className="space-y-3">
                    {domains.map((domain) => {
                      const status = getDomainStatus(domain);
                      const tlsStatus = getTlsStatus(domain);

                      const statusMeta = STATUS_META[status];
                      const tlsMeta = TLS_META[tlsStatus];
                      const statusLabels = t.dash.domains.status;
                      const statusLabel =
                        statusLabels[status as keyof typeof statusLabels] ??
                        statusLabels.pending;
                      const tlsLabels = t.dash.domains.tls;
                      const tlsKey =
                        tlsStatus === "pending" || tlsStatus === "provisioning"
                          ? "provisioning"
                          : tlsStatus === "issued" || tlsStatus === "ready"
                            ? "active"
                            : tlsStatus;
                      const tlsLabel =
                        tlsLabels[tlsKey as keyof typeof tlsLabels] ??
                        tlsLabels.inactive;

                      const verified = isDomainVerified(domain);
                      const dnsConfigured = isDnsConfigured(domain);
                      const domainName = getDomainName(domain, t.dash.domains.unnamed);

                      return (
                        <article
                          key={`${domain.projectId ?? "project"}-${domain.id}`}
                          className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 shadow-panel sm:flex-row sm:items-center"
                        >
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${verified
                                ? "bg-ok-soft text-ok"
                                : "bg-warn-soft text-warn"
                              }`}
                          >
                            {verified ? (
                              <CheckCircle2 className="h-5 w-5" />
                            ) : (
                              <AlertCircle className="h-5 w-5" />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-ink">
                              {domainName}
                            </p>

                            <p className="mt-1 text-xs text-muted">
                              {format(t.dash.domains.projectName, {
                                name:
                                  domain.projectName ||
                                  t.dash.domains.unknownProject,
                              })}
                            </p>

                            <div className="mt-2 flex flex-wrap items-center gap-2">
                              <span className="flex items-center gap-1 text-xs text-muted">
                                {dnsConfigured ? (
                                  <CheckCircle2 className="h-3 w-3" />
                                ) : (
                                  <AlertCircle className="h-3 w-3" />
                                )}
                                {dnsConfigured
                                  ? t.dash.domains.dnsConfigured
                                  : t.dash.domains.dnsPending}
                              </span>

                              <Badge variant={tlsMeta}>
                                {tlsLabel}
                              </Badge>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <Badge variant={statusMeta}>
                              {statusLabel}
                            </Badge>

                            {verified && (
                              <a
                                href={`https://${domainName}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={format(t.dash.domains.openDomain, {
                                  domain: domainName,
                                })}
                                className="rounded-full p-2 text-muted transition-colors hover:bg-ink/[0.05] hover:text-ink"
                              >
                                <ExternalLink className="h-4 w-4" />
                              </a>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </section>

            </div>
            </div>
          </PageFrame>
        </div>
      </div>
    </AppShell>
  );
}

function LoadingState() {
  const t = useTexts();

  return (
    <div className={`${PANEL} flex items-center justify-center gap-3 p-10 text-sm text-muted`}>
      <Loader2 className="h-5 w-5 animate-spin" />
      {t.dash.domains.loading}
    </div>
  );
}