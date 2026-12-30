/* eslint-disable react-hooks/refs */
/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Monitor,
  Smartphone,
  Tablet,
  Eye,
  History,
  ArrowLeft,
  RotateCcw,
  CheckCircle2,
  CircleAlert,
  ExternalLink,
  GitBranch,
  ShieldCheck,
  LoaderCircle,
  AlertCircle,
  Clock3,
  Check,
  X,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import DocumentEditor from "@/components/editor/document-editor";
import { cn } from "@/lib/utils/cn";
import { SourceView } from "@/components/editor/source-view";
import { GenerationOverlay } from "@/components/editor/generation-overlay";
import { PromptComposer } from "@/components/marketing/prompt-composer";
import { useLocale, useTexts } from "@/lib/i18n/provider";
import { localizedHref } from "@/lib/i18n/routes";
import { LanguageSwitcher } from "@/components/marketing/language-switcher";
import { format } from "@/lib/i18n/texts";
type ProjectVersion = {
  id: number;
  version_number: number;
  source_prompt: string | null;
  status: string;
  created_at: string;
};

type PreviewData = {
  projectId: number;
  projectName: string;
  projectSlug: string;
  versionId: number;
  versionNumber: number;
  html: string;
  prompt?: string | null;
  createdAt?: string;
};

type Viewport = "desktop" | "tablet" | "mobile";
type EditorTab = "design" | "preview" | "code" | "review" | "history";

type ReviewFile = { path: string; passed: number; issues: string[] };
type GithubRepository = {
  fullName: string;
  private: boolean;
  defaultBranch: string;
};

/** Sentinel value in the repository picker that means "create a new repository". */
const NEW_REPOSITORY_OPTION = "__create-new__";

const editorTabs: EditorTab[] = [
  "design",
  "preview",
  "code",
  "review",
  "history",
];

const viewportOptions: {
  id: Viewport;
  icon: typeof Monitor;
}[] = [
  { id: "desktop", icon: Monitor },
  { id: "tablet", icon: Tablet },
  { id: "mobile", icon: Smartphone },
];

