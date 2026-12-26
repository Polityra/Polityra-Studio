/**
 * Framework scaffolding for generated projects.
 *
 * The AI produces a validated component-library document (site.json). This module
 * turns that document into a real, runnable source project for the framework the
 * user picked in the composer:
 *
 *   nextjs  -> a Next.js 16 (App Router + TypeScript + Tailwind v4) project with
 *              one route per document page, generated as JSX page components
 *   react   -> a Vite + React Router project with one component per page
 *   static  -> plain HTML/CSS/JS pages (the static site export)
 *   node    -> an Express server that serves the static export from public/
 *
 * The document can enable integrations (doc.integrations or auto-detected):
 *
 *   contact  -> forms POST to a real nodemailer endpoint. The platform mail
 *              service sends the messages; the site owner sets CONTACT_TO_EMAIL
 *              in the generated project's .env to choose the recipient.
 *   commerce -> a cart page + Stripe Checkout API routes (checkout session,
 *              webhook, success/cancel pages) wired to the site's products.
 *
 * Everything is deterministic string output; no AI calls happen here. The result
 * is a { path: content } map that the generation workflow stores in project_files
 * so the project can be previewed, downloaded, or pushed to GitHub.
 */
import {
  EFFECT_CSS,
  esc,
  exportSite,
  fontsHref,
  renderRoot,
  TAILWIND_CDN,
  tailwindExtend,
  tailwindThemeBlock,
  themeCss,
  type Node,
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

/** Attributes that React/JSX expects as numbers, not strings. */
const NUMERIC_ATTRS = new Set(["rows", "cols", "maxLength", "minLength", "size", "tabIndex"]);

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
    if (NUMERIC_ATTRS.has(jsxName) && /^-?\d+$/.test(value)) {
      out.push(`${jsxName}={${value}}`);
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
.env*
!.env.example

# typescript
*.tsbuildinfo
`;

// ---------------------------------------------------------------------------
// Integrations (contact email + Stripe commerce)
// ---------------------------------------------------------------------------

export interface ResolvedIntegrations {
  contact: boolean;
  commerce: boolean;
}

/** Paths the scaffold owns when commerce is enabled (the AI must not create them). */
const COMMERCE_PATHS = new Set(["/cart", "/checkout/success", "/checkout/cancel", "/withdrawal"]);

const FORM_TYPES = new Set(["contact-form", "newsletter", "newsletter-block", "form"]);

function walkNodes(nodes: Node[] | undefined, visit: (node: Node) => void): void {
  for (const node of nodes ?? []) {
    visit(node);
    walkNodes(node.children, visit);
  }
}

/**
 * Integrations can be set explicitly by the AI (doc.integrations) or detected:
 * any form component turns on contact email; a /cart document page turns on
 * commerce. When commerce is on, the scaffold owns the cart + checkout routes.
 */
export function resolveIntegrations(doc: PageDocument): ResolvedIntegrations {
  let contact = doc.integrations?.contact === true;
  let commerce = doc.integrations?.commerce === true;
  for (const page of doc.pages) {
    if (page.path === "/cart") commerce = true;
    walkNodes(page.root, (node) => {
      if (FORM_TYPES.has(node.type)) contact = true;
    });
  }
  return { contact, commerce };
}

export interface ScaffoldProduct {
  id: string;
  name: string;
  /** Price in the smallest currency unit (e.g. cents). */
  unitAmount: number;
  currency: string;
  image?: string;
}

/** Parse display prices like "$49", "49 €", "1.299,50" into Stripe amounts. */
export function parsePrice(text: string): { unitAmount: number; currency: string } | null {
  const raw = String(text ?? "");
  const currency = raw.includes("€") ? "EUR" : raw.includes("£") ? "GBP" : "USD";
  const cleaned = raw.replace(/[^0-9.,]/g, "");
  if (!cleaned) return null;
  const comma = cleaned.lastIndexOf(",");
  const dot = cleaned.lastIndexOf(".");
  let value: number;
  if (comma >= 0 && comma > dot) {
    value = Number(cleaned.slice(0, comma).replace(/[.,]/g, "") + "." + cleaned.slice(comma + 1));
  } else if (dot >= 0) {
    value = Number(cleaned.slice(0, dot).replace(/[.,]/g, "") + "." + cleaned.slice(dot + 1));
  } else {
    value = Number(cleaned);
  }
  if (!Number.isFinite(value) || value <= 0 || value > 1000000) return null;
  return { unitAmount: Math.round(value * 100), currency };
}

function slugifyId(name: string, taken: Set<string>): string {
  const base =
    String(name ?? "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "product";
  let id = base;
  let n = 2;
  while (taken.has(id)) id = `${base}-${n++}`;
  taken.add(id);
  return id;
}

const DEMO_PRODUCTS = [
  { name: "Classic tee", price: "$29", image: "placeholder:Classic tee" },
  { name: "Everyday hoodie", price: "$59", image: "placeholder:Everyday hoodie" },
  { name: "Canvas tote", price: "$24", image: "placeholder:Canvas tote" },
  { name: "Wool beanie", price: "$19", image: "placeholder:Wool beanie" },
];

/**
 * Derive the product catalog that the cart and Stripe checkout use from the
 * document's commerce components. Falls back to a small demo catalog so the
 * cart always works out of the box.
 */
export function deriveProducts(doc: PageDocument): ScaffoldProduct[] {
  const found: Array<{ name: string; price: string; image?: string }> = [];
  for (const page of doc.pages) {
    walkNodes(page.root, (node) => {
      if (node.type === "product-grid") {
        const products = (node.props?.products as Array<Record<string, unknown>> | undefined) ?? [];
        for (const item of products) {
          if (item?.name) {
            found.push({
              name: String(item.name),
              price: String(item.price ?? ""),
              image: item.image ? String(item.image) : undefined,
            });
          }
        }
      }
      if (node.type === "product-detail" && node.props?.name) {
        found.push({
          name: String(node.props.name),
          price: String(node.props.price ?? ""),
          image: node.props.image ? String(node.props.image) : undefined,
        });
      }
    });
  }
  const source = found.length ? found : DEMO_PRODUCTS;
  const taken = new Set<string>();
  const out: ScaffoldProduct[] = [];
  for (const item of source) {
    const parsed = parsePrice(item.price);
    if (!parsed) continue;
    out.push({
      id: slugifyId(item.name, taken),
      name: item.name.slice(0, 80),
      unitAmount: parsed.unitAmount,
      currency: parsed.currency,
      image: item.image,
    });
    if (out.length >= 24) break;
  }
  return out;
}

/** README section describing the generated integration files. */
function integrationReadme(integrations: ResolvedIntegrations, serverBacked: boolean): string {
  const parts: string[] = [];
  if (integrations.contact) {
    parts.push(
      serverBacked
        ? [
            "## Contact form (email)",
            "",
            "Forms POST to `/api/contact`, which sends mail through nodemailer using",
            "the platform mail service. To receive messages, set **your own address** in",
            "`CONTACT_TO_EMAIL` in `.env` (copy `.env.example` to `.env`) and fill the",
            "`SMTP_*` values. Until they are configured the endpoint answers 503 with a",
            "clear message instead of silently dropping mail.",
          ].join("\n")
        : [
            "## Contact form",
            "",
            "This framework has no server, so forms cannot send email here. Regenerate",
            "the project with the **nextjs** or **node** framework to get a working",
            "`/api/contact` endpoint backed by nodemailer.",
          ].join("\n"),
    );
  }
  if (integrations.commerce) {
    parts.push(
      serverBacked
        ? [
            "## Online payments (Stripe)",
            "",
            "The cart lives at `/cart` (saved in the browser) and checkout creates",
            "Stripe Checkout sessions through `/api/checkout`. Add products to the cart",
            "with links like `/cart?add=<product-id>` — the catalog is in",
            "`lib/products.ts` (prices in the smallest currency unit).",
            "",
            "Configure `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` and",
            "`NEXT_PUBLIC_SITE_URL` in `.env`, then register the webhook endpoint",
            "`/api/stripe/webhook` in the Stripe dashboard and add your fulfilment",
            "logic there (marked with a TODO).",
            "",
            "Consumer protection: the shop also owns `/withdrawal` — a withdrawal-notice",
            "page whose form emails the shop owner (`WITHDRAWAL_TO_EMAIL`, falling back",
            "to `CONTACT_TO_EMAIL`) over the same SMTP account. Fill the seller's legal",
            "name, address, business ID and contact email in `lib/seller.ts`; the page",
            "warns about anything that is still missing.",
          ].join("\n")
        : [
            "## Online payments",
            "",
            "This framework cannot run the Stripe API routes. Regenerate the project",
            "with the **nextjs** or **node** framework to get the cart plus",
            "`/api/checkout` and `/api/stripe/webhook` routes. The seller-information",
            "configuration and the withdrawal-notice page/form come with them.",
          ].join("\n"),
    );
  }
  return parts.join("\n\n");
}

// ---------------------------------------------------------------------------
// Next.js scaffold (Next.js 16 + Tailwind v4 + ESLint flat config)
// ---------------------------------------------------------------------------

function nextContactRoute(siteTitle: string): string {
  return `import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

/**
 * Contact form endpoint (nodemailer).
 *
 * The SMTP account below is the platform mail service that SENDS the
 * messages. The site owner decides where they are delivered by setting
 * CONTACT_TO_EMAIL in .env (see .env.example). Without those variables this
 * route answers 503 with a clear message instead of silently dropping mail.
 */

export const dynamic = "force-dynamic";

const REQUIRED_SMTP = ["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASS"] as const;

const EMAIL_RE = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

export async function POST(request: Request) {
  const wantsJson = (request.headers.get("accept") ?? "").includes("application/json");
  const finish = (ok: boolean, status: number, message: string) =>
    wantsJson
      ? NextResponse.json({ ok, message }, { status })
      : NextResponse.redirect(new URL(ok ? "/?contact=sent" : "/?contact=error", request.url), 303);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return finish(false, 400, "This endpoint expects a form submission.");
  }

  const kind = String(form.get("_form") ?? "contact");
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim();
  const phone = String(form.get("phone") ?? "").trim();
  const subject = String(form.get("subject") ?? "").trim();
  const message = String(form.get("message") ?? "").trim();

  // Honeypot: bots fill every field; accept quietly without sending anything.
  if (String(form.get("website") ?? "").trim()) {
    return finish(true, 200, "Thanks!");
  }

  if (!EMAIL_RE.test(email)) {
    return finish(false, 422, "Please provide a valid email address.");
  }
  if (kind === "contact" && (!name || !message)) {
    return finish(false, 422, "Name and message are required.");
  }

  const to = process.env.CONTACT_TO_EMAIL;
  const missing = REQUIRED_SMTP.filter((key) => !process.env[key]);
  if (!to || missing.length > 0) {
    console.error("[contact] Email not configured; set CONTACT_TO_EMAIL and SMTP_* in .env", {
      to: Boolean(to),
      missing,
    });
    return finish(
      false,
      503,
      "Email is not configured yet. Add CONTACT_TO_EMAIL and the SMTP_* values to .env.",
    );
  }

  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

  const site = ${jsString(siteTitle)};
  const lines =
    kind === "newsletter"
      ? ["Newsletter subscription", "", "Email: " + email]
      : [
          "New contact form message",
          "",
          "Name: " + name,
          ...(phone ? ["Phone: " + phone] : []),
          ...(subject ? ["Subject: " + subject] : []),
          ...(email ? ["Reply-to: " + email] : []),
          "",
          message,
        ];

  try {
    await transport.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      replyTo: kind === "newsletter" ? undefined : { address: email, name: name || undefined },
      subject:
        kind === "newsletter"
          ? "Newsletter: " + site
          : "[" + site + "] " + (subject || "Contact form message"),
      text: lines.join("\\n"),
    });
  } catch (error) {
    console.error("[contact] Sending failed:", error);
    return finish(false, 502, "Sending the message failed. Please try again later.");
  }

  return finish(
    true,
    200,
    kind === "newsletter" ? "Thanks for subscribing!" : "Thanks! Your message has been sent.",
  );
}
`;
}

function nextProductsFile(products: ScaffoldProduct[]): string {
  const entries = products
    .map(
      (p) =>
        `  { id: ${jsString(p.id)}, name: ${jsString(p.name)}, unitAmount: ${p.unitAmount}, currency: ${jsString(p.currency)}${p.image ? `, image: ${jsString(p.image)}` : ""} },`,
    )
    .join("\n");
  return `/**
 * Product catalog for the cart and Stripe checkout.
 * Derived from the site's shop content at generation time; edit names and
 * prices here (unitAmount is in the smallest currency unit, e.g. cents).
 */

