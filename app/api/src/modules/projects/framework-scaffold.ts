/**
 * Framework scaffolding for generated projects.
 *
 * The AI produces a validated component-library document (site.json). This module
 * turns that document into a real, runnable source project for the framework the
 * user picked in the composer:
 *
 *   nextjs  -> a Next.js (App Router + TypeScript + Tailwind) project with one
 *              route per document page, generated as JSX page components
 *   react   -> a Vite + React Router project with one component per page
 *   static  -> plain HTML/CSS/JS pages (the static site export)
 *   node    -> an Express server that serves the static export from public/
 *
 * Everything is deterministic string output; no AI calls happen here. The result
 * is a { path: content } map that the generation workflow stores in project_files
 * so the project can be previewed, downloaded, or pushed to GitHub.
 */
import {
  exportSite,
  fontsHref,
  renderRoot,
  tailwindExtend,
  themeCss,
  type PageDocument,
} from "@cms/component-library";

export type FrameworkName = "nextjs" | "react" | "static" | "node";

export interface ScaffoldInput {
  framework: string;
  document: PageDocument;
  projectName: string;
  projectSlug: string;
}

// ---------------------------------------------------------------------------
// HTML -> JSX conversion
// ---------------------------------------------------------------------------

const VOID_TAGS = new Set([
  "area", "base", "br", "col", "embed", "hr", "img", "input",
  "link", "meta", "param", "source", "track", "wbr",
]);

/** HTML attribute names that differ in JSX. */
const ATTR_RENAME: Record<string, string> = {
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  colspan: "colSpan",
  rowspan: "rowSpan",
  maxlength: "maxLength",
  minlength: "minLength",
  autocomplete: "autoComplete",
  autocapitalize: "autoCapitalize",
  autocorrect: "autoCorrect",
  contenteditable: "contentEditable",
  spellcheck: "spellCheck",
  srcset: "srcSet",
  srcdoc: "srcDoc",
  usemap: "useMap",
  readonly: "readOnly",
  crossorigin: "crossOrigin",
  // SVG
  "stroke-width": "strokeWidth",
  "stroke-linecap": "strokeLinecap",
  "stroke-linejoin": "strokeLinejoin",
  "stroke-dasharray": "strokeDasharray",
  "stroke-dashoffset": "strokeDashoffset",
  "stroke-miterlimit": "strokeMiterlimit",
  "fill-rule": "fillRule",
  "fill-opacity": "fillOpacity",
  "stroke-opacity": "strokeOpacity",
  "clip-rule": "clipRule",
  "clip-path": "clipPath",
  "stop-color": "stopColor",
  "stop-opacity": "stopOpacity",
  "font-family": "fontFamily",
  "font-size": "fontSize",
  "font-weight": "fontWeight",
  "text-anchor": "textAnchor",
  "dominant-baseline": "dominantBaseline",
};

const kebabToCamel = (s: string) => s.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

/** Convert an inline CSS declaration string into a JSX style object literal. */
function styleToObject(css: string): string {
  const props = css
    .split(";")
    .map((d) => d.trim())
    .filter(Boolean)
    .map((d) => {
      const idx = d.indexOf(":");
      if (idx < 0) return null;
      const key = kebabToCamel(d.slice(0, idx).trim());
      const value = d.slice(idx + 1).trim();
      if (!key || !value) return null;
      const safeKey = /^[a-zA-Z][\w]*$/.test(key) ? key : JSON.stringify(key);
      return `${safeKey}: ${JSON.stringify(value)}`;
    })
    .filter(Boolean);
  return props.length ? `{{ ${props.join(", ")} }}` : "{}";
}

