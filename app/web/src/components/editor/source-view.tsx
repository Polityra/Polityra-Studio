"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, Download, FileArchive, FileCode2, Folder, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { createZip } from "@/lib/zip";
import { useTexts } from "@/lib/i18n/provider";

const HTML_TOKENS = /<!--[\s\S]*?-->|<!doctype[^>]*>|<\/?[a-zA-Z][^>]*>|[^<]+/gi;
const VOID_TAGS = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);

function formatHtml(html: string): string {
  const lines: string[] = [];
  let depth = 0;

  for (const raw of html.match(HTML_TOKENS) ?? []) {
    const token = raw.trim();
    if (!token) continue;
    if (token.startsWith("</")) depth = Math.max(0, depth - 1);
    lines.push(`${"  ".repeat(depth)}${token}`);

    const tag = token.match(/^<([a-zA-Z][\w:-]*)/)?.[1]?.toLowerCase();
    if (tag && !VOID_TAGS.has(tag) && !token.endsWith("/>")) depth += 1;
  }

  return lines.join("\n");
}

/** Turns flat paths into indented folder and file rows. */
function treeRows(paths: string[]) {
  const rows: { key: string; name: string; depth: number; path: string | null }[] = [];
  const seen = new Set<string>();

  for (const path of [...paths].sort()) {
    const parts = path.split("/");
    parts.forEach((name, depth) => {
      const key = parts.slice(0, depth + 1).join("/");
      const isFile = depth === parts.length - 1;
      if (!isFile && seen.has(`${key}/`)) return;
      seen.add(`${key}/`);
      rows.push({ key: isFile ? key : `${key}/`, name: isFile ? name : `${name}/`, depth, path: isFile ? path : null });
    });
  }

  return rows;
}

interface SourceViewProps {
  slug: string;
  version: number | null;
  /** Shown as index.html if the project files cannot be loaded. */
  fallbackHtml: string;
  /** Save pending edits first, so the files match what is on screen. */
  beforeLoad: () => Promise<boolean>;
}

export function SourceView({ slug, version, fallbackHtml, beforeLoad }: SourceViewProps) {
  const t = useTexts();
  const [files, setFiles] = useState<Record<string, string> | null>(null);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [copied, setCopied] = useState(false);
  // Held in a ref so a new callback or preview string does not refetch.
  const latest = useRef({ beforeLoad, fallbackHtml });

  useEffect(() => {
    latest.current = { beforeLoad, fallbackHtml };
  });

  useEffect(() => {
    if (!slug) return;
    let cancelled = false;

    async function load() {
      setLoading(true);
      setNotice("");
      try {
        if (!(await latest.current.beforeLoad())) throw new Error(t.dash.editorSource.saveChangesFailed);
        const response = await fetch(`/api/documents/${encodeURIComponent(slug)}/export`, {
          credentials: "include",
          cache: "no-store",
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.error?.message ?? "Could not load the project files.");

        const entries = Object.entries(result.data?.files ?? {}).filter(
          (entry): entry is [string, string] => typeof entry[1] === "string",
        );
        if (!entries.length) throw new Error("The export returned no files.");
        if (cancelled) return;

        const next = Object.fromEntries(entries);
        setFiles(next);
        setSelected((current) => (current in next ? current : "index.html" in next ? "index.html" : entries[0][0]));
      } catch (error) {
        if (cancelled) return;
        const html = latest.current.fallbackHtml;
        const reason = error instanceof Error ? error.message : "Could not load the project files.";
        setFiles(html ? { "index.html": html } : null);
        setSelected("index.html");
        setNotice(html ? `${reason} ${t.dash.editorSource.showingCurrentPage}` : reason);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [slug, version, t]);

  const content = files?.[selected] ?? "";
  const shown = selected.endsWith(".html") ? formatHtml(content) : content;

  async function copy() {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setNotice(t.dash.editorSource.clipboardFailed);
    }
  }

  function saveBlob(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function download() {
    saveBlob(new Blob([content], { type: "text/plain;charset=utf-8" }), selected.split("/").pop() || "file");
  }

  function downloadAll() {
    if (!files) return;
    saveBlob(createZip(files), `${slug || "website"}${version ? `-v${version}` : ""}.zip`);
  }

  return (
    <section className="flex h-full min-h-[360px] flex-col gap-2 p-3 sm:px-5">
      {notice && <p role="status" className="rounded-2xl bg-warn-soft px-4 py-2 text-xs text-warn">{notice}</p>}

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl bg-night font-mono text-[12px] text-white/70 md:flex-row">
        {loading ? (
          <p role="status" className="m-auto flex items-center gap-2 p-6">
            <LoaderCircle className="h-4 w-4 animate-spin" />
            {t.dash.editorSource.loading}
          </p>
        ) : !files ? (
          <p className="m-auto p-6 text-center">{t.dash.editorSource.empty}</p>
        ) : (
          <>
            <nav aria-label={t.dash.editorSource.filesAria} className="max-h-40 shrink-0 overflow-auto border-b border-white/10 p-3 leading-6 md:max-h-none md:w-60 md:border-b-0 md:border-r">
              {treeRows(Object.keys(files)).map((row) =>
                row.path === null ? (
                  <p key={row.key} className="flex items-center gap-2 px-2 py-0.5" style={{ paddingLeft: row.depth * 16 + 8 }}>
                    <Folder className="h-3.5 w-3.5 shrink-0 text-lime" aria-hidden="true" />
                    {row.name}
                  </p>
                ) : (
                  <button
                    key={row.key}
                    type="button"
                    onClick={() => setSelected(row.path!)}
                    aria-current={selected === row.path}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-lg px-2 py-0.5 text-left transition-colors",
                      selected === row.path ? "bg-white/10 text-white" : "hover:bg-white/5",
                    )}
                    style={{ paddingLeft: row.depth * 16 + 8 }}
                  >
                    <FileCode2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{row.name}</span>
                  </button>
                ),
              )}
            </nav>

            <div className="flex min-h-0 min-w-0 flex-1 flex-col">
              <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2">
                <span className="min-w-0 flex-1 truncate text-white">{selected}</span>
                <Button type="button" size="sm" onClick={() => void copy()} aria-label={t.dash.editorSource.copyFileAria} className="h-8 gap-1.5 rounded-full px-3 font-sans text-xs bg-white/10 text-white hover:bg-white/20">
                  {copied ? <Check className="h-3.5 w-3.5 text-lime" /> : <Copy className="h-3.5 w-3.5" />}
                  <span className="hidden sm:inline">{copied ? t.dash.editorSource.copied : t.dash.editorSource.copy}</span>
                </Button>
                <Button type="button" size="sm" onClick={download} aria-label={t.dash.editorSource.downloadFileAria} title={t.dash.editorSource.downloadFileAria} className="h-8 gap-1.5 rounded-full px-3 font-sans text-xs bg-white/10 text-white hover:bg-white/20">
                  <Download className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t.dash.editorSource.file}</span>
                </Button>
                <Button type="button" size="sm" onClick={downloadAll} aria-label={t.dash.editorSource.downloadAllAria} title={t.dash.editorSource.downloadAllAria} className="h-8 gap-1.5 rounded-full px-3 font-sans text-xs bg-lime text-ink hover:bg-lime/85">
                  <FileArchive className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{t.dash.editorSource.downloadAll}</span>
                </Button>
              </div>
              <pre className="min-h-0 flex-1 overflow-auto p-4 leading-5">
                <code className="whitespace-pre-wrap [overflow-wrap:anywhere]">{shown}</code>
              </pre>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