export interface Product {
  id: string;
  name: string;
  unitAmount: number;
  currency: string;
  image?: string;
}

export const PRODUCTS: Product[] = [
${entries}
];

export function getProduct(id: string): Product | undefined {
  return PRODUCTS.find((product) => product.id === id);
}
`;
}

const NEXT_CART_PAGE = `"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getProduct } from "@/lib/products";

/** Cart persisted in the browser; checkout creates a Stripe Checkout session. */

const STORAGE_KEY = "cms-cart-v1";

type Cart = Record<string, number>;

const EMPTY_CART: Cart = {};

// ---------------------------------------------------------------------------
// A tiny external store backed by localStorage. The component subscribes with
// useSyncExternalStore, which keeps the cart in sync (including across tabs)
// without reading or writing state inside effects.
// ---------------------------------------------------------------------------

let cartCache: Cart = EMPTY_CART;
let cartLoaded = false;
const cartListeners = new Set<() => void>();

function parseStoredCart(raw: string | null): Cart {
  const parsed: unknown = raw ? JSON.parse(raw) : null;
  if (!parsed || typeof parsed !== "object") return EMPTY_CART;
  const cart: Cart = {};
  for (const [id, qty] of Object.entries(parsed as Record<string, unknown>)) {
    const n = Math.floor(Number(qty));
    if (getProduct(id) && n > 0) cart[id] = Math.min(n, 99);
  }
  return cart;
}

function readStorage(): Cart {
  try {
    return parseStoredCart(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    // Corrupted or unavailable storage: start with a fresh cart.
    return EMPTY_CART;
  }
}

function getCartSnapshot(): Cart {
  if (!cartLoaded) {
    cartCache = typeof window === "undefined" ? EMPTY_CART : readStorage();
    cartLoaded = true;
  }
  return cartCache;
}

function getServerCartSnapshot(): Cart {
  return EMPTY_CART;
}

function subscribeToCart(onStoreChange: () => void): () => void {
  cartListeners.add(onStoreChange);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    cartCache = readStorage();
    cartLoaded = true;
    onStoreChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    cartListeners.delete(onStoreChange);
    window.removeEventListener("storage", onStorage);
  };
}

function updateCart(next: Cart): void {
  cartCache = next;
  cartLoaded = true;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage may be unavailable (private mode); the cart then lives in memory.
  }
  for (const notify of cartListeners) notify();
}

// A one-shot flag store: it reports "server" while rendering and "client"
// once React has hydrated, which keeps the server-rendered placeholder from
// flashing an empty cart before the real one is known.
function subscribeWhenClient(onStoreChange: () => void): () => void {
  void onStoreChange;
  return () => {};
}

function getClientFlag(): boolean {
  return true;
}

function getServerFlag(): boolean {
  return false;
}

// "?add=<product-id>" adds an item once, right after hydration.
let addParamApplied = false;

