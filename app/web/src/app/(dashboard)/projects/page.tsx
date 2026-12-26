/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  FolderGit2,
  LayoutGrid,
  List,
  RefreshCw,
  ArrowUpRight,
  Rocket,
} from "lucide-react";

import { AppShell } from "@/components/layout/app-shell";
import { useCustomerNavItems } from "@/components/layout/use-nav-items";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { EmptyPanel, GLASS_PILL, PageFrame, PANEL, PRIMARY_PILL } from "@/components/layout/page-hero";
import { useSessionUser } from "@/lib/use-session-user";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PublishDialog } from "@/components/dashboard/publish-dialog";
import { useLocale, useTexts } from "@/lib/i18n/provider";
import { localizedHref } from "@/lib/i18n/routes";
import { format } from "@/lib/i18n/texts";

type Project = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  status: string;
  framework: string;
  updatedAt: string | null;
  version: number;
  subdomain: string | null;
  websiteUrl: string | null;
};

const STATUS_BADGE: Record<
  string,
  "default" | "secondary" | "destructive" | "outline" | "success" | "warning"
> = {
  draft: "secondary",
  generating: "warning",
  ready: "success",
  published: "default",
  archived: "secondary",
  failed: "destructive",
};

function normalizeProjects(response: unknown): Project[] {
  const root = asRecord(response);
  const data = asRecord(root.data);

  const records: unknown[] = Array.isArray(response)
    ? response
    : Array.isArray(root.projects)
      ? root.projects
      : Array.isArray(data.projects)
        ? data.projects
        : Array.isArray(data.data)
          ? data.data
          : Array.isArray(root.data)
            ? root.data
            : [];

  return records.map((record) => {
    const project = asRecord(record);

    return {
      id: String(project.id ?? ""),
      name: String(project.name ?? ""),
      slug: String(project.slug ?? project.id ?? ""),
      description:
        typeof project.description === "string"
          ? project.description
          : null,
      status: String(project.status ?? "draft").toLowerCase(),
      framework: formatFramework(project.framework),
      updatedAt:
        typeof project.updated_at === "string"
          ? project.updated_at
          : typeof project.updatedAt === "string"
            ? project.updatedAt
            : null,
      version: Number(
        project.current_version_number ??
        project.currentVersionNumber ??
        project.version ??
        0,
      ),
      subdomain:
        typeof project.platform_subdomain === "string"
          ? project.platform_subdomain
          : typeof project.platformSubdomain === "string"
            ? project.platformSubdomain
            : typeof project.subdomain === "string"
              ? project.subdomain
              : null,
      websiteUrl:
        typeof project.websiteUrl === "string" ? project.websiteUrl : null,
    };
  });
}

function asRecord(value: unknown): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }

  return {};
}

function formatFramework(value: unknown): string {
  const framework = String(value ?? "Unknown");

  const names: Record<string, string> = {
    nextjs: "Next.js",
    next: "Next.js",
    react: "React",
    static: "Static",
    html: "HTML",
    astro: "Astro",
    vue: "Vue",
    svelte: "Svelte",
  };

  return names[framework.toLowerCase()] ?? framework;
}

