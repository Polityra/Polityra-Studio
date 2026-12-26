"use client";

/* eslint-disable react-hooks/set-state-in-effect */
import {
  DRAG_MIME,
  describeComponents,
  getPalette,
  insertNode,
  createNode,
  moveNode,
  removeNode,
  duplicateNode,
  shiftNode,
  setProp,
  setStyle,
  renderPage,
  renderRoot,
  type BridgeToHost,
  type Field,
  type Node,
  type PageDocument,
  type PropSchema,
} from "@cms/component-library";
import {
  Check,
  ChevronDown,
  CircleAlert,
  ImagePlus,
  Box,
  Layers,
  PanelBottom,
  PanelTop,
  LoaderCircle,
  Redo2,
  Save,
  Undo2,
  Plus,
  X,
} from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { useTexts } from "@/lib/i18n/provider";
import { format } from "@/lib/i18n/texts";

type DocumentResponse = {
  data?: {
    document: PageDocument;
    versionNumber: number;
  };
  error?: { message?: string };
};

type Props = {
  slug: string;
  reloadKey: number;
  previewPath: string;
  onVersionChange: (version: number) => void;
  onRenderedHtml: (html: string, path: string) => void;
  onRegisterSaveHandler: (handler: () => Promise<boolean>) => void;
  /** Width of the canvas, so the editor's device toggle works here too. */
  viewport?: "desktop" | "tablet" | "mobile";
};

const palette = getPalette();
const componentDefinitions = describeComponents();

