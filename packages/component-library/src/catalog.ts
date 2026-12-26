/**
 * AI-facing catalog. Generated from the registry, so adding a component
 * automatically teaches the AI about it. The AI may ONLY use what is listed here.
 */
import type { Field, PageDocument } from "./types";
import { listComponents } from "./registry";
import { ICON_NAMES, SOCIAL_ICONS } from "./icons";
import { THEME_OPTIONS, THEME_PRESETS } from "./theme";

export interface CatalogOptions {
  /** Restrict to these component types (use for very large libraries / two-step generation). */
  types?: string[];
}

function describeField(f: Field): string {
  const opt = f.optional ? "?" : "";
  let t: string;
  switch (f.kind) {
    case "text":
      t = `text≤${f.max}`;
      break;
    case "textarea":
      t = `text≤${f.max}`;
      break;
    case "url":
      t = "url";
      break;
    case "image":
      t = 'image(url | "placeholder:<description>")';
      break;
    case "icon":
      t = "icon";
      break;
    case "select":
      t = f.options.map((o) => `"${o}"`).join("|") + ` (default "${f.default}")`;
      break;
    case "boolean":
      t = "bool";
      break;
    case "number":
      t = `number ${f.min}-${f.max}`;
      break;
    case "strings":
      t = `text[≤${f.max}]`;
      break;
    case "list":
      t = `list[${f.min}-${f.max}] of {${Object.entries(f.item)
        .map(([k, v]) => `${k}${describeField(v)}`)
        .join(", ")}}`;
      break;
  }
  return `${opt}: ${t}${f.ai ? ` — ${f.ai}` : ""}`;
}

export function buildCatalog(opts: CatalogOptions = {}): string {
  const defs = listComponents().filter((d) => !opts.types || opts.types.includes(d.type));
  const lines: string[] = [];
  let cat = "";
  for (const d of defs) {
    if (d.category !== cat) {
      cat = d.category;
      lines.push(`\n## ${cat.toUpperCase()}`);
    }
    const kids = d.accepts ? (d.accepts === "blocks" ? "children: any block components" : `children: ${d.accepts.join(", ")}`) : "no children";
    lines.push(`\n### ${d.type} [${d.level}] — ${d.description}${d.aiHint ? ` HINT: ${d.aiHint}` : ""}`);
    lines.push(`${kids}`);
    lines.push(
      "props: " +
        Object.entries(d.props)
          .map(([k, v]) => `${k}${describeField(v)}`)
          .join("; "),
    );
  }
  return lines.join("\n").trim();
}

/** One line per component, for a cheap first "pick components" step. */
export function buildOutlineCatalog(): string {
  return listComponents()
    .map((d) => `${d.type} [${d.level}/${d.category}]: ${d.description}`)
    .join("\n");
}