function formatDate(value: string | null, locale: string): string {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export default function ProjectsPage() {
  const sessionUser = useSessionUser();
  const t = useTexts();
  const locale = useLocale();
  const sidebarItems = useCustomerNavItems();
  const [view, setView] = useState<"grid" | "list">("grid");
  const [search, setSearch] = useState("");
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [publishTarget, setPublishTarget] = useState<Project | null>(null);

  const loadProjects = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/projects", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
        headers: { Accept: "application/json" },
      });

      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        const errorBody = asRecord(result);
        const details = asRecord(errorBody.error);

        throw new Error(
          String(
            details.message ??
            errorBody.message ??
            format(t.dash.projects.loadFailedStatus, { status: response.status }),
          ),
        );
      }

      setProjects(normalizeProjects(result));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : t.dash.projects.loadUnexpected,
      );
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void loadProjects();
  }, [loadProjects]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return projects;

    return projects.filter((project) => {
      return (
        project.name.toLowerCase().includes(query) ||
        project.description?.toLowerCase().includes(query) ||
        project.framework.toLowerCase().includes(query) ||
        project.status.toLowerCase().includes(query) ||
        project.subdomain?.toLowerCase().includes(query)
      );
    });
  }, [projects, search]);

  return (
    <AppShell sidebarItems={sidebarItems} user={sessionUser} fullBleed>
      <div className="relative isolate min-h-screen w-full overflow-hidden">
        <div aria-hidden="true" className="ovelora-hero absolute inset-0 -z-10">
          <span className="ovelora-wash" />
          <span className="ovelora-mountain ovelora-mountain-left" />
          <span className="ovelora-mountain ovelora-mountain-right" />
          <span className="ovelora-valley" />
        </div>
        <div className="pt-20 sm:pt-24 lg:pt-28">
          <PageFrame
            eyebrow={t.dash.projects.eyebrow}
            icon={FolderGit2}
            title={t.dash.projects.title}
            description={t.dash.projects.description}
            actions={
              <Button asChild size="sm" className={`gap-2 ${PRIMARY_PILL}`}>
                <Link href={localizedHref("/dashboard/customer", locale)}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {t.dash.projects.newProject}
                </Link>
              </Button>
            }
          >
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <div className="relative min-w-52 max-w-sm flex-1">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <Input
                  aria-label={t.dash.projects.searchAria}
                  placeholder={t.dash.projects.searchPlaceholder}
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  className="h-10 rounded-full bg-surface pl-10 shadow-panel"
                />
              </div>

              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => void loadProjects()}
                disabled={loading}
                aria-label={t.dash.projects.refreshAria}
                title={t.dash.projects.refreshAria}
                className={`ml-auto h-10 w-10 ${GLASS_PILL}`}
              >
                <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              </Button>

              <Tabs
                value={view}
                onValueChange={(value) => {
                  if (value === "grid" || value === "list") setView(value);
                }}
              >
                <TabsList className="h-10 rounded-full border border-line bg-surface p-1">
                  <TabsTrigger value="grid" aria-label={t.dash.projects.gridView} className="rounded-full data-[state=active]:bg-ink data-[state=active]:text-white">
                    <LayoutGrid className="h-4 w-4" />
                  </TabsTrigger>
                  <TabsTrigger value="list" aria-label={t.dash.projects.listView} className="rounded-full data-[state=active]:bg-ink data-[state=active]:text-white">
                    <List className="h-4 w-4" />
                  </TabsTrigger>
                </TabsList>
              </Tabs>
            </div>

            {loading ? (
              <div className={`${PANEL} p-16 text-center`}>
                <RefreshCw className="mx-auto mb-3 h-6 w-6 animate-spin text-cobalt" />
                <p className="text-sm text-muted">{t.dash.projects.loading}</p>
              </div>
            ) : error ? (
              <div role="alert" className="rounded-3xl bg-danger-soft p-6">
                <h3 className="font-medium text-danger">{t.dash.projects.loadFailed}</h3>
                <p className="mt-2 text-sm text-danger">{error}</p>
                <Button type="button" variant="outline" className="mt-4 rounded-full" onClick={() => void loadProjects()}>
                  {t.dash.common.tryAgain}
                </Button>
              </div>
            ) : filtered.length === 0 ? (
              <EmptyProjects search={search} />
            ) : (
              <div className={view === "grid" ? "grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3" : "space-y-3"}>
                {filtered.map((project) =>
                  view === "grid" ? (
                    <ProjectCardGrid key={project.id} project={project} onPublish={setPublishTarget} />
                  ) : (
                    <ProjectCardList key={project.id} project={project} onPublish={setPublishTarget} />
                  ),
                )}
              </div>
            )}

            {!loading && !error && projects.length > 0 && (
              <p className="mt-6 text-center text-xs text-muted">
                {format(t.dash.projects.showing, { shown: filtered.length, total: projects.length })}
              </p>
            )}
          </PageFrame>
        </div>
      </div>
      {publishTarget ? (
        <PublishDialog
          project={{
            id: publishTarget.id,
            name: publishTarget.name,
            slug: publishTarget.slug,
            subdomain: publishTarget.subdomain,
          }}
          open
          onOpenChange={(open) => {
            if (!open) setPublishTarget(null);
          }}
        />
      ) : null}
    </AppShell>
  );
}