function convertAttributes(raw: string): string {
  const out: string[] = [];
  const attrRe = /([a-zA-Z][\w:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
  let m: RegExpExecArray | null;
  while ((m = attrRe.exec(raw))) {
    const name = m[1];
    const value = m[2] ?? m[3] ?? m[4];

    // Drop event handlers and editor/bridge attributes: they are preview artifacts.
    if (/^on[a-z]+$/i.test(name)) continue;
    if (/^data-(node-id|type|accepts|resize|hmode|edit|empty|cms)/i.test(name)) continue;

    if (name === "style") {
      if (value) out.push(`style=${styleToObject(value)}`);
      continue;
    }

    const jsxName = ATTR_RENAME[name.toLowerCase()] ?? name;
    if (value === undefined) {
      out.push(jsxName); // boolean attribute (disabled, required, ...)
      continue;
    }
    out.push(`${jsxName}="${value.replace(/"/g, "&quot;")}"`);
  }
  return out.length ? " " + out.join(" ") : "";
}

/**
 * Convert a rendered HTML fragment (publish mode) into JSX that React/Next can
 * render. Tags become JSX elements, class becomes className, inline styles become
 * style objects, void elements self-close, and inline <script> content is moved
 * into dangerouslySetInnerHTML so the output stays valid JSX.
 */
export function htmlToJsx(html: string): string {
  // Scripts cannot contain JSX; replace them with placeholders first.
  const scripts: string[] = [];
  const withoutScripts = html.replace(
    /<script\b([^>]*)>([\s\S]*?)<\/script>/gi,
    (_full: string, attrs: string) => {
      const srcMatch = /src\s*=\s*"([^"]*)"/i.exec(attrs);
      let jsx: string;
      if (srcMatch) {
        jsx = `<script src="${srcMatch[1]}" />`;
      } else {
        const content = _full
          .replace(/^<script\b[^>]*>/i, "")
          .replace(/<\/script>$/i, "");
        jsx = `<script dangerouslySetInnerHTML={{ __html: ${JSON.stringify(content)} }} />`;
      }
      scripts.push(jsx);
      return `\n__CMS_SCRIPT_${scripts.length - 1}__\n`;
    },
  );

  const cleaned = withoutScripts.replace(/<!--[\s\S]*?-->/g, "");
  const tokenRe = /<(\/?)([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^>])*?)(\/?)>|([^<]+)/g;
  const lines: string[] = [];
  let depth = 0;
  let m: RegExpExecArray | null;

  const push = (line: string) => lines.push(`${"  ".repeat(depth)}${line}`);

  while ((m = tokenRe.exec(cleaned))) {
    const [, closeSlash, tagName, attrs, selfClose, text] = m;

    if (text !== undefined) {
      // A placeholder for an extracted <script> element.
      const scriptOnly = /^\s*__CMS_SCRIPT_(\d+)__\s*$/.exec(text);
      if (scriptOnly) {
        push(scripts[Number(scriptOnly[1])]);
        continue;
      }
      // Plain text: keep it verbatim (pre/code blocks rely on whitespace),
      // escape JSX expression delimiters, and drop pure-whitespace runs.
      if (!text.trim()) continue;
      push(text.replace(/[{}]/g, (c) => `{"${c}"}`));
      continue;
    }

    const tag = tagName.toLowerCase();

    if (closeSlash === "/") {
      depth = Math.max(0, depth - 1);
      push(`</${tag}>`);
      continue;
    }

    const jsxAttrs = convertAttributes(attrs ?? "");
    if (VOID_TAGS.has(tag) || selfClose === "/") {
      push(`<${tag}${jsxAttrs} />`);
    } else {
      push(`<${tag}${jsxAttrs}>`);
      depth += 1;
    }
  }

  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// Shared helpers
// ---------------------------------------------------------------------------

function pageRoutePath(path: string): string {
  return path === "/" ? "" : path.replace(/\/+$/, "");
}

function pascalCase(name: string): string {
  const cleaned = name
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, c: string) => c.toUpperCase())
    .replace(/[^a-zA-Z0-9]/g, "");
  return (cleaned.charAt(0).toUpperCase() + cleaned.slice(1)) || "Page";
}

function componentName(pagePath: string): string {
  if (pagePath === "/") return "Home";
  const last = pagePath.split("/").filter(Boolean).pop() ?? "Page";
  return pascalCase(last);
}

function jsString(value: string): string {
  return JSON.stringify(value ?? "");
}

function indentJsx(jsx: string, spaces: number): string {
  const pad = " ".repeat(spaces);
  return jsx
    .split("\n")
    .map((l) => (l.trim() ? pad + l : ""))
    .join("\n");
}

function readme(input: ScaffoldInput, extra: string): string {
  return [
    `# ${input.projectName}`,
    "",
    "Generated with the Polityra Studio workflow from this brief:",
    "",
    `> ${input.document.meta.description || "AI-generated website project."}`,
    "",
    extra,
    "",
    "## Pages",
    "",
    ...input.document.pages.map((p) => `- \`${p.path}\` — ${p.title}`),
    "",
    "## Tech notes",
    "",
    "- Styled with Tailwind utility classes and semantic theme colors",
    "  (`bg-primary`, `text-fg`, ...) defined in the generated stylesheet.",
    "- Edit the page components to customise content and layout.",
    "",
  ].join("\n");
}

const NEXTJS_GITIGNORE = `# dependencies
/node_modules

# next.js
/.next/
/out/

# production
/build

# misc
.DS_Store
*.pem

# debug
npm-debug.log*

# env files
.env*.local

# typescript
*.tsbuildinfo
`;

// ---------------------------------------------------------------------------
// Next.js scaffold
// ---------------------------------------------------------------------------