export default function EditorPage({
  params,
}: {
  params: Promise<{ projectId: string }>;
}) {
  const t = useTexts();
  const locale = useLocale();
  const [projectSlug, setProjectSlug] = useState("");
  const [projectId, setProjectId] = useState<number | null>(null);
  const [projectName, setProjectName] = useState("");
  const [publicSiteUrl, setPublicSiteUrl] = useState<string | null>(null);
  const [reservedSiteUrl, setReservedSiteUrl] = useState<string | null>(null);
  const [projectVersion, setProjectVersion] = useState<number | null>(null);
  const [prompt, setPrompt] = useState("");
  const [generateError, setGenerateError] = useState("");
  const [viewport, setViewport] = useState<Viewport>("desktop");
  const [activeTab, setActiveTab] = useState<EditorTab>("design");
  const [generating, setGenerating] = useState(false);
  const [previewHtml, setPreviewHtml] = useState("");
  const [previewLoading, setPreviewLoading] = useState(true);
  const [previewError, setPreviewError] = useState<string | null>(null);
  const [previewPath, setPreviewPath] = useState("/");
  const [versions, setVersions] = useState<ProjectVersion[]>([]);
  const [lastChange, setLastChange] = useState("");
  const [exportedRepository, setExportedRepository] = useState("");
  const [restoringVersion, setRestoringVersion] = useState<number | null>(null);
  const [restoreError, setRestoreError] = useState<string | null>(null);
  const [documentEditorReloadKey, setDocumentEditorReloadKey] = useState(0);
  const [reviewFiles, setReviewFiles] = useState<ReviewFile[] | null>(null);
  const [reviewing, setReviewing] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [githubConnected, setGithubConnected] = useState(false);
  const [githubRepositories, setGithubRepositories] = useState<GithubRepository[]>([]);
  const [selectedRepository, setSelectedRepository] = useState("");
  const [githubError, setGithubError] = useState<string | null>(null);
  const [githubCommitUrl, setGithubCommitUrl] = useState<string | null>(null);
  const [exportingToGithub, setExportingToGithub] = useState(false);
  const [newRepoName, setNewRepoName] = useState("");
  const [newRepoPrivate, setNewRepoPrivate] = useState(true);
  const [initialBuild, setInitialBuild] = useState(false);
  const [generationStartedAt, setGenerationStartedAt] = useState<number | null>(null);
  const previewFrameRef = useRef<HTMLIFrameElement>(null);
  const initialPromptLoaded = useRef(false);
  const initialPrompt = useRef("");
  const saveDocumentBeforeGenerate = useRef<() => Promise<boolean>>(
    async () => true,
  );
  const updateDocumentPreview = useCallback((html: string, path: string) => {
    setPreviewHtml(html);
    setPreviewPath(path);
  }, []);
  const registerDocumentSaveHandler = useCallback(
    (handler: () => Promise<boolean>) => {
      saveDocumentBeforeGenerate.current = handler;
    },
    [],
  );

  const loadGithubRepositories = useCallback(async () => {
    try {
      const response = await fetch("/api/github/repositories", {
        credentials: "include",
        cache: "no-store",
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message ?? "Could not load GitHub repositories.");
      const repositories = Array.isArray(result.data?.repositories)
        ? result.data.repositories as GithubRepository[]
        : [];
      setGithubConnected(Boolean(result.data?.connected));
      setGithubRepositories(repositories);
      setSelectedRepository((selected) =>
        repositories.some((repo) => repo.fullName === selected)
          ? selected
          : repositories[0]?.fullName ?? NEW_REPOSITORY_OPTION,
      );
    } catch (error) {
      setGithubError(error instanceof Error ? error.message : "Could not load GitHub repositories.");
    }
  }, []);

  useEffect(() => {
    void loadGithubRepositories();
  }, [loadGithubRepositories]);

  useEffect(() => {
    const status = new URLSearchParams(window.location.search).get("github");
    if (status === "not-configured") {
      setGithubError(t.dash.editor.githubNotConfigured);
    } else if (status === "connection-failed") {
      setGithubError(t.dash.editor.githubConnectionFailed);
    } else if (status === "connected") {
      setGithubError(null);
    }
    if (status) window.history.replaceState({}, "", window.location.pathname);
  }, [t]);


  useEffect(() => {
    const onPreviewNavigation = (event: MessageEvent) => {
      if (event.source !== previewFrameRef.current?.contentWindow) return;
      if (event.data?.target !== "cms-preview" || typeof event.data?.path !== "string") return;
      setPreviewPath(event.data.path);
    };
    window.addEventListener("message", onPreviewNavigation);
    return () => window.removeEventListener("message", onPreviewNavigation);
  }, []);

  const cleanHtml = (value: string): string => {
    let html = value.trim();

    const htmlStart = html.search(/<!doctype\s+html|<html[\s>]/i);

    if (htmlStart !== -1) {
      html = html.slice(htmlStart);
    }

    html = html.replace(/\s*```\s*$/, "").trim();

    return html;
  };

  const loadPreview = useCallback(async () => {
    setPreviewLoading(true);
    setPreviewError(null);

    try {
      const { projectId: routeProjectId } = await params;
      setProjectSlug(routeProjectId);
      const projectResponse = await fetch(
        `/api/projects/${encodeURIComponent(routeProjectId)}`,
        { credentials: "include", cache: "no-store" },
      );
      const projectResult = await projectResponse.json();
      if (!projectResponse.ok) {
        throw new Error(
          projectResult.error?.message ?? "Could not load this project.",
        );
      }

      const project = projectResult.data as
        | {
            id?: number | string;
            slug?: string;
            name?: string;
            initialPrompt?: string | null;
            websiteUrl?: string | null;
            reservedUrl?: string | null;
          }
        | undefined;
      const slug = typeof project?.slug === "string" ? project.slug : "";
      if (!slug) throw new Error("The project API returned no project slug.");

      setProjectSlug(slug);
      setProjectId(Number(project?.id) || null);
      setProjectName(project?.name || slug);
      setPublicSiteUrl(project?.websiteUrl || null);
      setReservedSiteUrl(project?.reservedUrl || null);
      if (!initialPromptLoaded.current && project?.initialPrompt) {
        initialPrompt.current = project.initialPrompt;
        initialPromptLoaded.current = true;
      }

      const response = await fetch(
        `/api/projects/${encodeURIComponent(slug)}/preview`,
        {
          credentials: "include",
          cache: "no-store",
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error?.message ?? "Failed to load website preview.",
        );
      }

      const data = result.data as PreviewData | undefined;

      if (!data) {
        throw new Error("The server returned no project data.");
      }

      setProjectName(data.projectName || slug);
      setProjectVersion(Number(data.versionNumber) || null);

      const html =
        typeof data.html === "string" ? cleanHtml(data.html) : "";

      setPreviewHtml(html);

      if (!html) {
        setPreviewError("The API returned an empty HTML document.");
        return;
      }

      const hasOpeningTag = /<html(?:\s|>)/i.test(html);
      const hasClosingTag = /<\/html\s*>/i.test(html);

      if (!hasOpeningTag || !hasClosingTag) {
        setPreviewError(
          `The saved HTML is incomplete (received ${html.length.toLocaleString()} characters). Check the generation output and database content.`,
        );
        return;
      }
    } catch (error) {
      setPreviewError(
        error instanceof Error ? error.message : "Could not load preview.",
      );
    } finally {
      setPreviewLoading(false);
    }
  }, [params]);

  // A project created from the dashboard prompt arrives here with ?job=<id>:
  // the generation workflow already started on the server, so just follow it.
  const autoJobStarted = useRef(false);
  useEffect(() => {
    if (autoJobStarted.current) return;
    const jobId = new URLSearchParams(window.location.search).get("job");
    if (!jobId || !/^\d+$/.test(jobId)) return;
    autoJobStarted.current = true;
    setGenerationStartedAt(Date.now());

    let cancelled = false;
    setInitialBuild(true);
    setGenerating(true);
    setActiveTab("preview");

    (async () => {
      try {
        // The workflow resends failed AI requests until the model answers, so
        // a job can legitimately run for a long time. Poll for up to 30
        // minutes and ride through transient status-check failures (rate
        // limits, brief network drops) instead of aborting on the first one.
        let statusFailures = 0;
        for (let attempt = 0; attempt < 900; attempt++) {
          await new Promise((resolve) => setTimeout(resolve, 2000));
          if (cancelled) return;

          let job: { status?: string; error_message?: string } | undefined;
          try {
            const statusResponse = await fetch(
              `/api/generate?jobId=${encodeURIComponent(jobId)}`,
              { credentials: "include", cache: "no-store" },
            );
            const statusResult = await statusResponse.json().catch(() => null);
            if (!statusResponse.ok) {
              throw new Error(
                statusResult?.error?.message ?? "Could not check generation status.",
              );
            }
            job = statusResult?.data;
          } catch (statusError) {
            statusFailures += 1;
            if (statusFailures >= 15) throw statusError;
            console.warn(
              "[Editor] Generation status check failed; retrying.",
              statusError,
            );
            continue;
          }
          statusFailures = 0;

          if (job?.status === "succeeded") {
            await loadPreview();
            setDocumentEditorReloadKey((key) => key + 1);
            setActiveTab("design");
            return;
          }

          if (job?.status === "failed") {
            throw new Error(job.error_message ?? "Generation failed. Please try again.");
          }

          if (!["queued", "running"].includes(job?.status ?? "")) {
            throw new Error(`Unexpected generation status: ${String(job?.status)}`);
          }
        }

        throw new Error(
          "Generation is taking longer than expected. Check the job status before retrying.",
        );
      } catch (error) {
        if (cancelled) return;
        console.error("[Editor] Initial generation failed:", error);
        setPrompt(initialPrompt.current);
        setGenerateError(
          error instanceof Error ? error.message : "An unexpected error occurred.",
        );
      } finally {
        if (!cancelled) {
          setInitialBuild(false);
          setGenerating(false);
          setGenerationStartedAt(null);
          window.history.replaceState({}, "", window.location.pathname);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [loadPreview]);

  const loadHistory = useCallback(async (id: number) => {
    try {
      const response = await fetch(`/api/projects/${id}/versions`, {
        credentials: "include",
        cache: "no-store",
      });

      const result = await response.json();

      if (response.ok && Array.isArray(result.data)) {
        setVersions(result.data as ProjectVersion[]);
      }
    } catch (error) {
      console.error("[Editor] Could not load version history:", error);
    }
  }, []);

  useEffect(() => {
    void loadPreview();
  }, [loadPreview]);

  useEffect(() => {
    if (projectId !== null) {
      void loadHistory(projectId);
    }
  }, [projectId, loadHistory, projectVersion]);

  async function handleGenerate() {
    if (!prompt.trim() || generating) return;

    setGenerating(true);
    setGenerateError("");
    setLastChange("");
    setGenerationStartedAt(Date.now());
    setActiveTab("preview");

    try {
      const slug = projectSlug;

      if (!slug.trim()) {
        throw new Error("Missing project slug.");
      }

      const saved = await saveDocumentBeforeGenerate.current();
      if (!saved) {
        throw new Error(t.dash.editor.saveBeforeGenerate);
      }

      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          projectSlug: slug,
          prompt: prompt.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error?.message ?? "Failed to start generation.",
        );
      }

      const jobId = result.data?.jobId;

      if (!jobId) {
        throw new Error("The server did not return a generation job ID.");
      }

      // The workflow resends failed AI requests until the model answers, so a
      // job can legitimately run for a long time. Poll for up to 30 minutes
      // and ride through transient status-check failures (rate limits, brief
      // network drops) instead of aborting on the first one.
      let statusFailures = 0;
      for (let attempt = 0; attempt < 900; attempt++) {
        await new Promise((resolve) => setTimeout(resolve, 2000));

        let job: { status?: string; error_message?: string } | undefined;
        try {
          const statusResponse = await fetch(
            `/api/generate?jobId=${encodeURIComponent(String(jobId))}`,
            {
              credentials: "include",
              cache: "no-store",
            },
          );

          const statusResult = await statusResponse.json().catch(() => null);

          if (!statusResponse.ok) {
            throw new Error(
              statusResult?.error?.message ??
                "Could not check generation status.",
            );
          }

          job = statusResult?.data;
        } catch (statusError) {
          statusFailures += 1;
          if (statusFailures >= 15) throw statusError;
          console.warn(
            "[Editor] Generation status check failed; retrying.",
            statusError,
          );
          continue;
        }
        statusFailures = 0;

        if (job?.status === "succeeded") {
          setLastChange(prompt.trim());
          setPrompt("");
          await loadPreview();
          setDocumentEditorReloadKey((key) => key + 1);
          setActiveTab("design");
          return;
        }

        if (job?.status === "failed") {
          throw new Error(
            job.error_message ?? "Generation failed. Please try again.",
          );
        }

        if (!["queued", "running"].includes(job?.status ?? "")) {
          throw new Error(
            `Unexpected generation status: ${String(job?.status)}`,
          );
        }
      }

      throw new Error(
        "Generation is taking longer than expected. Check the job status before retrying.",
      );
    } catch (error) {
      console.error("[Editor] Generation failed:", error);
      setGenerateError(
        error instanceof Error ? error.message : "An unexpected error occurred.",
      );
    } finally {
      setGenerating(false);
      setGenerationStartedAt(null);
    }
  }

  async function restoreVersion(versionNumber: number) {
    if (restoringVersion !== null) return;
    setRestoringVersion(versionNumber);
    setRestoreError(null);

    try {
      const response = await fetch(
        `/api/documents/${encodeURIComponent(projectSlug)}/restore`,
        {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ versionNumber }),
        },
      );
      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error?.message ?? "Could not restore this version.",
        );
      }

      const restoredVersion = Number(result.data?.versionNumber);
      if (!Number.isSafeInteger(restoredVersion) || restoredVersion < 1) {
        throw new Error("The server did not return the restored version number.");
      }

      setProjectVersion(restoredVersion);
      setDocumentEditorReloadKey((key) => key + 1);
      setActiveTab("design");
      await Promise.all([
        loadPreview(),
        projectId === null ? Promise.resolve() : loadHistory(projectId),
      ]);
    } catch (error) {
      setRestoreError(
        error instanceof Error
          ? error.message
          : "Could not restore this version.",
      );
    } finally {
      setRestoringVersion(null);
    }
  }

  async function runCodeReview() {
    if (!projectSlug || reviewing) return;
    setReviewing(true);
    setReviewError(null);
    try {
      if (!(await saveDocumentBeforeGenerate.current())) {
        throw new Error(t.dash.editor.reviewSaveFirst);
      }
      const response = await fetch(
        `/api/documents/${encodeURIComponent(projectSlug)}/export`,
        { credentials: "include", cache: "no-store" },
      );
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message ?? "Could not load exported project files.");
      const files = result.data?.files;
      if (!files || typeof files !== "object" || Array.isArray(files)) {
        throw new Error("The export API returned no project files.");
      }

      const htmlFiles = Object.entries(files).filter(
        ([path, content]) => path.endsWith(".html") && typeof content === "string",
      ) as Array<[string, string]>;
      if (!htmlFiles.length) throw new Error("The project export contains no HTML pages.");
      const exportedPaths = new Set(htmlFiles.map(([path]) => path));
      const reviewed = htmlFiles.map(([path, html]) => {
        const parsed = new DOMParser().parseFromString(html, "text/html");
        const issues: string[] = [];
        const images = parsed.querySelectorAll("img");
        if (parsed.querySelector("parsererror")) issues.push(t.dash.editor.issueParserError);
        if (!parsed.title.trim()) issues.push(t.dash.editor.issueTitleMissing);
        if (!parsed.body.querySelector("main")) issues.push(t.dash.editor.issueMainMissing);

        for (const image of images) {
          if (!image.hasAttribute("alt")) issues.push(t.dash.editor.issueImageAlt);
          if (!image.getAttribute("src")) issues.push(t.dash.editor.issueImageSrc);
        }

        for (const link of parsed.querySelectorAll('a[href^="/"]')) {
          const href = link.getAttribute("href")!;
          if (href.startsWith("//")) continue;
          const targetUrl = new URL(href, "https://cms-preview.invalid");
          const targetFile = targetUrl.pathname === "/"
            ? "index.html"
            : `${targetUrl.pathname.replace(/^\/|\/$/g, "")}/index.html`;
          if (!exportedPaths.has(targetFile)) {
            issues.push(
              format(t.dash.editor.issueBrokenLink, { path: targetUrl.pathname }),
            );
          }
        }

        return { path, passed: Math.max(0, 3 + images.length * 2 - issues.length), issues };
      });
      setReviewFiles(reviewed);
    } catch (error) {
      setReviewFiles(null);
      setReviewError(error instanceof Error ? error.message : "Could not review this project.");
    } finally {
      setReviewing(false);
    }
  }

  async function exportToGithub() {
    if (!projectSlug || !selectedRepository || exportingToGithub) return;
    setExportingToGithub(true);
    setGithubError(null);
    setGithubCommitUrl(null);
    try {
      if (!(await saveDocumentBeforeGenerate.current())) {
        throw new Error(t.dash.editor.exportSaveFirst);
      }
      const creatingNew = selectedRepository === NEW_REPOSITORY_OPTION;
      if (creatingNew && !newRepoName.trim()) {
        setGithubError(t.dash.editor.repoNameRequired);
        setExportingToGithub(false);
        return;
      }
      const response = await fetch("/api/github/export", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          creatingNew
            ? {
                projectSlug,
                createRepository: true,
                repositoryName: newRepoName.trim(),
                isPrivate: newRepoPrivate,
              }
            : { projectSlug, repository: selectedRepository },
        ),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message ?? "Could not export to GitHub.");
      setGithubCommitUrl(result.data?.commitUrl ?? null);
      setExportedRepository(creatingNew ? newRepoName.trim() : selectedRepository);
    } catch (error) {
      setGithubError(error instanceof Error ? error.message : "Could not export to GitHub.");
    } finally {
      setExportingToGithub(false);
    }
  }

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-canvas text-ink">
      <header className="flex shrink-0 flex-wrap items-center gap-3 px-3 pt-3 sm:px-5">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <Link
            href={localizedHref("/projects", locale)}
            aria-label={t.dash.editor.backToProjects}
            title={t.dash.editor.backToProjects}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-surface text-muted transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <h1 className="truncate text-sm font-semibold tracking-tight text-ink" title={projectName}>
            {projectName || t.dash.editor.loadingProject}
          </h1>
          {projectVersion && <span className="shrink-0 text-xs text-muted">v{projectVersion}</span>}
        </div>

        <nav
          aria-label={t.dash.editor.viewsAria}
          className="order-last flex w-full justify-center overflow-x-auto md:order-none md:w-auto"
        >
          <div className="flex items-center gap-1 rounded-full border border-line bg-surface p-1">
            {editorTabs.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                aria-pressed={activeTab === id}
                className={cn(
                  "h-8 rounded-full px-3.5 text-[13px] font-medium transition-colors",
                  activeTab === id ? "bg-ink text-white" : "text-muted hover:text-ink",
                )}
              >
                {t.dash.editor.tabs[id]}
              </button>
            ))}
          </div>
        </nav>

        <div className="flex flex-1 items-center justify-end gap-2">
          <LanguageSwitcher />
          {(activeTab === "design" || activeTab === "preview") && (
            <div className="hidden items-center rounded-full border border-line bg-surface p-1 sm:flex">
              {viewportOptions.map(({ id, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setViewport(id)}
                  title={t.dash.editor.viewports[id]}
                  aria-label={t.dash.editor.viewports[id]}
                  aria-pressed={viewport === id}
                  className={cn(
                    "flex h-7 w-8 items-center justify-center rounded-full transition-colors",
                    viewport === id ? "bg-cobalt-50 text-cobalt" : "text-muted hover:text-ink",
                  )}
                >
                  <Icon className="h-4 w-4" />
                </button>
              ))}
            </div>
          )}
          {publicSiteUrl && (
            <a
              href={publicSiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-ink px-4 text-xs font-medium text-white transition-colors hover:bg-ink/85"
            >
              {t.dash.editor.liveSite}
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {/* Workspace */}
        <main className="min-h-0 flex-1 overflow-auto">
          {projectSlug && (
            <div className={cn("h-full", activeTab !== "design" && "hidden")}>
              <DocumentEditor
                key={`${projectSlug}-${documentEditorReloadKey}`}
                slug={projectSlug}
                reloadKey={documentEditorReloadKey}
                previewPath={previewPath}
                onVersionChange={setProjectVersion}
                onRenderedHtml={updateDocumentPreview}
                onRegisterSaveHandler={registerDocumentSaveHandler}
                viewport={viewport}
              />
            </div>
          )}

          {/* Preview */}
          {activeTab === "preview" && (
            <div className="flex h-full justify-center p-3 sm:px-5">
              <div
                className={cn(
                  "h-full max-w-full overflow-hidden rounded-2xl border border-line bg-surface shadow-panel transition-[width] duration-300",
                  viewport === "mobile" ? "w-[375px]" : viewport === "tablet" ? "w-[768px]" : "w-full",
                )}
              >
                {initialBuild || generating ? (
                  <GenerationOverlay
                    task={initialBuild ? "new-project" : "changes"}
                    prompt={initialBuild ? initialPrompt.current : prompt}
                    startedAt={generationStartedAt}
                  />
                ) : previewLoading ? (
                  <div role="status" className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
                    <LoaderCircle className="h-6 w-6 animate-spin text-cobalt" />
                    <p className="text-sm font-medium text-ink">{t.dash.editor.loadingPreview}</p>
                  </div>
                ) : previewError ? (
                  <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
                    <AlertCircle className="h-6 w-6 text-danger" />
                    <p className="max-w-lg text-sm leading-6 text-muted">{previewError}</p>
                    <Button variant="outline" onClick={() => void loadPreview()} className="h-9 gap-2 rounded-full px-4 text-xs">
                      <RotateCcw className="h-3.5 w-3.5" />
                      {t.dash.common.tryAgain}
                    </Button>
                  </div>
                ) : (
                  <iframe
                    key={`${projectVersion ?? "current"}-${previewHtml.length}`}
                    ref={previewFrameRef}
                    title={format(t.dash.editor.previewTitle, {
                      name: projectName || t.dash.editor.generatedFallback,
                    })}
                    srcDoc={previewHtml}
                    sandbox="allow-scripts allow-forms allow-popups"
                    referrerPolicy="no-referrer"
                    className="h-full w-full border-0 bg-white"
                  />
                )}
              </div>
            </div>
          )}

          {/* Source code */}
          {activeTab === "code" && (
            <SourceView
              slug={projectSlug}
              version={projectVersion}
              fallbackHtml={previewHtml}
              beforeLoad={() => saveDocumentBeforeGenerate.current()}
            />
          )}

          {activeTab === "review" && (
            <section className="mx-auto max-w-4xl space-y-6 p-4 sm:p-7 lg:p-9">
              <div className="flex flex-wrap items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cobalt-50">
                  <ShieldCheck className="h-[18px] w-[18px] text-cobalt" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2 className="text-2xl font-semibold tracking-[-0.03em] text-ink">{t.dash.editor.reviewTitle}</h2>
                  <p className="mt-1 text-xs leading-5 text-muted">
                    {t.dash.editor.reviewDescription}
                  </p>
                </div>
                <Button
                  type="button"
                  onClick={() => void runCodeReview()}
                  disabled={reviewing || !projectSlug}
                  className="h-9 gap-2 rounded-full bg-cobalt px-4 text-xs text-white hover:bg-cobalt-600"
                >
                  {reviewing ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                  {reviewing ? t.dash.editor.reviewing : t.dash.editor.runReview}
                </Button>
              </div>

              {reviewError && (
                <p role="alert" className="rounded-lg bg-danger-soft p-3 text-xs text-danger">
                  {reviewError}
                </p>
              )}
              {reviewFiles && (
                <div className="space-y-2">
                  {reviewFiles.map((file) => (
                    <div key={file.path} className="rounded-2xl border border-line bg-surface p-4 shadow-panel">
                      <div className="flex items-center gap-2">
                        {file.issues.length ? (
                          <CircleAlert className="h-4 w-4 text-warn" />
                        ) : (
                          <CheckCircle2 className="h-4 w-4 text-ok" />
                        )}
                        <span className="min-w-0 flex-1 truncate font-mono text-xs text-ink">{file.path}</span>
                        <span className="text-[10px] text-muted">
                          {format(t.dash.editor.checksPassed, { count: String(file.passed) })}
                        </span>
                      </div>
                      {file.issues.length > 0 && (
                        <ul className="mt-3 space-y-1 pl-6 text-[11px] text-warn">
                          {file.issues.map((issue, index) => <li key={`${file.path}-${index}`}>{issue}</li>)}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}
              {!reviewFiles && !reviewError && !reviewing && (
                <p className="rounded-3xl border border-dashed border-line-strong bg-surface p-8 text-center text-xs text-muted">
                  {t.dash.editor.reviewEmpty}
                </p>
              )}

              <div className="rounded-3xl border border-line bg-surface p-5 shadow-panel sm:p-7">
                <div className="flex flex-wrap items-start gap-3">
                  <GitBranch className="mt-0.5 h-5 w-5 text-ink" />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm font-semibold text-ink">{t.dash.editor.exportTitle}</h3>
                    <p className="mt-1 text-xs leading-5 text-muted">
                      {t.dash.editor.exportDescription}
                    </p>
                  </div>
                  {!githubConnected ? (
                    <Button
                      asChild
                      variant="outline"
                      className="h-9 gap-2 rounded-full px-4 text-xs"
                    >
                      <a href={`/api/github/connect?returnTo=${encodeURIComponent(localizedHref(projectId ? `/editor/${projectId}` : "/projects", locale))}`}>
                        <GitBranch className="h-3.5 w-3.5" />
                        {t.dash.editor.connectGithub}
                      </a>
                    </Button>
                  ) : (
                    <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                      <select
                        aria-label={t.dash.editor.githubAria}
                        value={selectedRepository}
                        onChange={(event) => setSelectedRepository(event.target.value)}
                        className="h-9 min-w-48 rounded-full border border-line-strong bg-surface px-3 text-xs text-ink"
                      >
                        <option value={NEW_REPOSITORY_OPTION}>
                          {t.dash.editor.createNewRepo}
                        </option>
                        {githubRepositories.map((repo) => (
                          <option key={repo.fullName} value={repo.fullName}>
                            {repo.fullName}{repo.private ? ` (${t.dash.editor.private})` : ""}
                          </option>
                        ))}
                      </select>
                      {selectedRepository === NEW_REPOSITORY_OPTION && (
                        <>
                          <input
                            aria-label={t.dash.editor.newRepoNameAria}
                            value={newRepoName}
                            onChange={(event) => setNewRepoName(event.target.value)}
                            placeholder="repository-name"
                            maxLength={100}
                            className="h-9 w-44 rounded-full border border-line-strong bg-surface px-3 text-xs text-ink placeholder:text-muted/70"
                          />
                          <label className="flex h-9 items-center gap-1.5 text-[11px] text-muted">
                            <input
                              type="checkbox"
                              checked={newRepoPrivate}
                              onChange={(event) => setNewRepoPrivate(event.target.checked)}
                              className="h-3.5 w-3.5 rounded border-line-strong"
                            />
                            {t.dash.editor.private}
                          </label>
                        </>
                      )}
                      <Button
                        type="button"
                        onClick={() => void exportToGithub()}
                        disabled={
                          !selectedRepository ||
                          (selectedRepository === NEW_REPOSITORY_OPTION && !newRepoName.trim()) ||
                          exportingToGithub
                        }
                        className="h-9 gap-2 rounded-full bg-cobalt px-4 text-xs text-white hover:bg-cobalt-600"
                      >
                        {exportingToGithub && <LoaderCircle className="h-3.5 w-3.5 animate-spin" />}
                        {exportingToGithub ? t.dash.editor.exporting : t.dash.editor.export}
                      </Button>
                    </div>
                  )}
                </div>
                {githubConnected && githubRepositories.length === 0 && (
                  <p className="mt-3 text-[11px] text-muted">{t.dash.editor.noReposHint}</p>
                )}
                {githubError && <p role="alert" className="mt-3 text-xs text-danger">{githubError}</p>}
                {githubCommitUrl && (
                  <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-line bg-canvas p-3.5 text-sm">
                    <GitBranch className="h-4 w-4 text-ink" aria-hidden="true" />
                    <span className="min-w-0 truncate font-medium">{String(exportedRepository).replace("/", " / ")}</span>
                    <a
                      href={githubCommitUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="ml-auto inline-flex items-center gap-1.5 text-xs text-ok hover:underline"
                    >
                      <Check className="h-4 w-4" aria-hidden="true" />
                      {t.dash.editor.exported}
                    </a>
                  </div>
                )}
              </div>
            </section>
          )}

          {/* Version history */}
          {activeTab === "history" && (
            <section className="mx-auto max-w-4xl p-4 sm:p-7 lg:p-9">
              <div className="mb-7 flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cobalt-50">
                  <History className="h-[18px] w-[18px] text-cobalt" />
                </div>

                <div>
                  <h2 className="text-2xl font-semibold tracking-[-0.03em] text-ink">
                    {t.dash.editor.versionHistory}
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-muted">
                    {t.dash.editor.versionHistoryDescription}
                  </p>
                </div>

                <Badge
                  variant="outline"
                  className="ml-auto text-muted"
                >
                  {versions.length === 1
                    ? format(t.dash.editor.versionsOne, { count: String(versions.length) })
                    : format(t.dash.editor.versionsMany, { count: String(versions.length) })}
                </Badge>
              </div>

              {restoreError && (
                <p
                  role="alert"
                  className="mb-4 rounded-lg bg-danger-soft px-3 py-2 text-xs text-danger"
                >
                  {restoreError}
                </p>
              )}

              {versions.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line-strong bg-surface px-6 py-16 text-center">
                  <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-cobalt-50">
                    <Clock3 className="h-5 w-5 text-cobalt" />
                  </div>

                  <h3 className="text-sm font-medium text-ink">
                    {t.dash.editor.noVersionsTitle}
                  </h3>
                  <p className="mt-2 max-w-xs text-xs leading-5 text-muted">
                    {t.dash.editor.noVersionsDescription}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {versions.map((version) => {
                    const isCurrent =
                      version.version_number === projectVersion;
                    const isReady = version.status === "ready";

                    return (
                      <div
                        key={version.id}
                        className={cn(
                          "group flex flex-wrap items-center gap-3 rounded-2xl border px-4 py-4 transition-colors sm:gap-4 sm:px-5",
                          isCurrent
                            ? "border-lime bg-lime-soft"
                            : "border-line bg-surface hover:border-line-strong",
                        )}
                      >
                        <div className="flex shrink-0 items-center gap-2 text-sm font-medium text-ink">
                          <History className="h-4 w-4" aria-hidden="true" />
                          {format(t.dash.editor.versionNumber, {
                            number: String(version.version_number),
                          })}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="break-words text-[13px] font-medium leading-5 text-ink">
                            {version.source_prompt || t.dash.editor.websiteVersionFallback}
                          </p>

                          <p className="mt-1.5 text-[11px] text-muted">
                            {version.created_at
                              ? new Date(version.created_at).toLocaleString(locale)
                              : t.dash.common.dateUnavailable}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          {!isReady && (
                            <Badge variant="outline" className="border-line bg-canvas px-2 py-1 text-[10px] text-muted">
                              {version.status}
                            </Badge>
                          )}
                          {isCurrent && <span className="text-xs font-medium text-ink">{t.dash.editor.current}</span>}
                          {!isCurrent && isReady && (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                void restoreVersion(version.version_number)
                              }
                              disabled={restoringVersion !== null}
                              className="h-8 rounded-full px-3.5 text-[11px]"
                            >
                              {restoringVersion === version.version_number
                                ? t.dash.editor.restoring
                                : t.dash.editor.restore}
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </main>

        {/* AI prompt composer */}
        <footer className="shrink-0 px-3 sm:px-5">
          {lastChange && (
            <div role="status" className="animate-fade-up mx-auto mb-2 flex max-w-[720px] items-start gap-2 text-[13px]">
              <div className="min-w-0 flex-1 space-y-1.5">
                <p className="ml-auto line-clamp-2 w-fit max-w-[85%] rounded-2xl rounded-br-md bg-ink px-3.5 py-2 text-white">
                  {lastChange}
                </p>
                <p className="w-fit rounded-2xl rounded-bl-md bg-surface px-3.5 py-2 text-ink ring-1 ring-line">
                  {t.dash.editor.done}
                </p>
              </div>
              <button type="button" onClick={() => setLastChange("")} aria-label={t.dash.editor.dismiss} className="rounded-full p-1.5 text-muted hover:text-ink">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
          <div className="hero-prompt mx-auto w-full max-w-[720px]">
            <PromptComposer
              id="ai-prompt"
              placeholder={t.dash.editor.promptPlaceholder}
              value={prompt}
              onValueChange={(next) => {
                setPrompt(next);
                setGenerateError("");
              }}
              onSubmit={() => void handleGenerate()}
              busy={generating}
              busyMessage={initialBuild ? t.dash.editor.buildingPrompt : t.dash.editor.generatingVersion}
              errorMessage={generateError}
              disabled={!projectSlug}
              submitLabel={t.dash.editor.generate}
            />
          </div>
        </footer>
      </div>
    </div>
  );
}