function applyAddParam(): void {
  if (addParamApplied) return;
  addParamApplied = true;
  const add = new URLSearchParams(window.location.search).get("add");
  if (!add || !getProduct(add)) return;
  const next: Cart = { ...getCartSnapshot() };
  next[add] = Math.min((next[add] ?? 0) + 1, 99);
  updateCart(next);
}

export default function CartPage() {
  const router = useRouter();
  const cart = useSyncExternalStore(subscribeToCart, getCartSnapshot, getServerCartSnapshot);
  const hydrated = useSyncExternalStore(subscribeWhenClient, getClientFlag, getServerFlag);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Sync with the browser once: apply a pending "?add=" parameter.
    applyAddParam();
  }, []);

  const items = Object.entries(cart)
    .map(([id, quantity]) => ({ product: getProduct(id), quantity }))
    .filter((item): item is { product: NonNullable<ReturnType<typeof getProduct>>; quantity: number } => Boolean(item.product));
  const total = items.reduce((sum, item) => sum + item.product.unitAmount * item.quantity, 0);
  const currency = items[0]?.product.currency ?? "USD";
  const money = (amount: number) => (amount / 100).toFixed(2) + " " + currency;

  function setQuantity(id: string, quantity: number) {
    const next: Cart = { ...cart };
    if (quantity <= 0) delete next[id];
    else next[id] = Math.min(quantity, 99);
    updateCart(next);
  }

  async function checkout() {
    setBusy(true);
    setError("");
    try {
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((item) => ({ id: item.product.id, quantity: item.quantity })),
        }),
      });
      const data = await response.json();
      if (response.ok && typeof data.url === "string") {
        router.push(data.url);
        return;
      }
      setError(typeof data.error === "string" ? data.error : "Checkout failed. Please try again.");
    } catch {
      setError("Checkout failed. Please try again.");
    }
    setBusy(false);
  }

  if (!hydrated) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-24 text-center text-muted">Loading your cart…</main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="font-heading text-3xl font-bold tracking-tight">Your cart</h1>
      {items.length === 0 ? (
        <p className="mt-6 text-muted">
          Your cart is empty.{" "}
          <Link href="/" className="text-primary underline">
            Back to the store
          </Link>
        </p>
      ) : (
        <>
          <ul className="mt-8 divide-y divide-line border-y border-line">
            {items.map(({ product, quantity }) => (
              <li key={product.id} className="flex items-center justify-between gap-4 py-4">
                <div>
                  <p className="font-medium">{product.name}</p>
                  <p className="text-sm text-muted">{money(product.unitAmount)} each</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={"Decrease quantity of " + product.name}
                    className="h-8 w-8 rounded-theme border border-line text-muted"
                    onClick={() => setQuantity(product.id, quantity - 1)}
                  >
                    −
                  </button>
                  <span className="w-8 text-center font-medium">{quantity}</span>
                  <button
                    type="button"
                    aria-label={"Increase quantity of " + product.name}
                    className="h-8 w-8 rounded-theme border border-line text-muted"
                    onClick={() => setQuantity(product.id, quantity + 1)}
                  >
                    +
                  </button>
                </div>
                <p className="w-24 text-right font-semibold">{money(product.unitAmount * quantity)}</p>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex items-center justify-between">
            <p className="text-lg font-semibold">Total: {money(total)}</p>
            <button
              type="button"
              onClick={checkout}
              disabled={busy}
              className="rounded-btn bg-primary px-6 py-3 font-semibold text-primary-fg disabled:opacity-60"
            >
              {busy ? "Redirecting…" : "Continue to payment"}
            </button>
          </div>
          {error ? <p className="mt-4 text-sm text-rose-600">{error}</p> : null}
          <p className="mt-4 text-sm text-muted">
            Payments are processed securely by Stripe.{" "}
            <Link href="/withdrawal" className="text-primary underline">
              Withdrawal notice
            </Link>
          </p>
        </>
      )}
    </main>
  );
}
`;

const NEXT_CHECKOUT_ROUTE = `import { NextResponse } from "next/server";
import Stripe from "stripe";
import { getProduct } from "@/lib/products";

/**
 * Creates a Stripe Checkout session for the cart.
 * Requires STRIPE_SECRET_KEY in .env (see .env.example).
 */

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    return NextResponse.json(
      { error: "Payments are not configured yet. Add STRIPE_SECRET_KEY to .env." },
      { status: 503 },
    );
  }

  let body: { items?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const requested = Array.isArray(body.items) ? (body.items as Array<Record<string, unknown>>) : [];
  const line_items: Stripe.Checkout.SessionCreateParams.LineItem[] = [];
  for (const item of requested.slice(0, 50)) {
    const product = typeof item?.id === "string" ? getProduct(item.id) : undefined;
    if (!product) continue; // The server catalog is authoritative; unknown ids are ignored.
    const quantity = Math.min(Math.max(Math.floor(Number(item?.quantity) || 1), 1), 99);
    line_items.push({
      quantity,
      price_data: {
        currency: product.currency.toLowerCase(),
        unit_amount: product.unitAmount,
        product_data: { name: product.name },
      },
    });
  }
  if (line_items.length === 0) {
    return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
  }

  const base = (process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin).replace(/\\/$/, "");
  let session: Stripe.Checkout.Session;
  try {
    const stripe = new Stripe(key);
    session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items,
      success_url: base + "/checkout/success?session_id={CHECKOUT_SESSION_ID}",
      cancel_url: base + "/checkout/cancel",
    });
  } catch (error) {
    console.error("[checkout] Stripe session creation failed:", error);
    return NextResponse.json(
      { error: "Could not start the payment. Please try again." },
      { status: 502 },
    );
  }

  return NextResponse.json({ url: session.url });
}
`;

const NEXT_WEBHOOK_ROUTE = `import { NextResponse } from "next/server";
import Stripe from "stripe";

/**
 * Stripe webhook receiver. Register the endpoint /api/stripe/webhook in the
 * Stripe dashboard and put its signing secret in STRIPE_WEBHOOK_SECRET (.env).
 */

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const key = process.env.STRIPE_SECRET_KEY;
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!key || !secret || !signature) {
    return NextResponse.json({ error: "Webhook is not configured." }, { status: 503 });
  }

  const stripe = new Stripe(key);
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(await request.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    // TODO: fulfil the order here (send a confirmation email, notify the owner, ...).
    console.info("[stripe] Checkout completed", {
      session: session.id,
      amount_total: session.amount_total,
      currency: session.currency,
    });
  }

  return NextResponse.json({ received: true });
}
`;

const NEXT_CHECKOUT_SUCCESS = `import Link from "next/link";

export default async function CheckoutSuccess({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const sessionId = typeof params.session_id === "string" ? params.session_id : "";
  return (
    <main className="mx-auto max-w-2xl px-4 py-24 text-center">
      <h1 className="font-heading text-3xl font-bold tracking-tight">Thank you!</h1>
      <p className="mt-4 text-muted">Your payment was received and a confirmation is on its way.</p>
      {sessionId ? <p className="mt-2 text-sm text-muted">Order reference: {sessionId}</p> : null}
      <Link
        href="/"
        className="mt-8 inline-block rounded-btn bg-primary px-6 py-3 font-semibold text-primary-fg"
      >
        Back to the site
      </Link>
    </main>
  );
}
`;

const NEXT_CHECKOUT_CANCEL = `import Link from "next/link";

export default function CheckoutCancel() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-24 text-center">
      <h1 className="font-heading text-3xl font-bold tracking-tight">Payment cancelled</h1>
      <p className="mt-4 text-muted">Nothing was charged. Your cart is still saved in your browser.</p>
      <Link
        href="/cart"
        className="mt-8 inline-block rounded-btn bg-primary px-6 py-3 font-semibold text-primary-fg"
      >
        Back to the cart
      </Link>
    </main>
  );
}
`;

// ---------------------------------------------------------------------------
// Consumer protection: seller legal info + withdrawal notice (Next.js)
// ---------------------------------------------------------------------------

const NEXT_SELLER_FILE = `/**
 * Seller legal information for the shop (consumer protection).
 *
 * EU and Finnish consumer law require online sellers to show their identity
 * before the customer is bound by an order: the seller's legal name, postal
 * address and business ID, plus a contact email. Fill every field below —
 * the /withdrawal page warns about anything that is still empty.
 */

