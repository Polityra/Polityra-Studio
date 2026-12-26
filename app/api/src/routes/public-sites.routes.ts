import type { NextFunction, Request, Response } from "express";
import { getPool } from "../../lib/db";
import {
  normalizePagePath,
  renderPage,
  tailwindExtend,
  tailwindThemeBlock,
  themeCss,
  validateDocument,
  type PageDocument,
} from "@cms/component-library";
import { deriveProducts, resolveIntegrations } from "../modules/projects/framework-scaffold";
import { getPublicSiteDomain } from "../modules/sites/public-site-config";

const RESERVED_HOSTS = new Set(["admin", "api", "app", "assets", "mail", "static", "www"]);

/**
 * Security headers for platform-rendered public site pages.
 *
 * Rendered pages pull Tailwind from the CDN, set an inline tailwind.config,
 * embed inline theme/cart scripts and styles, and load Google Fonts, so the
 * CSP has to allow those exact sources while still blocking everything else.
 * frame-ancestors 'self' plus X-Frame-Options guards against clickjacking.
 */
function setPublicSiteSecurityHeaders(res: Response): void {
  res.set("X-Content-Type-Options", "nosniff");
  res.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.set("X-Frame-Options", "SAMEORIGIN");
  res.set("Permissions-Policy", "geolocation=(), microphone=(), camera=(), payment=(self)");
  res.set(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://cdn.tailwindcss.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: blob: https:",
      "connect-src 'self'",
      "form-action 'self'",
      "base-uri 'self'",
      "frame-ancestors 'self'",
    ].join("; "),
  );
}

function hostnameFromRequest(req: Request): string | null {
  const host = req.get("host");
  if (!host) return null;

  try {
    return new URL(`http://${host}`).hostname.toLowerCase();
  } catch {
    return null;
  }
}

export async function servePublicSite(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  if (req.method !== "GET" && req.method !== "HEAD") {
    next();
    return;
  }

  let domain: string;
  try {
    domain = getPublicSiteDomain();
  } catch (error) {
    next(error);
    return;
  }

  const hostname = hostnameFromRequest(req);
  if (!hostname || !hostname.endsWith(`.${domain}`)) {
    next();
    return;
  }

  const subdomain = hostname.slice(0, -(domain.length + 1));
  if (!subdomain || subdomain.includes(".") || RESERVED_HOSTS.has(subdomain)) {
    next();
    return;
  }

  try {
    const [rows] = await getPool().query(
      `SELECT pf.content
       FROM projects p
       INNER JOIN project_versions pv
         ON pv.project_id = p.id
        AND pv.version_number = p.current_version_number
       INNER JOIN project_files pf
         ON pf.project_version_id = pv.id
        AND pf.file_path = 'site.json'
       WHERE p.platform_subdomain = ?
         AND p.status = 'published'
         AND p.visibility = 'public'
         AND p.deleted_at IS NULL
         AND pv.status IN ('ready', 'published')
       LIMIT 1`,
      [subdomain],
    );

    const row = (rows as Array<{ content: string | Buffer }>)[0];
    if (!row) {
      res.status(404).type("text/plain").send("Website not found.");
      return;
    }

    const parsed: unknown = JSON.parse(
      Buffer.isBuffer(row.content) ? row.content.toString("utf8") : row.content,
    );
    const result = validateDocument(parsed);
    if (!result.ok || !result.document) {
      console.error("[Public Site] Stored document failed validation:", {
        subdomain,
        issues: result.errors,
      });
      res.status(500).type("text/plain").send("Website content is temporarily unavailable.");
      return;
    }

    const page = normalizePagePath(req.path);
    if (!page) {
      res.status(404).type("text/plain").send("Page not found.");
      return;
    }

    // Commerce sites: the scaffold owns /cart, but the platform preview does
    // not run the scaffolded Next.js/Node server, so serve a read-only built-in
    // cart instead of a 404 when the document has no such page.
    if (!result.document.pages.some((candidate) => candidate.path === page)) {
      if (page === "/cart" && resolveIntegrations(result.document).commerce) {
        const html = previewCartPage(result.document);
        res.status(200).set("Content-Type", "text/html; charset=utf-8");
        setPublicSiteSecurityHeaders(res);
        if (req.method === "HEAD") res.end();
        else res.send(html);
        return;
      }
      res.status(404).type("text/plain").send("Page not found.");
      return;
    }

    const html = renderPage(result.document, page, {
      mode: "publish",
      tailwind: "cdn",
      pageHref: (path) => path,
      baseUrl: `https://${subdomain}.${domain}`,
    });

    res.status(200).set("Content-Type", "text/html; charset=utf-8");
    setPublicSiteSecurityHeaders(res);

    if (req.method === "HEAD") {
      res.end();
    } else {
      res.send(html);
    }
  } catch (error) {
    next(error);
  }
}