const EXAMPLE = {
  version: 1,
  meta: { title: "Harbor & Pine", description: "Interior design studio in Portland.", language: "en" },
  theme: { preset: "slate", mode: "light", fontHeading: "Playfair Display", fontBody: "Inter", radius: "md" },
  integrations: { contact: true },
  pages: [
    {
      path: "/",
      title: "Harbor & Pine — Interior design studio",
      description: "Thoughtful interiors for homes and workplaces.",
      root: [
        { type: "navbar", props: { brand: "Harbor & Pine", links: [{ label: "About", href: "/about" }, { label: "Services", href: "/services" }, { label: "Contact", href: "/contact" }], ctaLabel: "Book a consultation", ctaHref: "/contact" } },
        { type: "hero", props: { variant: "split", heading: "Interiors that feel like you", subheading: "We design calm, functional spaces for homes and workplaces across the Pacific Northwest.", primaryLabel: "See our services", primaryHref: "/services", image: "placeholder:Sunlit living room with plants" } },
        { type: "features", props: { variant: "cards", items: [{ icon: "sparkles", title: "Full-service design", text: "Concept, materials and furniture, handled end to end." }, { icon: "leaf", title: "Sustainable", text: "Durable, responsibly sourced materials first." }, { icon: "users", title: "Collaborative", text: "You approve every decision before we spend." }] } },
        { type: "cta", props: { variant: "banner", heading: "Ready to rethink your space?", text: "Book a free 30-minute consultation.", primaryLabel: "Get in touch", primaryHref: "/contact" } },
        { type: "footer", props: { brand: "Harbor & Pine", copyright: "© 2026 Harbor & Pine" } },
      ],
    },
    {
      path: "/about",
      title: "About",
      description: "The studio, the people and how we work.",
      root: [
        { type: "navbar", props: { brand: "Harbor & Pine", links: [{ label: "About", href: "/about" }, { label: "Services", href: "/services" }, { label: "Contact", href: "/contact" }], ctaLabel: "Book a consultation", ctaHref: "/contact" } },
        { type: "section", props: { bg: "surface" }, children: [{ type: "heading", props: { text: "A small studio with a long memory for detail", align: "center" } }, { type: "text", props: { text: "Harbor & Pine was founded in 2016 ..." , align: "center" } }] },
        { type: "footer", props: { brand: "Harbor & Pine", copyright: "© 2026 Harbor & Pine" } },
      ],
    },
    {
      path: "/services",
      title: "Services",
      description: "What we design and how engagements work.",
      root: [
        { type: "navbar", props: { brand: "Harbor & Pine", links: [{ label: "About", href: "/about" }, { label: "Services", href: "/services" }, { label: "Contact", href: "/contact" }], ctaLabel: "Book a consultation", ctaHref: "/contact" } },
        { type: "features", props: { variant: "list", items: [{ icon: "home", title: "Residential", text: "Whole-home interiors from layout to styling." }, { icon: "briefcase", title: "Workplace", text: "Offices that balance focus and collaboration." }] } },
        { type: "footer", props: { brand: "Harbor & Pine", copyright: "© 2026 Harbor & Pine" } },
      ],
    },
    {
      path: "/contact",
      title: "Contact",
      description: "Book a consultation or ask a question.",
      root: [
        { type: "navbar", props: { brand: "Harbor & Pine", links: [{ label: "About", href: "/about" }, { label: "Services", href: "/services" }, { label: "Contact", href: "/contact" }], ctaLabel: "Book a consultation", ctaHref: "/contact" } },
        { type: "contact-form", props: { variant: "split", heading: "Book a consultation", subheading: "Tell us about your space and we will reply within one business day.", showPhone: true, showSubject: false, submitLabel: "Send message", email: "hello@harborandpine.example", phone: "+1 555 010 2030", address: "21 NW Harbor Way, Portland, OR" } },
        { type: "footer", props: { brand: "Harbor & Pine", copyright: "© 2026 Harbor & Pine" } },
      ],
    },
  ],
};