export interface SellerInfo {
  /** Registered legal name, e.g. "Example Ltd". */
  legalName: string;
  /** Postal address, e.g. "Example Street 1, 00100 Helsinki, Finland". */
  address: string;
  /** Business ID / VAT number, e.g. "1234567-8". */
  businessId: string;
  /** Contact email for customers and withdrawal notices. */
  email: string;
  /** Optional phone number. */
  phone: string;
}

export const SELLER: SellerInfo = {
  legalName: "",
  address: "",
  businessId: "",
  email: "",
  phone: "",
};

/** Labels of the seller fields that are still empty (shown as a warning). */
export function missingSellerFields(): string[] {
  const labels: Array<[keyof SellerInfo, string]> = [
    ["legalName", "legal name"],
    ["address", "postal address"],
    ["businessId", "business ID / VAT number"],
    ["email", "contact email"],
  ];
  return labels.filter(([key]) => !SELLER[key].trim()).map(([, label]) => label);
}
`;

function nextWithdrawalPage(siteTitle: string): string {
  return `import type { Metadata } from "next";
import Link from "next/link";
import { SELLER, missingSellerFields } from "@/lib/seller";

export const metadata: Metadata = {
  title: ${jsString("Withdrawal notice · " + siteTitle)},
};

export default async function WithdrawalPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const sent = params.sent === "1";
  const failed = params.error === "1";
  const missing = missingSellerFields();

  return (
    <main className="mx-auto max-w-2xl px-4 py-24">
      <h1 className="font-heading text-3xl font-bold tracking-tight">Withdrawal notice</h1>

      {missing.length > 0 ? (
        <p className="mt-6 rounded-theme border border-line bg-surface p-4 text-sm text-muted">
          Seller information is incomplete ({missing.join(", ")}). Consumer law requires the
          seller&apos;s legal name, address and business ID to be visible before an order is
          confirmed — fill them in <code>lib/seller.ts</code>.
        </p>
      ) : null}

      <section className="mt-10">
        <h2 className="font-heading text-xl font-semibold">Seller</h2>
        <div className="mt-3 space-y-1 text-muted">
          {SELLER.legalName ? <p>{SELLER.legalName}</p> : null}
          {SELLER.address ? <p>{SELLER.address}</p> : null}
          {SELLER.businessId ? <p>Business ID: {SELLER.businessId}</p> : null}
          {SELLER.email ? (
            <p>
              <a className="text-primary underline" href={"mailto:" + SELLER.email}>
                {SELLER.email}
              </a>
            </p>
          ) : null}
          {SELLER.phone ? <p>Phone: {SELLER.phone}</p> : null}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="font-heading text-xl font-semibold">How to withdraw</h2>
        <p className="mt-3 text-muted">
          If you changed your mind about an online order, you can usually withdraw within 14
          days without giving a reason. Send a clear statement to the seller — the form below
          delivers it to the shop owner&apos;s email — or use any other contact detail above.
        </p>
      </section>

      <section className="mt-10">
        <h2 className="font-heading text-xl font-semibold">Send a withdrawal notice</h2>
        {sent ? (
          <p className="mt-4 rounded-theme border border-line bg-surface p-4 text-sm">
            Thanks! Your withdrawal notice has been sent to the shop.
          </p>
        ) : null}
        {failed ? (
          <p className="mt-4 rounded-theme border border-line bg-surface p-4 text-sm text-rose-600">
            The notice could not be sent. Please check the shop configuration or contact the
            seller directly.
          </p>
        ) : null}
        <form action="/api/withdrawal" method="POST" className="mt-4 space-y-4">
          <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
          <div>
            <label htmlFor="withdrawal-name" className="block text-sm font-medium">Name</label>
            <input id="withdrawal-name" name="name" required className="mt-1 w-full rounded-theme border border-line bg-surface px-3.5 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="withdrawal-email" className="block text-sm font-medium">Email</label>
            <input id="withdrawal-email" name="email" type="email" required className="mt-1 w-full rounded-theme border border-line bg-surface px-3.5 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="withdrawal-order" className="block text-sm font-medium">Order reference (if any)</label>
            <input id="withdrawal-order" name="order" className="mt-1 w-full rounded-theme border border-line bg-surface px-3.5 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="withdrawal-address" className="block text-sm font-medium">Delivery address</label>
            <input id="withdrawal-address" name="address" className="mt-1 w-full rounded-theme border border-line bg-surface px-3.5 py-2.5 text-sm" />
          </div>
          <div>
            <label htmlFor="withdrawal-message" className="block text-sm font-medium">Message</label>
            <textarea id="withdrawal-message" name="message" required rows={5} className="mt-1 w-full rounded-theme border border-line bg-surface px-3.5 py-2.5 text-sm" placeholder="I withdraw from the contract concluded on [date] regarding order [reference]." />
          </div>
          <button type="submit" className="rounded-btn bg-primary px-6 py-3 font-semibold text-primary-fg">
            Send withdrawal notice
          </button>
        </form>
      </section>

      <p className="mt-10 text-sm text-muted">
        <Link href="/" className="text-primary underline">Back to the site</Link>
      </p>
    </main>
  );
}
`;
}

function nextWithdrawalRoute(siteTitle: string): string {
  return `import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

/**
 * Withdrawal-notice endpoint (consumer protection).
 *
 * Emails the customer's withdrawal notice to the shop owner. The SMTP account
 * is the platform mail service that SENDS the messages; WITHDRAWAL_TO_EMAIL
 * (falling back to CONTACT_TO_EMAIL) in .env decides where notices are
 * delivered. Without configuration this route answers 503 instead of
 * silently dropping a notice.
 */

export const dynamic = "force-dynamic";

const REQUIRED_SMTP = ["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASS"];

const EMAIL_RE = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

export async function POST(request: Request) {
  const wantsJson = (request.headers.get("accept") ?? "").includes("application/json");
  const finish = (ok: boolean, status: number, message: string) =>
    wantsJson
      ? NextResponse.json({ ok, message }, { status })
      : NextResponse.redirect(new URL(ok ? "/withdrawal?sent=1" : "/withdrawal?error=1", request.url), 303);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return finish(false, 400, "This endpoint expects a form submission.");
  }

  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim();
  const address = String(form.get("address") ?? "").trim();
  const order = String(form.get("order") ?? "").trim();
  const message = String(form.get("message") ?? "").trim();

  // Honeypot: bots fill every field; accept quietly without sending anything.
  if (String(form.get("website") ?? "").trim()) {
    return finish(true, 200, "Thanks!");
  }

  if (!EMAIL_RE.test(email)) {
    return finish(false, 422, "Please provide a valid email address.");
  }
  if (!name || !message) {
    return finish(false, 422, "Name and message are required.");
  }

  const to = process.env.WITHDRAWAL_TO_EMAIL || process.env.CONTACT_TO_EMAIL;
  const missing = REQUIRED_SMTP.filter((key) => !process.env[key]);
  if (!to || missing.length > 0) {
    console.error("[withdrawal] Email not configured; set WITHDRAWAL_TO_EMAIL and SMTP_* in .env", {
      to: Boolean(to),
      missing,
    });
    return finish(
      false,
      503,
      "Email is not configured yet. Add the SMTP_* values and WITHDRAWAL_TO_EMAIL to .env.",
    );
  }

  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

  const site = ${jsString(siteTitle)};
  const lines = [
    "Withdrawal notice",
    "",
    "Name: " + name,
    ...(email ? ["Email: " + email] : []),
    ...(address ? ["Delivery address: " + address] : []),
    ...(order ? ["Order reference: " + order] : []),
    "",
    message,
  ];

  try {
    await transport.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      replyTo: { address: email, name: name || undefined },
      subject: "[" + site + "] Withdrawal notice",
      text: lines.join("\\n"),
    });
  } catch (error) {
    console.error("[withdrawal] Sending failed:", error);
    return finish(false, 502, "Sending the notice failed. Please try again later.");
  }

  return finish(true, 200, "Thanks! Your withdrawal notice has been sent.");
}
`;
}

function nextEnvExample(integrations: ResolvedIntegrations): string {
  const sections: string[] = [];
  if (integrations.contact) {
    sections.push(`# ---------------------------------------------------------------------------