function scaffoldNextJs(input: ScaffoldInput): Record<string, string> {
  const { document: doc } = input;
  const files: Record<string, string> = {};

  files["package.json"] = JSON.stringify(
    {
      name: input.projectSlug,
      version: "0.1.0",
      private: true,
      scripts: {
        dev: "next dev",
        build: "next build",
        start: "next start",
        lint: "next lint",
      },
      dependencies: {
        next: "^15.5.0",
        react: "^19.1.0",
        "react-dom": "^19.1.0",
      },
      devDependencies: {
        "@types/node": "^22.10.0",
        "@types/react": "^19.1.0",
        "@types/react-dom": "^19.1.0",
        autoprefixer: "^10.4.20",
        postcss: "^8.4.49",
        tailwindcss: "^3.4.17",
        typescript: "^5.7.0",
      },
    },
    null,
    2,
  );

  files["next.config.ts"] = `import type { NextConfig } from "next";

const nextConfig: NextConfig = {};

export default nextConfig;
`;

  files["tsconfig.json"] = JSON.stringify(
    {
      compilerOptions: {
        target: "ES2017",
        lib: ["dom", "dom.iterable", "esnext"],
        allowJs: true,
        skipLibCheck: true,
        strict: true,
        noEmit: true,
        esModuleInterop: true,
        module: "esnext",
        moduleResolution: "bundler",
        resolveJsonModule: true,
        isolatedModules: true,
        jsx: "preserve",
        incremental: true,
        plugins: [{ name: "next" }],
        paths: { "@/*": ["./*"] },
      },
      include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
      exclude: ["node_modules"],
    },
    null,
    2,
  );

  files["next-env.d.ts"] = `/// <reference types="next" />
/// <reference types="next/image-types/global" />

// NOTE: This file should not be edited
// see https://nextjs.org/docs/app/api-reference/config/typescript for more information.
`;

  files["postcss.config.mjs"] = `const config = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};

export default config;
`;

  files["tailwind.config.ts"] = `import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: ${JSON.stringify(tailwindExtend, null, 4)},
  },
  plugins: [],
};

export default config;
`;

  const fontHref = fontsHref(doc.theme);
  files["app/globals.css"] =
    (fontHref ? `@import url("${fontHref}");\n` : "") +
    `@tailwind base;
@tailwind components;
@tailwind utilities;

${themeCss(doc.theme)}

html {
  scroll-behavior: smooth;
}

summary::-webkit-details-marker {
  display: none;
}
`;

  files["app/layout.tsx"] = `import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: ${jsString(doc.meta.title)},
  description: ${jsString(doc.meta.description)},
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang=${jsString(doc.meta.language || "en")}>
      <body className="bg-bg font-body text-fg antialiased">
        <main id="cms-root">{children}</main>
      </body>
    </html>
  );
}
`;

  for (const page of doc.pages) {
    const route = pageRoutePath(page.path);
    const file = route ? `app${route}/page.tsx` : "app/page.tsx";
    const jsx = htmlToJsx(
      renderRoot(doc, page.path, { mode: "publish", tailwind: "none", pageHref: (p) => p }),
    );
    const title = page.path === "/" ? doc.meta.title : `${page.title} · ${doc.meta.title}`;
    files[file] = `import type { Metadata } from "next";

export const metadata: Metadata = {
  title: ${jsString(title)},
  description: ${jsString(page.description || doc.meta.description)},
};

export default function ${componentName(page.path)}Page() {
  return (
    <>
${indentJsx(jsx, 6)}
    </>
  );
}
`;
  }

  files[".gitignore"] = NEXTJS_GITIGNORE;
  files["README.md"] = readme(
    input,
    "This is a [Next.js](https://nextjs.org) project (App Router, TypeScript,\nTailwind) scaffolded by the Polityra Studio workflow.\n\n## Getting started\n\n```bash\nnpm install\nnpm run dev\n```\n\nOpen http://localhost:3000 with your browser to see the result.",
  );

  return files;
}

// ---------------------------------------------------------------------------
// React (Vite) scaffold
// ---------------------------------------------------------------------------