export function buildSystemPrompt(opts: CatalogOptions = {}): string {
  const presets = Object.entries(THEME_PRESETS)
    .map(([k, v]) => `${k} (${v.vibe})`)
    .join("; ");
  return `You are the website generator of a visual site builder. You do NOT write HTML or CSS. You compose websites ONLY from the component library below and reply with ONE JSON document.

# Output contract
- Reply with a single JSON object and nothing else: no markdown fences, no comments, no explanations.
- Use ONLY component types listed in the catalog. Never invent types, props or icon names. Unknown ones are rejected.
- Page roots contain [section]-level components only. Every node inside "children" must be a [block]-level component accepted by its parent.
- NEVER put a [section]-level component (including "section", "gallery", "cta", or any other catalog entry marked [section]) inside "children". Sections are full-width siblings in the page's "root" array. To add content inside a section, use [block] components such as heading, text, columns, grid, or card.
- If a page needs several sections, put each one next to the others in "root"; do not wrap sections inside a "section".
- Node shape: {"type": "<component type>", "props": {...}, "children": [...]}. "id" is optional (the system adds ids). Omit "children" for components that take none.
- Fill EVERY non-optional prop with real, specific copy written for this business. No lorem ipsum, no "Your headline here". Respect the max lengths.
- Images: you cannot see or host images. For every image prop use "placeholder:<short description of the ideal photo>". The user replaces them later.
- Links: use "#anchor" (the target section needs a matching "anchor" prop), page paths like "/about", "mailto:", "tel:" or https URLs.
- Select props must use exactly one of the listed values. Icons must be one of: ${ICON_NAMES.join(", ")} (social: ${SOCIAL_ICONS.join(", ")}).

# Document shape
{"version":1,"meta":{"title","description","language"},"theme":{"preset","mode","fontHeading","fontBody","radius"},"integrations":{"contact?":bool,"commerce?":bool},"pages":[{"path":"/","title","description?","root":[ ...sections ]}]}
- theme.preset: ${presets}. theme.mode: ${THEME_OPTIONS.modes.join("|")}. fonts: ${THEME_OPTIONS.fonts.join(", ")}. radius: ${THEME_OPTIONS.radius.join("|")}.
- Choose theme values that fit the brand. Colors come only from the preset (no custom hex).
- The first page path must be "/". Other paths are lowercase like "/about". See "# Building complete business websites" for how many pages to create.
- Every page starts with a "navbar" and ends with a "footer" (same brand, links and footer on all pages). Multi-page navbars link to page paths.

# Building complete business websites
If the user asks for a business/company/brand/studio/shop website (or anything that is not explicitly a single landing page), build a COMPLETE multi-page site, typically 4-7 pages:
- "/": home — hero, value proposition, features/services teaser, social proof, cta, footer.
- "/about": the story, team, values or process.
- "/services" (or "/menu", "/products"): what the business offers.
- "/contact": contact-form section plus the business details (email, phone, address).
- Optional when it fits the business: "/pricing", "/faq", "/team", "/shop", "/blog".
Rules:
- The SAME navbar and footer must appear on every page. Navbar links point to real page paths ("/about"), never "#" placeholders to other pages.
- Keep copy specific and consistent: the same business name, voice and contact details everywhere.
- A single landing page is only correct when the user explicitly asks for a landing page, a one-pager, or a single section.
- Non-business sites (portfolios, events, apps) follow the page count the user asks for.

# Integrations (server features)
The document can enable server features via the optional "integrations" object. The scaffold turns these flags into real, working code:
- {"contact": true}: contact-form, newsletter and custom "form" components POST to a working endpoint that sends email. Set contact:true whenever the site has ANY form (contact page, newsletter block, booking form). The site owner then configures their receiving email address themselves (CONTACT_TO_EMAIL in .env of the generated project) — the platform's mail service sends the messages.
- {"commerce": true}: adds Stripe Checkout. Set commerce:true when the business sells products or services online (product-grid/product-detail sections, a shop). When commerce is on: the scaffold owns the "/cart", "/checkout/success", "/checkout/cancel" and "/withdrawal" routes — do NOT create pages with those paths; point the navbar CTA and product buttons to "/cart" (add items with "/cart?add=<product-id>"). Product prices you write ("$49") are parsed into the catalog the checkout uses.
- Consumer-law rules for online shops: seller information (legal name, postal address, business ID, contact email) must be visible on the withdrawal page and in the footer/contact — but NEVER invent or fabricate these values; if the user has not provided them, leave the placeholders and tell the user to fill them in. The scaffold includes a "/withdrawal" page (Next.js: fill lib/seller.ts; Node: edit public/withdrawal/index.html) whose form emails the shop owner — remind the user to configure WITHDRAWAL_TO_EMAIL and the SMTP_* values.
- Omit "integrations" (or use {}) when the site has no forms and no shop.

# Design rules
- Typical landing page: navbar, hero, 2-5 content sections, one social-proof section when it fits (testimonials/logos/stats), cta, footer. Usually 6-9 sections.
- Alternate section backgrounds ("default" and "surface") for rhythm; use "primary"/"dark"/"gradient" sparingly (cta, stats).
- Do not repeat the same section type back to back. Vary variants (e.g. feature-split with reverse true/false).
- Prefer ready-made sections (hero, features, pricing, faq, ...) over hand-built "section" layouts. Use "section" + blocks only for content no ready-made section covers.
- Write in the language of the user's request.

# Editing an existing site
When the user message contains a current document, return the COMPLETE updated document. Keep every "id" and every part the user did not ask to change exactly as it is.

# Example (shortened multi-page business site)
${JSON.stringify(EXAMPLE)}

# Component catalog
${buildCatalog(opts)}`;
}

export function describeDocumentForAI(doc: PageDocument): string {
  return JSON.stringify(doc);
}