# Contact form (nodemailer)
#
# The SMTP account below is the platform mail service that SENDS the messages.
# The site owner sets CONTACT_TO_EMAIL to the address where messages should be
# delivered. Fill every SMTP_* value before the contact form goes live.
# ---------------------------------------------------------------------------
CONTACT_TO_EMAIL=owner@example.com
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
# Optional: override the sender address (defaults to SMTP_USER).
SMTP_FROM=`);
  }
  if (integrations.commerce) {
    sections.push(`# ---------------------------------------------------------------------------
# Stripe payments (online shop)
#
# STRIPE_SECRET_KEY: your Stripe secret key (sk_test_... / sk_live_...).
# STRIPE_WEBHOOK_SECRET: signing secret of the /api/stripe/webhook endpoint.
# NEXT_PUBLIC_SITE_URL: the public origin of this site, used for the Stripe
#   success/cancel redirects (e.g. https://your-site.example).
# ---------------------------------------------------------------------------
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Withdrawal notices (consumer protection): the /withdrawal form emails the
# shop owner through the SMTP account below. WITHDRAWAL_TO_EMAIL receives the
# notices; it falls back to CONTACT_TO_EMAIL when the site has a contact form.
WITHDRAWAL_TO_EMAIL=owner@example.com
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
# Optional: override the sender address (defaults to SMTP_USER).
SMTP_FROM=`);
  }
  return sections.join("\n\n") + "\n";
}

function scaffoldNextJs(input: ScaffoldInput): Record<string, string> {
  const { document: doc } = input;
  const integrations = resolveIntegrations(doc);
  const files: Record<string, string> = {};

  const dependencies: Record<string, string> = {
    next: "^16.5.3",
    react: "^19.3.1",
    "react-dom": "^19.3.1",
  };
  if (integrations.contact || integrations.commerce) dependencies.nodemailer = "^11.2.0";
  if (integrations.commerce) dependencies.stripe = "^23.4.0";

  files["package.json"] = JSON.stringify(
    {
      name: input.projectSlug,
      version: "0.1.0",
      private: true,
      scripts: {
        dev: "next dev",
        build: "next build",
        start: "next start",
        lint: "eslint",
        "lint:fix": "eslint --fix",
      },
      dependencies,
      devDependencies: {
        "@tailwindcss/turbopack": "^4.3.5",
        "@types/node": "^26.6.12",
        "@types/react": "^19.3.4",
        "@types/react-dom": "^19.3.0",
        eslint: "^10.17.0",
        "eslint-config-next": "^16.5.3",
        tailwindcss: "^4.3.5",
        typescript: "^5",
      },
    },
    null,
    2,
  );

  files["next.config.ts"] = `import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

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

  files["eslint.config.mjs"] = `import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Pages are scaffolded as plain HTML fragments shared across frameworks,
      // so they intentionally use <a> and <img> instead of <Link>/<Image>.
      "@next/next/no-html-link-for-pages": "off",
      "@next/next/no-img-element": "off",
    },
  },
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;
`;

  const fontHref = fontsHref(doc.theme);
  files["app/globals.css"] =
    (fontHref ? `@import url("${fontHref}");\n` : "") +
    `@import "tailwindcss";

${tailwindThemeBlock(doc.theme)}

${EFFECT_CSS}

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
    // With commerce on, the scaffold owns the cart and checkout routes.
    if (integrations.commerce && COMMERCE_PATHS.has(page.path)) continue;
    const route = pageRoutePath(page.path);
    const file = route ? `app${route}/page.tsx` : "app/page.tsx";
    const jsx = htmlToJsx(
      renderRoot(doc, page.path, {
        mode: "publish",
        tailwind: "none",
        formEndpoint: integrations.contact ? "/api/contact" : undefined,
        pageHref: (p) => p,
      }),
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

  // Commerce: cart page + Stripe API routes + product catalog.
  if (integrations.commerce) {
    const products = deriveProducts(doc);
    files["lib/products.ts"] = nextProductsFile(products);
    files["app/cart/page.tsx"] = NEXT_CART_PAGE;
    files["app/api/checkout/route.ts"] = NEXT_CHECKOUT_ROUTE;
    files["app/api/stripe/webhook/route.ts"] = NEXT_WEBHOOK_ROUTE;
    files["app/checkout/success/page.tsx"] = NEXT_CHECKOUT_SUCCESS;
    files["app/checkout/cancel/page.tsx"] = NEXT_CHECKOUT_CANCEL;
    files["lib/seller.ts"] = NEXT_SELLER_FILE;
    files["app/withdrawal/page.tsx"] = nextWithdrawalPage(doc.meta.title || "Shop");
    files["app/api/withdrawal/route.ts"] = nextWithdrawalRoute(doc.meta.title || "Shop");
  }

  // Contact: nodemailer-backed form endpoint.
  if (integrations.contact) {
    files["app/api/contact/route.ts"] = nextContactRoute(doc.meta.title || "this site");
  }

  const envExample = nextEnvExample(integrations);
  if (envExample.trim()) files[".env.example"] = envExample;

  files[".gitignore"] = NEXTJS_GITIGNORE;
  files["README.md"] = readme(
    input,
    [
      "This is a [Next.js](https://nextjs.org) 16 project (App Router, TypeScript,",
      "Tailwind CSS v4) scaffolded by the Polityra Studio workflow.",
      "",
      "## Getting started",
      "",
      "```bash",
      "npm install",
      "npm run dev",
      "```",
      "",
      "Open http://localhost:3000 with your browser to see the result.",
      "",
      integrationReadme(integrations, true),
    ]
      .filter((line) => line !== undefined)
      .join("\n"),
  );

  return files;
}

// ---------------------------------------------------------------------------
// React (Vite) scaffold
// ---------------------------------------------------------------------------

function scaffoldReact(input: ScaffoldInput): Record<string, string> {
  const { document: doc } = input;
  const integrations = resolveIntegrations(doc);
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
        react: "^19.3.1",
        "react-dom": "^19.3.1",
        "react-router-dom": "^7.18.8",
      },
      devDependencies: {
        "@tailwindcss/vite": "^4.3.5",
        "@vitejs/plugin-react": "^6.4.0",
        tailwindcss: "^4.3.5",
        vite: "^8.4.6",
      },
    },
    null,
    2,
  );

  files["vite.config.js"] = `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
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

  files["src/index.css"] = `@import "tailwindcss";

${tailwindThemeBlock(doc.theme)}

${EFFECT_CSS}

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
    [
      "This is a React project (Vite + React Router + Tailwind CSS v4) scaffolded",
      "by the Polityra Studio workflow.",
      "",
      "## Getting started",
      "",
      "```bash",
      "npm install",
      "npm run dev",
      "```",
      "",
      integrationReadme(integrations, false),
    ].join("\n"),
  );

  return files;
}

// ---------------------------------------------------------------------------
// Static site scaffold
// ---------------------------------------------------------------------------