function EmptyProjects({ search }: { search: string }) {
  const t = useTexts();
  const locale = useLocale();

  return (
    <EmptyPanel
      icon={FolderGit2}
      title={search ? t.dash.projects.noMatches : t.dash.projects.emptyTitle}
      description={search ? t.dash.projects.noMatchesHint : t.dash.projects.emptyDescription}
      action={
        search ? undefined : (
          <Button asChild className={PRIMARY_PILL}>
            <Link href={localizedHref("/dashboard", locale)}>{t.dash.projects.createProject}</Link>
          </Button>
        )
      }
    />
  );
}

function ProjectCardGrid({
  project,
  onPublish,
}: {
  project: Project;
  onPublish: (project: Project) => void;
}) {
  const t = useTexts();
  const locale = useLocale();
  const badge = STATUS_BADGE[project.status] ?? STATUS_BADGE.draft;
  const statusLabels = t.dash.projects.status;
  const statusLabel =
    statusLabels[project.status as keyof typeof statusLabels] ??
    statusLabels.draft;

  return (
    <article className={`${PANEL} group relative flex h-full flex-col overflow-hidden p-2 transition-all hover:-translate-y-0.5 hover:border-cobalt/40 hover:shadow-composer`}>
      {/* Decorative thumbnail in the brand colours */}
      <div
        aria-hidden="true"
        className="flex h-32 items-end justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-cobalt-100 via-cobalt-50 to-lime-soft px-6 pt-5"
      >
        <div className="h-full w-full rounded-t-xl border border-line bg-surface/90 p-3 shadow-panel transition-transform duration-300 group-hover:-translate-y-1">
          <div className="h-1.5 w-10 rounded-full bg-cobalt/70" />
          <div className="mt-3 h-2 w-3/4 rounded-full bg-line" />
          <div className="mt-2 h-2 w-1/2 rounded-full bg-line" />
        </div>
      </div>

      <div className="flex flex-1 flex-col px-4 pb-3 pt-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="min-w-0 flex-1 truncate text-lg font-semibold tracking-tight text-ink">
            <Link href={localizedHref(`/editor/${encodeURIComponent(project.slug)}`, locale)} className="after:absolute after:inset-0 group-hover:text-cobalt">
              {project.name}
            </Link>
          </h3>
          <Badge variant={badge as never}>{statusLabel}</Badge>
        </div>

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted">{project.description || t.dash.projects.noDescription}</p>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4 text-xs text-muted">
          <span>
            {project.framework}
            {project.version > 0 ? ` · v${project.version}` : ""} · {formatDate(project.updatedAt, locale)}
          </span>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="relative z-10"
            onClick={() => onPublish(project)}
          >
            <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
            {t.publish.button}
          </Button>
          {project.websiteUrl && (
            <a
              href={project.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 inline-flex items-center gap-1 rounded-full bg-ok-soft px-2.5 py-1 font-medium text-ok"
            >
              {t.dash.projects.visitSite} <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

function ProjectCardList({
  project,
  onPublish,
}: {
  project: Project;
  onPublish: (project: Project) => void;
}) {
  const t = useTexts();
  const locale = useLocale();
  const badge = STATUS_BADGE[project.status] ?? STATUS_BADGE.draft;
  const statusLabels = t.dash.projects.status;
  const statusLabel =
    statusLabels[project.status as keyof typeof statusLabels] ??
    statusLabels.draft;

  return (
    <article className="group relative flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-surface px-5 py-4 shadow-panel transition-colors hover:border-cobalt/40">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cobalt-50 text-cobalt">
        <FolderGit2 className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink">
          <Link href={localizedHref(`/editor/${encodeURIComponent(project.slug)}`, locale)} className="after:absolute after:inset-0 group-hover:text-cobalt">
            {project.name}
          </Link>
        </p>
        <p className="truncate text-xs text-muted">{project.description || t.dash.projects.noDescription}</p>
        {project.websiteUrl && (
          <a
            href={project.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="relative z-10 mt-1 inline-block break-all text-xs text-ok hover:underline"
          >
            {t.dash.projects.visitPublished}
          </a>
        )}
      </div>

      <Button
        type="button"
        size="sm"
        variant="secondary"
        className="relative z-10"
        onClick={() => onPublish(project)}
      >
        <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
        {t.publish.button}
      </Button>
      <Badge variant={badge as never}>{statusLabel}</Badge>
      <span className="hidden text-xs text-muted sm:block">
        {project.framework}
        {project.version > 0 ? ` · v${project.version}` : ""}
      </span>
      <span className="hidden text-xs text-muted sm:block">{formatDate(project.updatedAt, locale)}</span>
    </article>
  );
}