function scaffoldReact(input: ScaffoldInput): Record<string, string> {
  const { document: doc } = input;
  const files: Record<string, string> = {};

  files["package.json"] = JSON.stringify(
    {
      name: input.projectSlug,
      private: true,
      version: "0.1.0",
      type: "module",
      scripts: {
        dev: "vite",
        build: "vite build",
        preview: "vite preview",
      },
      dependencies: {
        react: "^19.1.0",
        "react-dom": "^19.1.0",
        "react-router-dom": "^7.1.0",
      },
      devDependencies: {
        "@vitejs/plugin-react": "^4.3.4",
        autoprefixer: "^10.4.20",
        postcss: "^8.4.49",
        tailwindcss: "^3.4.17",
        vite: "^6.0.0",
      },
    },
    null,
    2,
  );

  files["vite.config.js"] = `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
});
`;

  files["index.html"] = `<!doctype html>
<html lang="${doc.meta.language || "en"}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${(doc.meta.title || "").replace(/</g, "&lt;")}</title>
    <meta name="description" content="${(doc.meta.description || "").replace(/"/g, "&quot;")}" />
  </head>
  <body class="bg-bg font-body text-fg antialiased">
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
`;

  files["postcss.config.js"] = `export default {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
`;

  files["tailwind.config.js"] = `export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: ${JSON.stringify(tailwindExtend, null, 4)},
  },
  plugins: [],
};
`;

  files["src/index.css"] = `@tailwind base;
@tailwind components;
@tailwind utilities;

${themeCss(doc.theme)}

html {
  scroll-behavior: smooth;
}
`;

  files["src/main.jsx"] = `import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./index.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>,
);
`;

  const pageImports: string[] = [];
  const routeElements: string[] = [];
  for (const page of doc.pages) {
    const module = page.path === "/" ? "HomePage" : `${componentName(page.path)}Page`;
    pageImports.push(`import ${module} from "./pages/${module}.jsx";`);
    routeElements.push(`        <Route path=${jsString(page.path)} element={<${module} />} />`);
  }

  files["src/App.jsx"] = `${pageImports.join("\n")}
import { Route, Routes } from "react-router-dom";

export default function App() {
  return (
    <main id="cms-root">
      <Routes>
${routeElements.join("\n")}
      </Routes>
    </main>
  );
}
`;

  for (const page of doc.pages) {
    const module = page.path === "/" ? "HomePage" : `${componentName(page.path)}Page`;
    const jsx = htmlToJsx(
      renderRoot(doc, page.path, { mode: "publish", tailwind: "none", pageHref: (p) => p }),
    );
    files[`src/pages/${module}.jsx`] = `export default function ${module}() {
  return (
    <>
${indentJsx(jsx, 6)}
    </>
  );
}
`;
  }

  files[".gitignore"] = `node_modules\ndist\n.DS_Store\n*.local\n`;
  files["README.md"] = readme(
    input,
    "This is a React project (Vite + React Router) scaffolded by the Polityra\nStudio workflow.\n\n## Getting started\n\n```bash\nnpm install\nnpm run dev\n```",
  );

  return files;
}

// ---------------------------------------------------------------------------
// Static site scaffold
// ---------------------------------------------------------------------------

function scaffoldStatic(input: ScaffoldInput): Record<string, string> {
  const files = exportSite(input.document, { mode: "publish", tailwind: "cdn" });
  files["README.md"] = readme(
    input,
    "This is a static HTML/CSS/JS site scaffolded by the Polityra Studio workflow.\n\nServe the folder with any static file server, for example:\n\n```bash\nnpx serve .\n```",
  );
  return files;
}

// ---------------------------------------------------------------------------
// Node.js scaffold
// ---------------------------------------------------------------------------

function scaffoldNode(input: ScaffoldInput): Record<string, string> {
  const staticFiles = exportSite(input.document, { mode: "publish", tailwind: "cdn" });
  const files: Record<string, string> = {
    "package.json": JSON.stringify(
      {
        name: input.projectSlug,
        version: "0.1.0",
        private: true,
        type: "module",
        scripts: {
          start: "node server.js",
          dev: "node --watch server.js",
        },
        dependencies: {
          express: "^4.21.0",
        },
      },
      null,
      2,
    ),
    "server.js": `import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, "public")));

app.listen(port, () => {
  console.log(\`Server running at http://localhost:\${port}\`);
});
`,
    ".gitignore": `node_modules\n.DS_Store\n.env\n`,
  };
  for (const [file, content] of Object.entries(staticFiles)) {
    files[`public/${file}`] = content;
  }
  files["README.md"] = readme(
    input,
    "This is a Node.js (Express) project scaffolded by the Polityra Studio workflow.\nIt serves the generated site from `public/`.\n\n## Getting started\n\n```bash\nnpm install\nnpm start\n```",
  );
  return files;
}

// ---------------------------------------------------------------------------
// Public entry point
// ---------------------------------------------------------------------------

/** Build the source files for the project's framework. Unknown frameworks fall back to a static export. */
export function scaffoldFrameworkFiles(input: ScaffoldInput): Record<string, string> {
  switch ((input.framework || "nextjs").toLowerCase()) {
    case "nextjs":
      return scaffoldNextJs(input);
    case "react":
      return scaffoldReact(input);
    case "node":
      return scaffoldNode(input);
    case "static":
    default:
      return scaffoldStatic(input);
  }
}