/**
 * Minimal read-only cart preview for commerce sites (see comment above).
 * Products come from the document; checkout itself runs in the downloaded or
 * deployed project (Next.js / Node scaffold), not on the platform.
 */
function previewCartPage(doc: PageDocument): string {
  const products = deriveProducts(doc);
  const items = JSON.stringify(
    products.map(({ id, name, unitAmount, currency }) => ({ id, name, unitAmount, currency })),
  ).replace(/</g, "\\u003c");
  const theme =
    '<style id="cms-theme">' +
    themeCss(doc.theme) +
    "</style>" +
    '<script src="https://cdn.tailwindcss.com/3.4.17"></script>' +
    "<script>tailwind.config={theme:{extend:" +
    JSON.stringify(tailwindExtend) +
    "}}</script>" +
    "<style>html{scroll-behavior:smooth}</style>";
  const htmlTitle = (doc.meta.title || "Shop") + " · Cart";
  const lines = [
    "<!doctype html>",
    '<html lang="' + doc.meta.language + '">',
    "<head>",
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    "<title>" + htmlTitle.replace(/</g, "&lt;") + "</title>",
    theme,
    "</head>",
    '<body class="bg-bg font-body text-fg antialiased">',
    '<main class="mx-auto max-w-3xl px-4 py-16">',
    '<h1 class="font-heading text-3xl font-bold tracking-tight">Your cart</h1>',
    '<p id="empty" class="mt-6 hidden text-muted">Your cart is empty. <a class="text-primary underline" href="/">Back to the store</a></p>',
    '<ul id="items" class="mt-8 divide-y divide-line border-y border-line"></ul>',
    '<div class="mt-6 flex items-center justify-between">',
    '<p class="text-lg font-semibold">Total: <span id="total">0.00</span></p>',
    '<span class="rounded-btn bg-primary px-6 py-3 font-semibold text-primary-fg opacity-60">Continue to payment</span>',
    "</div>",
    "<p class=\"mt-4 text-sm text-muted\">This is a preview. Payments run in the site's exported project, where checkout talks to Stripe.</p>",
    "</main>",
    "<script>",
    "const PRODUCTS = " + items + ";",
    'const STORAGE_KEY = "cms-cart-v1";',
    "let cart = {};",
    "try {",
    '  const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "{}");',
    "  for (const [id, qty] of Object.entries(parsed)) {",
    "    const n = Math.floor(Number(qty));",
    "    if (PRODUCTS.some((p) => p.id === id) && n > 0) cart[id] = Math.min(n, 99);",
    "  }",
    "} catch {}",
    'const add = new URLSearchParams(window.location.search).get("add");',
    "if (add && PRODUCTS.some((p) => p.id === add)) {",
    "  cart[add] = Math.min((cart[add] ?? 0) + 1, 99);",
    "  try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch {}",
    "}",
    'const itemsEl = document.getElementById("items");',
    'const emptyEl = document.getElementById("empty");',
    'const totalEl = document.getElementById("total");',
    "let total = 0;",
    "for (const [id, quantity] of Object.entries(cart)) {",
    "  const product = PRODUCTS.find((p) => p.id === id);",
    "  if (!product) continue;",
    "  total += product.unitAmount * quantity;",
    '  const li = document.createElement("li");',
    '  li.className = "flex items-center justify-between gap-4 py-4";',
    '  const nameEl = document.createElement("p");',
    '  nameEl.className = "font-medium";',
    '  nameEl.textContent = product.name + " \\u00d7 " + quantity;',
    '  const price = document.createElement("p");',
    '  price.className = "font-semibold";',
    '  price.textContent = ((product.unitAmount * quantity) / 100).toFixed(2) + " " + product.currency;',
    "  li.append(nameEl, price);",
    "  itemsEl.appendChild(li);",
    "}",
    'const currency = PRODUCTS[0] ? PRODUCTS[0].currency : "USD";',
    'totalEl.textContent = (total / 100).toFixed(2) + " " + currency;',
    'emptyEl.classList.toggle("hidden", Object.keys(cart).length > 0);',
    'itemsEl.classList.toggle("hidden", Object.keys(cart).length === 0);',
    "</script>",
    "</body>",
    "</html>",
  ];
  return lines.join("\n");
}
