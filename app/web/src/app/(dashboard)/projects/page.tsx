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
} from "lucide-react";

import { AppShell, type NavItem } from "@/components/layout/app-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { EmptyPanel, GLASS_PILL, PageFrame, PANEL, PRIMARY_PILL } from "@/components/layout/page-hero";
import { useSessionUser } from "@/lib/use-session-user";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const sidebarItems: NavItem[] = [
  { label: "Dashboard", href: "/dashboard/customer" },
  { label: "Projects", href: "/projects" },
  { label: "Deployments", href: "/deployments" },
  { label: "Domains", href: "/domains" },
  { label: "Settings", href: "/profile/customer/settings" },
];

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
  {
    variant:
      | "default"
      | "secondary"
      | "destructive"
      | "outline"
      | "success"
      | "warning";
    label: string;
  }
> = {
  draft: { variant: "secondary", label: "Draft" },
  generating: { variant: "warning", label: "Generating" },
  ready: { variant: "success", label: "Ready" },
  published: { variant: "default", label: "Published" },
  archived: { variant: "secondary", label: "Archived" },
  failed: { variant: "destructive", label: "Failed" },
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
      name: String(project.name ?? "Untitled project"),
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

function formatDate(value: string | null): string {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(date);
}

export default function ProjectsPage() {
  const sessionUser = useSessionUser();
  const [view, setView] = useState<"grid" | "list">("grid");
  const [search, setSearch] = useState("");
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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
              `Could not load projects (${response.status}).`,
          ),
        );
      }

      setProjects(normalizeProjects(result));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "An unexpected error occurred while loading projects.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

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
      <PageFrame
        eyebrow="Your workspace"
        icon={FolderGit2}
        title="Projects"
        description="Manage and monitor your generated websites."
        actions={
          <Button asChild size="sm" className={`gap-2 ${PRIMARY_PILL}`}>
            <Link href="/dashboard/customer">
              <Plus className="h-4 w-4" aria-hidden="true" />
              New project
            </Link>
          </Button>
        }
      >
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <div className="relative min-w-52 max-w-sm flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <Input
              aria-label="Search projects"
              placeholder="Search projects..."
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
            aria-label="Refresh projects"
            title="Refresh projects"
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
              <TabsTrigger value="grid" aria-label="Grid view" className="rounded-full data-[state=active]:bg-ink data-[state=active]:text-white">
                <LayoutGrid className="h-4 w-4" />
              </TabsTrigger>
              <TabsTrigger value="list" aria-label="List view" className="rounded-full data-[state=active]:bg-ink data-[state=active]:text-white">
                <List className="h-4 w-4" />
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {loading ? (
          <div className={`${PANEL} p-16 text-center`}>
            <RefreshCw className="mx-auto mb-3 h-6 w-6 animate-spin text-cobalt" />
            <p className="text-sm text-muted">Loading your projects...</p>
          </div>
        ) : error ? (
          <div role="alert" className="rounded-3xl bg-danger-soft p-6">
            <h3 className="font-medium text-danger">Could not load projects</h3>
            <p className="mt-2 text-sm text-danger">{error}</p>
            <Button type="button" variant="outline" className="mt-4 rounded-full" onClick={() => void loadProjects()}>
              Try again
            </Button>
          </div>
        ) : filtered.length === 0 ? (
          <EmptyProjects search={search} />
        ) : (
          <div className={view === "grid" ? "grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3" : "space-y-3"}>
            {filtered.map((project) =>
              view === "grid" ? (
                <ProjectCardGrid key={project.id} project={project} />
              ) : (
                <ProjectCardList key={project.id} project={project} />
              ),
            )}
          </div>
        )}

        {!loading && !error && projects.length > 0 && (
          <p className="mt-6 text-center text-xs text-muted">
            Showing {filtered.length} of {projects.length} projects
          </p>
        )}
      </PageFrame>
    </AppShell>
  );
}

function EmptyProjects({ search }: { search: string }) {
  return (
    <EmptyPanel
      icon={FolderGit2}
      title={search ? "No matching projects" : "No projects yet"}
      description={search ? "Try a different search term." : "Create your first project and generate a website with AI."}
      action={
        search ? undefined : (
          <Button asChild className={PRIMARY_PILL}>
            <Link href="/projects/new">Create project</Link>
          </Button>
        )
      }
    />
  );
}

function ProjectCardGrid({ project }: { project: Project }) {
  const badge = STATUS_BADGE[project.status] ?? STATUS_BADGE.draft;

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
            <Link href={`/editor/${encodeURIComponent(project.slug)}`} className="after:absolute after:inset-0 group-hover:text-cobalt">
              {project.name}
            </Link>
          </h3>
          <Badge variant={badge.variant as never}>{badge.label}</Badge>
        </div>

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted">{project.description || "No description provided."}</p>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4 text-xs text-muted">
          <span>
            {project.framework}
            {project.version > 0 ? ` · v${project.version}` : ""} · {formatDate(project.updatedAt)}
          </span>
          {project.websiteUrl && (
            <a
              href={project.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 inline-flex items-center gap-1 rounded-full bg-ok-soft px-2.5 py-1 font-medium text-ok"
            >
              Visit site <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

function ProjectCardList({ project }: { project: Project }) {
  const badge = STATUS_BADGE[project.status] ?? STATUS_BADGE.draft;

  return (
    <article className="group relative flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-surface px-5 py-4 shadow-panel transition-colors hover:border-cobalt/40">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cobalt-50 text-cobalt">
        <FolderGit2 className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink">
          <Link href={`/editor/${encodeURIComponent(project.slug)}`} className="after:absolute after:inset-0 group-hover:text-cobalt">
            {project.name}
          </Link>
        </p>
        <p className="truncate text-xs text-muted">{project.description || "No description provided."}</p>
        {project.websiteUrl && (
          <a
            href={project.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="relative z-10 mt-1 inline-block break-all text-xs text-ok hover:underline"
          >
            Visit published site
          </a>
        )}
      </div>

      <Badge variant={badge.variant as never}>{badge.label}</Badge>
      <span className="hidden text-xs text-muted sm:block">
        {project.framework}
        {project.version > 0 ? ` · v${project.version}` : ""}
      </span>
      <span className="hidden text-xs text-muted sm:block">{formatDate(project.updatedAt)}</span>
    </article>
  );
}