function scaffoldStatic(input: ScaffoldInput): Record<string, string> {
  const integrations = resolveIntegrations(input.document);
  const files = exportSite(input.document, { mode: "publish", tailwind: "cdn" });
  const notes = integrationReadme(integrations, false);
  files["README.md"] = readme(
    input,
    [
      "This is a static HTML/CSS/JS site scaffolded by the Polityra Studio workflow.",
      "",
      "Serve the folder with any static file server, for example:",
      "",
      "```bash",
      "npx serve .",
      "```",
      "",
      notes,
    ]
      .filter(Boolean)
      .join("\n"),
  );
  return files;
}

// ---------------------------------------------------------------------------
// Node.js scaffold
// ---------------------------------------------------------------------------

function nodeServerSource(doc: PageDocument, integrations: ResolvedIntegrations): string {
  const imports: string[] = [
    'import express from "express";',
    'import path from "node:path";',
    'import { fileURLToPath } from "node:url";',
  ];
  if (integrations.contact || integrations.commerce)
    imports.push('import nodemailer from "nodemailer";');
  if (integrations.commerce) imports.push('import Stripe from "stripe";');

  // Body parsers must be mounted BEFORE the routes that read req.body.
  // Stripe webhooks need the raw body, so their raw parser is mounted for
  // that path first; the global JSON parser then skips it (req._body set).
  const parsers =
    integrations.contact || integrations.commerce
      ? `
${
        integrations.commerce
          ? `// Stripe webhooks verify the raw request body.
app.use("/api/stripe/webhook", express.raw({ type: "application/json" }));

`
          : ""
      }app.use(express.urlencoded({ extended: false }));
app.use(express.json());
`
      : "";

  const contact = integrations.contact
    ? `
// --- Contact form (nodemailer) ------------------------------------------------
// The SMTP account is the platform mail service that sends the messages; the
// site owner sets CONTACT_TO_EMAIL in .env to choose where they are delivered.
const REQUIRED_SMTP = ["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASS"];
const EMAIL_RE = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

app.post("/api/contact", async (req, res) => {
  const wantsJson = (req.get("accept") ?? "").includes("application/json");
  const finish = (ok, status, message) =>
    wantsJson
      ? res.status(status).json({ ok, message })
      : res.redirect(303, ok ? "/?contact=sent" : "/?contact=error");

  const kind = String(req.body?._form ?? "contact");
  const name = String(req.body?.name ?? "").trim();
  const email = String(req.body?.email ?? "").trim();
  const phone = String(req.body?.phone ?? "").trim();
  const subject = String(req.body?.subject ?? "").trim();
  const message = String(req.body?.message ?? "").trim();

  // Honeypot: bots fill every field; accept quietly without sending anything.
  if (String(req.body?.website ?? "").trim()) {
    return finish(true, 200, "Thanks!");
  }
  if (!EMAIL_RE.test(email)) {
    return finish(false, 422, "Please provide a valid email address.");
  }
  if (kind === "contact" && (!name || !message)) {
    return finish(false, 422, "Name and message are required.");
  }

  const to = process.env.CONTACT_TO_EMAIL;
  const missing = REQUIRED_SMTP.filter((key) => !process.env[key]);
  if (!to || missing.length > 0) {
    console.error("[contact] Email not configured; set CONTACT_TO_EMAIL and SMTP_* in .env", {
      to: Boolean(to),
      missing,
    });
    return finish(
      false,
      503,
      "Email is not configured yet. Add CONTACT_TO_EMAIL and the SMTP_* values to .env.",
    );
  }

  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

  const site = ${jsString(doc.meta.title || "this site")};
  const lines =
    kind === "newsletter"
      ? ["Newsletter subscription", "", "Email: " + email]
      : [
          "New contact form message",
          "",
          "Name: " + name,
          ...(phone ? ["Phone: " + phone] : []),
          ...(subject ? ["Subject: " + subject] : []),
          ...(email ? ["Reply-to: " + email] : []),
          "",
          message,
        ];

  try {
    await transport.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      replyTo: kind === "newsletter" ? undefined : { address: email, name: name || undefined },
      subject:
        kind === "newsletter"
          ? "Newsletter: " + site
          : "[" + site + "] " + (subject || "Contact form message"),
      text: lines.join("\\n"),
    });
  } catch (error) {
    console.error("[contact] Sending failed:", error);
    return finish(false, 502, "Sending the message failed. Please try again later.");
  }

  return finish(
    true,
    200,
    kind === "newsletter" ? "Thanks for subscribing!" : "Thanks! Your message has been sent.",
  );
});
`
    : "";

  const commerce = integrations.commerce
    ? `
// --- Shop (Stripe Checkout) ---------------------------------------------------
const PRODUCTS = ${JSON.stringify(
        deriveProducts(doc).map(({ id, name, unitAmount, currency }) => ({ id, name, unitAmount, currency })),
        null,
        2,
      )};

function getProduct(id) {
  return PRODUCTS.find((product) => product.id === id);
}

app.post("/api/checkout", async (req, res) => {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) {
    return res
      .status(503)
      .json({ error: "Payments are not configured yet. Add STRIPE_SECRET_KEY to .env." });
  }
  const requested = Array.isArray(req.body?.items) ? req.body.items : [];
  const lineItems = [];
  for (const item of requested.slice(0, 50)) {
    const product = typeof item?.id === "string" ? getProduct(item.id) : undefined;
    if (!product) continue; // The server catalog is authoritative; unknown ids are ignored.
    const quantity = Math.min(Math.max(Math.floor(Number(item?.quantity) || 1), 1), 99);
    lineItems.push({
      quantity,
      price_data: {
        currency: product.currency.toLowerCase(),
        unit_amount: product.unitAmount,
        product_data: { name: product.name },
      },
    });
  }
  if (!lineItems.length) {
    return res.status(400).json({ error: "Your cart is empty." });
  }
  const base = (process.env.PUBLIC_SITE_URL || "http://localhost:" + port).replace(/\\/$/, "");
  try {
    const stripe = new Stripe(key);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      success_url: base + "/checkout/success?session_id={CHECKOUT_SESSION_ID}",
      cancel_url: base + "/checkout/cancel",
    });
    res.json({ url: session.url });
  } catch (error) {
    console.error("[checkout] Stripe session creation failed:", error);
    res.status(502).json({ error: "Could not start the payment. Please try again." });
  }
});

app.post(
  "/api/stripe/webhook",
  async (req, res) => {
    const key = process.env.STRIPE_SECRET_KEY;
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    const signature = req.get("stripe-signature");
    if (!key || !secret || !signature) {
      return res.status(503).json({ error: "Webhook is not configured." });
    }
    const stripe = new Stripe(key);
    let event;
    try {
      event = await stripe.webhooks.constructEventAsync(req.body, signature, secret);
    } catch {
      return res.status(400).json({ error: "Invalid webhook signature." });
    }
    if (event.type === "checkout.session.completed") {
      const session = event.data.object;
      // TODO: fulfil the order here (send a confirmation email, notify the owner, ...).
      console.info("[stripe] Checkout completed", {
        session: session.id,
        amount_total: session.amount_total,
        currency: session.currency,
      });
    }
    res.json({ received: true });
  },
);

// --- Withdrawal notice (consumer-law right of withdrawal) --------------------
// Customers buying online have a statutory right of withdrawal. This form
// emails the shop owner; the owner sets WITHDRAWAL_TO_EMAIL (it falls back to
// CONTACT_TO_EMAIL) and the shared SMTP_* values in .env. The seller's legal
// information belongs on the /withdrawal page — never invent it.
const WITHDRAWAL_SMTP = ["SMTP_HOST", "SMTP_PORT", "SMTP_USER", "SMTP_PASS"];
const WITHDRAWAL_EMAIL_RE = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

app.post("/api/withdrawal", async (req, res) => {
  const finish = (ok) => res.redirect(303, "/withdrawal?" + (ok ? "sent=1" : "error=1"));

  const name = String(req.body?.name ?? "").trim();
  const email = String(req.body?.email ?? "").trim();
  const message = String(req.body?.message ?? "").trim();

  // Honeypot: bots fill every field; accept quietly without sending anything.
  if (String(req.body?.website ?? "").trim()) {
    return finish(true);
  }
  if (!WITHDRAWAL_EMAIL_RE.test(email)) {
    return finish(false);
  }
  if (!name || !message) {
    return finish(false);
  }

  const to = process.env.WITHDRAWAL_TO_EMAIL || process.env.CONTACT_TO_EMAIL;
  const missing = WITHDRAWAL_SMTP.filter((key) => !process.env[key]);
  if (!to || missing.length > 0) {
    console.error("[withdrawal] Email not configured; set WITHDRAWAL_TO_EMAIL and SMTP_* in .env", {
      to: Boolean(to),
      missing,
    });
    return finish(false);
  }

  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });

  const site = ${jsString(doc.meta.title || "this shop")};
  const lines = [
    "Withdrawal notice",
    "",
    "Name: " + name,
    "Email: " + email,
    ...(req.body?.order ? ["Order: " + String(req.body.order).trim()] : []),
    ...(req.body?.address ? ["Address: " + String(req.body.address).trim()] : []),
    "",
    message,
  ];

  try {
    await transport.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      replyTo: { address: email, name: name || undefined },
      subject: "[" + site + "] Withdrawal notice",
      text: lines.join("\\n"),
    });
  } catch (error) {
    console.error("[withdrawal] Sending failed:", error);
    return finish(false);
  }

  return finish(true);
});
`
    : "";

  return `${imports.join("\n")}

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = process.env.PORT || 3000;

app.use(express.static(path.join(__dirname, "public")));
${parsers}${contact}${commerce}
app.listen(port, () => {
  console.log(\`Server running at http://localhost:\${port}\`);
});
`;
}