export default function DocumentEditor({
  slug,
  reloadKey,
  previewPath,
  onVersionChange,
  onRenderedHtml,
  onRegisterSaveHandler,
  viewport = "desktop",
}: Props) {
  const t = useTexts();
  const [document, setDocument] = useState<PageDocument | null>(null);
  const [pagePath, setPagePath] = useState("/");
  const [canvasHtml, setCanvasHtml] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<"saved" | "saving" | "error">(
    "saved",
  );
  const [saveError, setSaveError] = useState<string | null>(null);
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const frameRef = useRef<HTMLIFrameElement>(null);
  const documentRef = useRef<PageDocument | null>(null);
  const versionRef = useRef(0);
  const pendingRef = useRef<PageDocument | null>(null);
  const dirtyRef = useRef(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pastRef = useRef<PageDocument[]>([]);
  const futureRef = useRef<PageDocument[]>([]);
  const activeSaveRef = useRef<Promise<boolean> | null>(null);
  const saveDocumentRef = useRef<() => Promise<boolean>>(async () => true);

  const currentPage = document?.pages.find((page) => page.path === pagePath);
  const selectedNode = useMemo(
    () =>
      currentPage?.root
        ? findNode(currentPage.root, selectedId)
        : null,
    [currentPage, selectedId],
  );
  const selectedDefinition = selectedNode
    ? componentDefinitions.find((definition) => definition.type === selectedNode.type)
    : undefined;

  const postToCanvas = useCallback((message: Record<string, unknown>) => {
    frameRef.current?.contentWindow?.postMessage(
      { target: "cms-bridge", ...message },
      "*",
    );
  }, []);

  const renderDocument = useCallback(
    (doc: PageDocument, path: string) => {
      const routes = JSON.stringify(doc.pages.map((page) => page.path)).replace(/</g, "\\u003c");
      const navigationBridge =
        `<script>(function(){var routes=${routes};var current=${JSON.stringify(path)};var base="https://cms-preview.invalid"+(current==="/"?"/":current);document.addEventListener("click",function(event){var link=event.target.closest&&event.target.closest("a[href]");if(!link)return;var href=link.getAttribute("href");if(!href||href.charAt(0)==="#"||href.indexOf("//")===0)return;var url=new URL(href,base);if(url.origin!=="https://cms-preview.invalid"||!routes.includes(url.pathname)||url.pathname===current)return;event.preventDefault();parent.postMessage({target:"cms-preview",path:url.pathname},"*");});})();</script>`;
      const html = renderPage(doc, path, { mode: "preview", tailwind: "cdn" });
      onRenderedHtml(html.replace("</body>", `${navigationBridge}</body>`), path);
    },
    [onRenderedHtml],
  );

  useEffect(() => {
    saveDocumentRef.current = async () => {
      if (!slug) return false;
      if (activeSaveRef.current) {
        const saved = await activeSaveRef.current;
        if (saved && pendingRef.current) return saveDocumentRef.current();
        return saved;
      }

      const snapshot = pendingRef.current ?? documentRef.current;
      if (!snapshot || !dirtyRef.current) return true;

      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }

      pendingRef.current = null;
      setSaveState("saving");
      setSaveError(null);

      const savePromise = (async () => {
        try {
          const response = await fetch(
            `/api/documents/${encodeURIComponent(slug)}`,
            {
              method: "PUT",
              credentials: "include",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                document: snapshot,
                baseVersion: versionRef.current,
                coalesce: true,
              }),
            },
          );
          const result = (await response.json()) as DocumentResponse;

          if (!response.ok) {
            throw new Error(
              result.error?.message ?? t.dash.editorCanvas.saveFailed,
            );
          }

          const version = result.data?.versionNumber;
          if (typeof version !== "number" || !Number.isSafeInteger(version)) {
            throw new Error("The server did not return a saved version number.");
          }

          versionRef.current = version;
          onVersionChange(version);
          if (documentRef.current === snapshot && !pendingRef.current) {
            dirtyRef.current = false;
            setIsDirty(false);
            setSaveState("saved");
          }
          return true;
        } catch (error) {
          pendingRef.current = snapshot;
          setSaveState("error");
          setSaveError(
            error instanceof Error
              ? error.message
              : t.dash.editorCanvas.saveFailed,
          );
          return false;
        } finally {
          if (pendingRef.current && pendingRef.current !== snapshot) {
            saveTimerRef.current = setTimeout(
              () => void saveDocumentRef.current(),
              800,
            );
          }
        }
      })();
      activeSaveRef.current = savePromise;
      const saved = await savePromise;
      if (activeSaveRef.current === savePromise) activeSaveRef.current = null;
      if (saved && pendingRef.current) return saveDocumentRef.current();
      return saved;
    };
  }, [onVersionChange, slug, t]);

  useEffect(() => {
    onRegisterSaveHandler(() => saveDocumentRef.current());
  }, [onRegisterSaveHandler]);

  const queueSave = useCallback(
    (next: PageDocument) => {
      pendingRef.current = next;
      dirtyRef.current = true;
      setIsDirty(true);
      setSaveState("saving");
      setSaveError(null);
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(
        () => void saveDocumentRef.current(),
        800,
      );
    },
    [],
  );

  const loadDocument = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    setSaveError(null);
    setSaveState("saved");
    setDocument(null);
    documentRef.current = null;
    dirtyRef.current = false;
    pendingRef.current = null;
    pastRef.current = [];
    futureRef.current = [];
    setCanUndo(false);
    setCanRedo(false);
    setIsDirty(false);
    setSelectedId(null);

    try {
      const response = await fetch(
        `/api/documents/${encodeURIComponent(slug)}`,
        { credentials: "include", cache: "no-store" },
      );
      const result = (await response.json()) as DocumentResponse;

      if (!response.ok) {
        throw new Error(result.error?.message ?? "Could not load the document.");
      }

      if (!result.data?.document) {
        throw new Error("The API returned no editable document.");
      }

      const doc = result.data.document;
      documentRef.current = doc;
      versionRef.current = result.data.versionNumber;
      setDocument(doc);
      const path = doc.pages.some((page) => page.path === "/") ? "/" : doc.pages[0]?.path ?? "/";
      setPagePath(path);
      setCanvasHtml(renderPage(doc, path, { mode: "edit", tailwind: "cdn" }));
      onVersionChange(result.data.versionNumber);
      renderDocument(doc, path);
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Could not load the document.",
      );
    } finally {
      setLoading(false);
    }
  }, [onVersionChange, renderDocument, slug]);

  useEffect(() => {
    void loadDocument();
  }, [loadDocument, reloadKey]);

  useEffect(() => {
    if (document?.pages.some((page) => page.path === previewPath) && previewPath !== pagePath) {
      setPagePath(previewPath);
      setSelectedId(null);
    }
  }, [document, pagePath, previewPath]);

  useEffect(
    () => () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    },
    [],
  );

  useEffect(() => {
    if (!document || !currentPage) return;
    postToCanvas({
      type: "set-html",
      html: renderRoot(document, pagePath, { mode: "edit" }),
      selectId: selectedId,
    });
    renderDocument(document, pagePath);
  }, [currentPage, document, pagePath, postToCanvas, renderDocument, selectedId]);

  const commit = useCallback(
    (mutate: (root: Node[]) => { root: Node[]; error?: string }) => {
      const doc = documentRef.current;
      if (!doc) return;
      const page = doc.pages.find((item) => item.path === pagePath);
      if (!page) return;

      const result = mutate(page.root);
      if (result.error) {
        setSaveError(result.error);
        return;
      }

      const next = {
        ...doc,
        pages: doc.pages.map((item) =>
          item.path === pagePath ? { ...item, root: result.root } : item,
        ),
      };
      pastRef.current = [...pastRef.current.slice(-49), doc];
      futureRef.current = [];
      setCanUndo(true);
      setCanRedo(false);
      documentRef.current = next;
      setDocument(next);
      queueSave(next);
    },
    [pagePath, queueSave],
  );

  const undo = useCallback(() => {
    const previous = pastRef.current.pop();
    const current = documentRef.current;
    if (!previous || !current) return;
    futureRef.current = [...futureRef.current, current];
    setCanUndo(pastRef.current.length > 0);
    setCanRedo(true);
    documentRef.current = previous;
    setDocument(previous);
    queueSave(previous);
  }, [queueSave]);

  const redo = useCallback(() => {
    const next = futureRef.current.pop();
    const current = documentRef.current;
    if (!next || !current) return;
    pastRef.current = [...pastRef.current, current];
    setCanUndo(true);
    setCanRedo(futureRef.current.length > 0);
    documentRef.current = next;
    setDocument(next);
    queueSave(next);
  }, [queueSave]);

  useEffect(() => {
    const onMessage = (event: MessageEvent<BridgeToHost>) => {
      if (event.source !== frameRef.current?.contentWindow) return;
      const message = event.data;
      if (!message || message.source !== "cms-editor") return;

      if (message.type === "ready") {
        const doc = documentRef.current;
        if (doc) {
          postToCanvas({
            type: "set-html",
            html: renderRoot(doc, pagePath, { mode: "edit" }),
            selectId: selectedId,
          });
        }
      } else if (message.type === "select") {
        setSelectedId(message.nodeId);
      } else if (message.type === "edit") {
        commit((root) => setProp(root, message.nodeId, message.path, message.value));
      } else if (message.type === "resize") {
        commit((root) => ({ root: setStyle(root, message.nodeId, message.style) }));
      } else if (message.type === "drop") {
        const payload = message.payload;
        if (payload.kind === "new") {
          commit((root) =>
            insertNode(root, createNode(payload.type), message.parentId, message.index),
          );
        } else if (payload.kind === "move") {
          commit((root) => moveNode(root, payload.id, message.parentId, message.index));
        }
      } else if (message.type === "action") {
        if (message.action === "delete") {
          commit((root) => ({ root: removeNode(root, message.nodeId) }));
          setSelectedId(null);
        } else if (message.action === "duplicate") {
          commit((root) => duplicateNode(root, message.nodeId));
        } else if (message.action === "move-up" || message.action === "move-down") {
          const delta = message.action === "move-up" ? -1 : 1;
          commit((root) => ({ root: shiftNode(root, message.nodeId, delta) }));
        }
      } else if (message.type === "key") {
        if (message.key === "undo") undo();
        else redo();
      }
    };

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [commit, pagePath, postToCanvas, redo, selectedId, undo]);

  const changeField = (path: string, value: unknown) => {
    if (!selectedId) return;
    commit((root) => setProp(root, selectedId, path, value));
  };

  const addPaletteItem = (type: string) => {
    commit((root) => insertNode(root, createNode(type), null));
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center gap-3 text-sm text-muted">
        <LoaderCircle className="h-4 w-4 animate-spin text-cobalt" />
        {t.dash.editorCanvas.loadingDocument}
      </div>
    );
  }

  if (loadError || !document) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <div className="max-w-lg rounded-2xl border border-line bg-surface p-6 shadow-panel">
          <div className="flex items-center gap-2 text-sm font-medium text-ink">
            <CircleAlert className="h-4 w-4 text-warn" />
            {t.dash.editorCanvas.unavailable}
          </div>
          <p className="mt-3 text-sm leading-6 text-muted">
            {loadError || t.dash.editorCanvas.noDocument}
          </p>
          <p className="mt-2 text-xs leading-5 text-muted">
            {t.dash.editorCanvas.noDocumentHint}
          </p>
        </div>
      </div>
    );
  }

  const iconButton = "h-8 w-8 rounded-full p-0 text-muted hover:text-ink";

  return (
    <div className="flex h-full min-h-[360px] flex-col overflow-hidden">
      {/* One toolbar: add, page, history, save state */}
      <div className="flex shrink-0 flex-wrap items-center gap-2 px-3 pt-3 sm:px-5">
        <Button
          type="button"
          size="sm"
          onClick={() => setPaletteOpen((open) => !open)}
          aria-expanded={paletteOpen}
          className={cn(
            "h-9 gap-1.5 rounded-full px-4 text-xs text-white",
            paletteOpen ? "bg-ink hover:bg-ink/90" : "bg-cobalt hover:bg-cobalt-600",
          )}
        >
          {paletteOpen ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {paletteOpen ? t.dash.editorCanvas.close : t.dash.editorCanvas.add}
        </Button>

        <div className="relative">
          <select
            aria-label={t.dash.editorCanvas.pageAria}
            value={pagePath}
            onChange={(event) => {
              setSelectedId(null);
              setPagePath(event.target.value);
              setCanvasHtml(renderPage(document, event.target.value, { mode: "edit", tailwind: "cdn" }));
            }}
            className="h-9 max-w-56 appearance-none truncate rounded-full border border-line bg-surface pl-4 pr-9 text-xs font-medium text-ink outline-none focus:border-cobalt"
          >
            {document.pages.map((page) => (
              <option key={page.path} value={page.path}>
                {page.title || page.path}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-2.5 h-4 w-4 text-muted" />
        </div>

        <div className="ml-auto flex items-center gap-1">
          <span className="mr-1 flex items-center gap-1.5 text-[11px] text-muted" aria-live="polite">
            {saveState === "saving" ? (
              <LoaderCircle className="h-3.5 w-3.5 animate-spin text-cobalt" />
            ) : saveState === "error" ? (
              <CircleAlert className="h-3.5 w-3.5 text-danger" />
            ) : (
              <Check className="h-3.5 w-3.5 text-ok" />
            )}
            {saveState === "saving"
              ? t.dash.editorCanvas.saving
              : saveState === "error"
                ? t.dash.editorCanvas.notSaved
                : t.dash.editorCanvas.saved}
          </span>
          <Button type="button" variant="ghost" size="sm" onClick={undo} disabled={!canUndo} aria-label={t.dash.editorCanvas.undo} title={t.dash.editorCanvas.undo} className={iconButton}>
            <Undo2 className="h-4 w-4" />
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={redo} disabled={!canRedo} aria-label={t.dash.editorCanvas.redo} title={t.dash.editorCanvas.redo} className={iconButton}>
            <Redo2 className="h-4 w-4" />
          </Button>
          {/* Changes autosave, so this only appears if a save failed. */}
          {saveState === "error" && (
            <Button
              type="button"
              size="sm"
              onClick={() => void saveDocumentRef.current()}
              disabled={!isDirty}
              className="h-8 gap-1.5 rounded-full bg-cobalt px-3 text-[11px] text-white hover:bg-cobalt-600"
            >
              <Save className="h-3.5 w-3.5" />
              {t.dash.editorCanvas.retrySave}
            </Button>
          )}
        </div>
      </div>

      {saveError && (
        <div role="alert" className="mx-3 mt-2 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-danger-soft px-4 py-2 text-[11px] text-danger sm:mx-5">
          <span>{saveError}</span>
          <button
            type="button"
            onClick={() => void loadDocument()}
            disabled={saveState === "saving"}
            className="shrink-0 underline underline-offset-2 disabled:opacity-50"
          >
            {t.dash.editorCanvas.discardReload}
          </button>
        </div>
      )}

      <div className="relative flex min-h-0 flex-1 gap-3 p-3 sm:px-5">
        {paletteOpen && (
          <aside className="absolute inset-y-3 left-3 z-10 w-52 overflow-y-auto rounded-2xl border border-line bg-surface p-3 shadow-composer sm:left-5 lg:static lg:shrink-0 lg:shadow-panel">
            <p className="mb-3 px-1 text-[11px] leading-4 text-muted">{t.dash.editorCanvas.paletteHint}</p>
            {palette.map((group) => (
              <section key={group.category} className="mb-3">
                <h3 className="mb-1 px-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted/70">
                  {group.label}
                </h3>
                {group.items.map((item) => (
                  <button
                    key={item.type}
                    type="button"
                    draggable
                    onClick={() => addPaletteItem(item.type)}
                    onDragStart={(event) => {
                      event.dataTransfer.setData(DRAG_MIME, JSON.stringify({ kind: "new", type: item.type }));
                      event.dataTransfer.setData("text/plain", "cms-palette");
                      event.dataTransfer.effectAllowed = "copy";
                      postToCanvas({ type: "drag-start", nodeType: item.type });
                    }}
                    onDragEnd={() => postToCanvas({ type: "drag-end" })}
                    title={item.description}
                    className="flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left text-[13px] font-medium text-ink transition-colors hover:bg-cobalt-50 hover:text-cobalt"
                  >
                    {item.type === "navbar" ? (
                      <PanelTop className="h-4 w-4 shrink-0 text-muted" />
                    ) : item.type === "footer" ? (
                      <PanelBottom className="h-4 w-4 shrink-0 text-muted" />
                    ) : item.isContainer ? (
                      <Layers className="h-4 w-4 shrink-0 text-muted" />
                    ) : (
                      <Box className="h-4 w-4 shrink-0 text-muted" />
                    )}
                    <span className="truncate">{item.label}</span>
                  </button>
                ))}
              </section>
            ))}
          </aside>
        )}

        <div className="flex min-w-0 flex-1 justify-center">
          <iframe
            ref={frameRef}
            title={format(t.dash.editorCanvas.canvasTitle, {
              title: document.meta.title || slug,
            })}
            srcDoc={canvasHtml}
            sandbox="allow-scripts"
            className={cn(
              "h-full max-w-full rounded-2xl border border-line bg-white shadow-panel transition-[width] duration-300",
              viewport === "mobile" ? "w-[375px]" : viewport === "tablet" ? "w-[768px]" : "w-full",
            )}
          />
        </div>

        {/* The inspector only takes space while something is selected. */}
        {selectedNode && selectedDefinition && (
          <aside className="absolute inset-y-3 right-3 z-10 w-72 overflow-y-auto rounded-2xl border border-line bg-surface shadow-composer sm:right-5 lg:static lg:shrink-0 lg:shadow-panel">
            <div className="flex items-center justify-between gap-2 px-4 pt-3">
              <h2 className="truncate text-sm font-semibold capitalize tracking-tight text-ink">
                {selectedNode.type}
              </h2>
              <Button type="button" variant="ghost" size="sm" onClick={() => setSelectedId(null)} aria-label={t.dash.editorCanvas.closeSettings} className={iconButton}>
                <X className="h-4 w-4" />
              </Button>
            </div>
            <div className="space-y-4 p-4">
              {Object.entries(selectedDefinition.props).map(([name, field]) => (
                <InspectorField
                  key={`${selectedNode.id}-${name}`}
                  field={field}
                  name={name}
                  value={selectedNode.props[name]}
                  onChange={(value) => changeField(name, value)}
                />
              ))}
              {selectedDefinition.resize && (
                <div className="space-y-3 border-t border-line pt-4">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">{t.dash.editorCanvas.size}</p>
                  {(["width", "height"] as const)
                    .filter((key) => selectedDefinition.resize?.[key])
                    .map((key) => (
                      <label key={key} className="block text-[11px] text-muted">
                        {key === "width" ? t.dash.editorCanvas.width : t.dash.editorCanvas.height}
                        <input
                          type="text"
                          value={selectedNode.style?.[key] ?? ""}
                          placeholder={t.dash.editorCanvas.auto}
                          onChange={(event) =>
                            commit((root) => ({
                              root: setStyle(root, selectedNode.id, { [key]: event.target.value || null }),
                            }))
                          }
                          className="mt-1.5 h-9 w-full rounded-xl border border-line-strong bg-canvas px-3 text-xs text-ink outline-none focus:border-cobalt"
                        />
                      </label>
                    ))}
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

function InspectorField({
  field,
  name,
  value,
  onChange,
}: {
  field: Field;
  name: string;
  value: unknown;
  onChange: (value: unknown) => void;
}) {
  const t = useTexts();
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const id = `inspector-${name}`;
  const label = (
    <label htmlFor={id} className="mb-1.5 block text-[11px] font-medium text-ink/80">
      {field.label}
    </label>
  );
  const inputClass =
    "w-full rounded-xl border border-line-strong bg-canvas px-3 text-xs text-ink outline-none focus:border-cobalt";

  if (field.kind === "boolean") {
    return (
      <label className="flex items-center justify-between gap-3 text-[11px] text-ink/80">
        {field.label}
        <input
          id={id}
          type="checkbox"
          checked={Boolean(value)}
          onChange={(event) => onChange(event.target.checked)}
          className="accent-cobalt"
        />
      </label>
    );
  }

  if (field.kind === "select" || field.kind === "icon") {
    const options = field.kind === "select" ? field.options : [];
    return (
      <div>
        {label}
        {options.length > 0 ? (
          <select
            id={id}
            value={typeof value === "string" ? value : ""}
            onChange={(event) => onChange(event.target.value)}
            className={cn(inputClass, "h-8")}
          >
            {options.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        ) : (
          <input
            id={id}
            type="text"
            value={typeof value === "string" ? value : ""}
            onChange={(event) => onChange(event.target.value)}
            className={cn(inputClass, "h-8")}
          />
        )}
      </div>
    );
  }

  if (field.kind === "strings") {
    const values = Array.isArray(value) ? value.map(String) : [];
    return (
      <div>
        {label}
        <textarea
          id={id}
          rows={Math.min(6, Math.max(2, values.length))}
          value={values.join("\n")}
          onChange={(event) =>
            onChange(event.target.value.split("\n").slice(0, field.max))
          }
          className={cn(inputClass, "py-2")}
          placeholder={t.dash.editor.listItemHint}
        />
      </div>
    );
  }

  if (field.kind === "list") {
    const values = Array.isArray(value) ? value as Record<string, unknown>[] : [];
    return (
      <div className="space-y-2">
        {label}
        {values.map((item, index) => (
          <div key={`${id}-${index}`} className="space-y-2 rounded-lg border border-line p-2">
            {Object.entries(field.item).map(([key, childField]) => (
              <InspectorField
                key={`${id}-${index}-${key}`}
                field={childField}
                name={`${name}-${index}-${key}`}
                value={item[key]}
                onChange={(nextValue) => {
                  const next = values.map((entry) => ({ ...entry }));
                  next[index][key] = nextValue;
                  onChange(next);
                }}
              />
            ))}
            <button
              type="button"
              disabled={values.length <= field.min}
              onClick={() => onChange(values.filter((_, itemIndex) => itemIndex !== index))}
              className="text-[10px] text-danger hover:text-danger/80 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {t.dash.editorCanvas.removeItem}
            </button>
          </div>
        ))}
        <button
          type="button"
          disabled={values.length >= field.max}
          onClick={() => onChange([...values, defaultListItem(field.item)])}
          className="text-[10px] text-cobalt hover:text-cobalt-700 disabled:opacity-40"
        >
          {t.dash.editorCanvas.addItem}
        </button>
      </div>
    );
  }

  if (field.kind === "number") {
    return (
      <div>
        {label}
        <input
          id={id}
          type="number"
          min={field.min}
          max={field.max}
          value={typeof value === "number" ? value : field.default}
          onChange={(event) => {
            if (event.target.value !== "") onChange(Number(event.target.value));
          }}
          className={cn(inputClass, "h-8")}
        />
      </div>
    );
  }

  if (field.kind === "image") {
    return (
      <div className="space-y-2">
        {label}
        <input
          id={id}
          type="url"
          value={typeof value === "string" ? value : ""}
          onChange={(event) => onChange(event.target.value)}
          className={cn(inputClass, "h-8")}
          placeholder="https://…"
        />
        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-line-strong px-3 py-2 text-[11px] text-ink/80 transition hover:border-cobalt/40 hover:bg-cobalt-50">
          <ImagePlus className="h-3.5 w-3.5" />
          {uploading ? t.dash.editorCanvas.readingImage : t.dash.editorCanvas.chooseImage}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            disabled={uploading}
            className="sr-only"
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              setUploadError(null);
              if (!file) return;
              if (file.size > 1_000_000) {
                setUploadError(t.dash.editorCanvas.imageTooBigFile);
                return;
              }
              if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type)) {
                setUploadError(t.dash.editorCanvas.imageType);
                return;
              }
              setUploading(true);
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result !== "string" || reader.result.length > 1_500_000) {
                  setUploadError(t.dash.editorCanvas.imageTooLarge);
                } else {
                  onChange(reader.result);
                }
                setUploading(false);
              };
              reader.onerror = () => {
                setUploadError(t.dash.editorCanvas.imageReadFailed);
                setUploading(false);
              };
              reader.readAsDataURL(file);
            }}
          />
        </label>
        {typeof value === "string" && value.startsWith("data:image/") && (
          <Image
            src={value}
            alt={t.dash.editorCanvas.imagePreviewAlt}
            width={448}
            height={112}
            unoptimized
            className="max-h-28 w-full rounded-md border border-line object-cover"
          />
        )}
        {uploadError && <p role="alert" className="text-[10px] text-danger">{uploadError}</p>}
        <p className="text-[10px] leading-4 text-muted">
          {t.dash.editorCanvas.imageStorageNote}
        </p>
      </div>
    );
  }

  const isMultiline = field.kind === "textarea";
  const inputType = field.kind === "url" ? "url" : "text";
  return (
    <div>
      {label}
      {isMultiline ? (
        <textarea
          id={id}
          rows={3}
          value={typeof value === "string" ? value : ""}
          onChange={(event) => onChange(event.target.value)}
          className={cn(inputClass, "py-2")}
        />
      ) : (
        <input
          id={id}
          type={inputType}
          value={typeof value === "string" ? value : ""}
          onChange={(event) => onChange(event.target.value)}
          className={cn(inputClass, "h-8")}
        />
      )}
    </div>
  );
}

function defaultListItem(schema: PropSchema): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(schema).map(([key, field]) => [
      key,
      field.kind === "list" ? [] : field.default,
    ]),
  );
}

function findNode(root: Node[], id: string | null): Node | null {
  if (!id) return null;
  for (const node of root) {
    if (node.id === id) return node;
    const child = node.children && findNode(node.children, id);
    if (child) return child;
  }
  return null;
}