function nodeCartPage(doc: PageDocument): string {
  return `<!doctype html>
<html lang="${doc.meta.language || "en"}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Cart · ${esc(doc.meta.title || "Shop")}</title>
<script src="${TAILWIND_CDN}"></script>
<script>tailwind.config={theme:{extend:${JSON.stringify(tailwindExtend)}}}</script>
<style>${themeCss(doc.theme)}</style>
<style>html{scroll-behavior:smooth}</style>
</head>
<body class="bg-bg font-body text-fg antialiased">
<main class="mx-auto max-w-3xl px-4 py-16">
  <h1 class="font-heading text-3xl font-bold tracking-tight">Your cart</h1>
  <p id="empty" class="mt-6 hidden text-muted">Your cart is empty. <a class="text-primary underline" href="/">Back to the store</a></p>
  <ul id="items" class="mt-8 divide-y divide-line border-y border-line"></ul>
  <div class="mt-6 flex items-center justify-between">
    <p class="text-lg font-semibold">Total: <span id="total">0.00</span></p>
    <button id="pay" class="rounded-btn bg-primary px-6 py-3 font-semibold text-primary-fg disabled:opacity-60">Continue to payment</button>
  </div>
  <p id="error" class="mt-4 hidden text-sm text-rose-600"></p>
  <p class="mt-4 text-sm text-muted">Payments are processed securely by Stripe.</p>
  <p class="mt-2 text-sm text-muted"><a class="text-primary underline" href="/withdrawal">Withdrawal notice</a></p>
</main>
<script>
const STORAGE_KEY = "cms-cart-v1";
const itemsEl = document.getElementById("items");
const emptyEl = document.getElementById("empty");
const totalEl = document.getElementById("total");
const payEl = document.getElementById("pay");
const errorEl = document.getElementById("error");
let products = [];

function loadCart() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "{}");
    const cart = {};
    for (const [id, qty] of Object.entries(parsed)) {
      const n = Math.floor(Number(qty));
      if (products.some((p) => p.id === id) && n > 0) cart[id] = Math.min(n, 99);
    }
    return cart;
  } catch {
    return {};
  }
}

function saveCart(cart) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Storage may be unavailable; the cart then lives in memory only.
  }
}

let cart = {};

function money(amount) {
  const currency = products[0] ? products[0].currency : "USD";
  return (amount / 100).toFixed(2) + " " + currency;
}

function render() {
  const entries = Object.entries(cart).filter(([id]) => products.some((p) => p.id === id));
  itemsEl.innerHTML = "";
  let total = 0;
  for (const [id, quantity] of entries) {
    const product = products.find((p) => p.id === id);
    total += product.unitAmount * quantity;
    const li = document.createElement("li");
    li.className = "flex items-center justify-between gap-4 py-4";
    const info = document.createElement("div");
    info.innerHTML = '<p class="font-medium"></p><p class="text-sm text-muted"></p>';
    info.firstChild.textContent = product.name;
    info.lastChild.textContent = money(product.unitAmount) + " each";
    const controls = document.createElement("div");
    controls.className = "flex items-center gap-2";
    for (const [label, delta] of [["Decrease quantity", -1], ["Increase quantity", 1]]) {
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-label", label + " of " + product.name);
      button.className = "h-8 w-8 rounded-theme border border-line text-muted";
      button.textContent = delta < 0 ? "−" : "+";
      button.addEventListener("click", () => {
        const next = Math.min(Math.max((cart[id] ?? 0) + delta, 0), 99);
        if (next <= 0) delete cart[id];
        else cart[id] = next;
        saveCart(cart);
        render();
      });
      controls.appendChild(button);
    }
    const qty = document.createElement("span");
    qty.className = "w-8 text-center font-medium";
    qty.textContent = String(quantity);
    controls.prepend(controls.lastChild);
    controls.insertBefore(qty, controls.children[1]);
    const price = document.createElement("p");
    price.className = "w-24 text-right font-semibold";
    price.textContent = money(product.unitAmount * quantity);
    li.append(info, controls, price);
    itemsEl.appendChild(li);
  }
  totalEl.textContent = money(total).split(" ")[0];
  emptyEl.classList.toggle("hidden", entries.length > 0);
  itemsEl.classList.toggle("hidden", entries.length === 0);
  payEl.disabled = entries.length === 0;
}

async function checkout() {
  payEl.disabled = true;
  errorEl.classList.add("hidden");
  try {
    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: Object.entries(cart).map(([id, quantity]) => ({ id, quantity })),
      }),
    });
    const data = await response.json();
    if (response.ok && typeof data.url === "string") {
      window.location.href = data.url;
      return;
    }
    throw new Error(typeof data.error === "string" ? data.error : "Checkout failed.");
  } catch (error) {
    errorEl.textContent = error.message || "Checkout failed. Please try again.";
    errorEl.classList.remove("hidden");
    payEl.disabled = false;
  }
}

payEl.addEventListener("click", checkout);

fetch("/products.json")
  .then((r) => r.json())
  .then((list) => {
    products = list;
    cart = loadCart();
    const add = new URLSearchParams(window.location.search).get("add");
    if (add && products.some((p) => p.id === add)) {
      cart[add] = Math.min((cart[add] ?? 0) + 1, 99);
      saveCart(cart);
    }
    render();
  })
  .catch(() => {
    errorEl.textContent = "Could not load the product catalog.";
    errorEl.classList.remove("hidden");
  });
</script>
</body>
</html>
`;
}

function nodeRedirectPage(title: string, text: string, linkLabel: string, linkHref: string): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<script src="${TAILWIND_CDN}"></script>
<style>body{font-family:system-ui,sans-serif}</style>
</head>
<body style="display:grid;place-items:center;min-height:100vh;margin:0;background:#f8fafc;color:#0f172a">
<main style="text-align:center;padding:2rem">
  <h1 style="font-size:1.875rem;font-weight:700">${esc(title)}</h1>
  <p style="margin-top:1rem;color:#64748b">${esc(text)}</p>
  <a href="${linkHref}" style="display:inline-block;margin-top:2rem;border-radius:0.5rem;background:#4f46e5;padding:0.75rem 1.5rem;font-weight:600;color:#fff;text-decoration:none">${esc(linkLabel)}</a>
</main>
</body>
</html>
`;
}

function nodeWithdrawalPage(doc: PageDocument): string {
  return `<!doctype html>
<html lang="${doc.meta.language || "en"}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Withdrawal notice · ${esc(doc.meta.title || "Shop")}</title>
<script src="${TAILWIND_CDN}"></script>
<script>tailwind.config={theme:{extend:${JSON.stringify(tailwindExtend)}}}</script>
<style>${themeCss(doc.theme)}</style>
</head>
<body class="bg-bg font-body text-fg antialiased">
<main class="mx-auto max-w-2xl px-4 py-16">
  <h1 class="font-heading text-3xl font-bold tracking-tight">Withdrawal notice</h1>
  <!-- TODO: replace the placeholder seller information below with real
       legal details (legal name, postal address, business ID). Consumer law
       requires them to be visible; never publish placeholders. -->
  <section class="mt-8 rounded-theme border border-line bg-surface p-6">
    <h2 class="text-lg font-semibold">Seller</h2>
    <p class="mt-2 text-muted">[Legal name of the seller]</p>
    <p class="text-muted">[Street address, postal code and city]</p>
    <p class="text-muted">[Business ID / Y-tunnus]</p>
    <p class="mt-2 text-muted">Email: [contact email]</p>
  </section>
  <section class="mt-8">
    <h2 class="text-lg font-semibold">How to withdraw</h2>
    <p class="mt-2 text-muted">Consumer law gives you 14 days from receiving the goods to withdraw from this contract without giving a reason. Use the form below to send your notice; a clear statement such as "I withdraw from my contract" is enough.</p>
  </section>
  <p id="sent" class="mt-8 hidden rounded-theme border border-line bg-surface p-4 text-sm">Your withdrawal notice has been sent.</p>
  <p id="failed" class="mt-8 hidden rounded-theme border border-line bg-surface p-4 text-sm text-rose-600">Sending failed. Please check that the email service is configured and try again.</p>
  <form class="mt-8 space-y-4" action="/api/withdrawal" method="POST">
    <p class="hidden"><label>Website <input type="text" name="website" tabindex="-1" autocomplete="off"></label></p>
    <label class="block text-sm font-medium">Your name
      <input name="name" required class="mt-1 w-full rounded-theme border border-line bg-surface px-3.5 py-2.5 text-sm" />
    </label>
    <label class="block text-sm font-medium">Email
      <input name="email" type="email" required class="mt-1 w-full rounded-theme border border-line bg-surface px-3.5 py-2.5 text-sm" />
    </label>
    <label class="block text-sm font-medium">Order reference (optional)
      <input name="order" class="mt-1 w-full rounded-theme border border-line bg-surface px-3.5 py-2.5 text-sm" />
    </label>
    <label class="block text-sm font-medium">Your address (optional)
      <input name="address" class="mt-1 w-full rounded-theme border border-line bg-surface px-3.5 py-2.5 text-sm" />
    </label>
    <label class="block text-sm font-medium">Message
      <textarea name="message" required rows="5" class="mt-1 w-full rounded-theme border border-line bg-surface px-3.5 py-2.5 text-sm" placeholder="I withdraw from the contract concluded on [date] regarding order [reference]."></textarea>
    </label>
    <button type="submit" class="rounded-btn bg-primary px-6 py-3 font-semibold text-primary-fg">Send withdrawal notice</button>
  </form>
  <p class="mt-6 text-sm"><a class="text-primary underline" href="/">Back to the store</a></p>
</main>
<script>
const withdrawalParams = new URLSearchParams(location.search);
if (withdrawalParams.get("sent")) document.getElementById("sent").classList.remove("hidden");
if (withdrawalParams.get("error")) document.getElementById("failed").classList.remove("hidden");
</script>
</body>
</html>
`;
}

function nodeEnvExample(integrations: ResolvedIntegrations): string {
  const sections: string[] = [];
  if (integrations.contact) {
    sections.push(`# ---------------------------------------------------------------------------
# Contact form (nodemailer)
#
# The SMTP account below is the platform mail service that SENDS the messages.
# The site owner sets CONTACT_TO_EMAIL to the address where messages should be
# delivered. Fill every SMTP_* value before the contact form goes live.
# ---------------------------------------------------------------------------
CONTACT_TO_EMAIL=owner@example.com
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
# Optional: override the sender address (defaults to SMTP_USER).
SMTP_FROM=`);
  }
  if (integrations.commerce) {
    sections.push(`# ---------------------------------------------------------------------------
# Stripe payments (online shop)
#
# STRIPE_SECRET_KEY: your Stripe secret key (sk_test_... / sk_live_...).
# STRIPE_WEBHOOK_SECRET: signing secret of the /api/stripe/webhook endpoint.
# PUBLIC_SITE_URL: the public origin of this site, used for the Stripe
#   success/cancel redirects (e.g. https://your-site.example).
# ---------------------------------------------------------------------------
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
PUBLIC_SITE_URL=http://localhost:3000

# Withdrawal notices (consumer protection): the /withdrawal form emails the
# shop owner through the SMTP account below. WITHDRAWAL_TO_EMAIL receives the
# notices; it falls back to CONTACT_TO_EMAIL when the site has a contact form.
WITHDRAWAL_TO_EMAIL=owner@example.com
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
# Optional: override the sender address (defaults to SMTP_USER).
SMTP_FROM=`);
  }
  return sections.length ? sections.join("\n\n") + "\n" : "";
}

function scaffoldNode(input: ScaffoldInput): Record<string, string> {
  const { document: doc } = input;
  const integrations = resolveIntegrations(doc);
  const staticFiles = exportSite(doc, {
    mode: "publish",
    tailwind: "cdn",
    formEndpoint: integrations.contact ? "/api/contact" : undefined,
  });
  // With commerce on, the scaffold owns the cart and checkout routes.
  if (integrations.commerce) {
    for (const path of COMMERCE_PATHS) {
      delete staticFiles[path === "/" ? "index.html" : `${path.slice(1)}/index.html`];
    }
  }

  const dependencies: Record<string, string> = { express: "^4.21.0" };
  if (integrations.contact || integrations.commerce) dependencies.nodemailer = "^11.2.0";
  if (integrations.commerce) dependencies.stripe = "^23.4.0";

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
        dependencies,
      },
      null,
      2,
    ),
    "server.js": nodeServerSource(doc, integrations),
    ".gitignore": `node_modules\n.DS_Store\n.env*\n!.env.example\n`,
  };
  for (const [file, content] of Object.entries(staticFiles)) {
    files[`public/${file}`] = content;
  }

  if (integrations.commerce) {
    const products = deriveProducts(doc);
    files["public/products.json"] = JSON.stringify(
      products.map(({ id, name, unitAmount, currency }) => ({ id, name, unitAmount, currency })),
      null,
      2,
    );
    files["public/cart/index.html"] = nodeCartPage(doc);
    files["public/checkout/success/index.html"] = nodeRedirectPage(
      "Thank you!",
      "Your payment was received and a confirmation is on its way.",
      "Back to the site",
      "/",
    );
    files["public/checkout/cancel/index.html"] = nodeRedirectPage(
      "Payment cancelled",
      "Nothing was charged. Your cart is still saved in your browser.",
      "Back to the cart",
      "/cart",
    );
    files["public/withdrawal/index.html"] = nodeWithdrawalPage(doc);
  }

  const envExample = nodeEnvExample(integrations);
  if (envExample) files[".env.example"] = envExample;

  files["README.md"] = readme(
    input,
    [
      "This is a Node.js (Express) project scaffolded by the Polityra Studio",
      "workflow. It serves the generated site from `public/`.",
      "",
      "## Getting started",
      "",
      "```bash",
      "npm install",
      "npm start",
      "```",
      "",
      integrationReadme(integrations, true),
    ].join("\n"),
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
