/** Helpers shared by section-level components. All Tailwind classes are literal strings. */
import { f } from "../fields";
import { icon } from "../icons";
import { cx, esc, pick } from "../util";
import type { PropSchema, RenderContext } from "../types";

export const BG = ["default", "surface", "primary", "accent", "dark", "gradient"] as const;

const BG_CLASS: Record<string, string> = {
  default: "bg-bg text-fg",
  surface: "bg-surface text-fg",
  primary: "bg-primary text-primary-fg",
  accent: "bg-accent text-accent-fg",
  dark: "bg-fg text-bg",
  gradient: "bg-gradient-to-br from-primary to-accent text-primary-fg",
};
const INVERSE = new Set(["primary", "accent", "dark", "gradient"]);
export const isDark = (p: any): boolean => INVERSE.has(String(p?.bg));
export const bgClass = (bg: unknown): string => pick(BG_CLASS, bg);
export const muted = (dark: boolean): string => (dark ? "opacity-80" : "text-muted");

const SPACING: Record<string, string> = {
  sm: "py-8 md:py-12",
  md: "py-12 md:py-16",
  lg: "py-16 md:py-24",
  xl: "py-24 md:py-32",
};
export const WIDTH: Record<string, string> = {
  narrow: "max-w-3xl",
  default: "max-w-6xl",
  wide: "max-w-7xl",
  full: "max-w-none",
};
export const GAP: Record<string, string> = {
  none: "gap-0",
  xs: "gap-2",
  sm: "gap-4",
  md: "gap-6",
  lg: "gap-8",
  xl: "gap-12",
};

/** Props every full-width section shares. */
export function sectionProps(bg = "default", spacing = "lg"): PropSchema {
  return {
    bg: f.select("Background", BG, bg),
    spacing: f.select("Vertical spacing", Object.keys(SPACING), spacing),
    anchor: f.text("Anchor id", "", {
      optional: true,
      max: 40,
      format: "slug",
      ai: 'lowercase id other links can target, e.g. "pricing" for href "#pricing"',
    }),
  };
}

export function section(
  p: any,
  inner: string,
  o: { tag?: string; width?: string; cls?: string; noPad?: boolean; innerCls?: string } = {},
): string {
  const tag = o.tag ?? "section";
  const id = p.anchor ? ` id="${esc(p.anchor)}"` : "";
  return (
    `<${tag}${id} class="${cx(bgClass(p.bg), !o.noPad && pick(SPACING, p.spacing), o.cls)}">` +
    `<div class="${cx("mx-auto px-4 sm:px-6 lg:px-8", o.width ?? "max-w-6xl", o.innerCls)}">${inner}</div></${tag}>`
  );
}

export function headerProps(o: { eyebrow?: string; heading: string; sub?: string; optionalHeading?: boolean }): PropSchema {
  return {
    eyebrow: f.text("Eyebrow", o.eyebrow ?? "", { max: 60, optional: true, ai: "short label above the heading" }),
    heading: f.text("Heading", o.heading, { max: 120, optional: o.optionalHeading }),
    subheading: f.area("Subheading", o.sub ?? "", { max: 300, optional: true }),
    align: f.select("Header alignment", ["center", "left"], "center"),
  };
}

export function header(p: any, ctx: RenderContext, dark: boolean): string {
  if (!p.heading && !p.eyebrow && !p.subheading) return "";
  const c = p.align === "left" ? "" : "mx-auto text-center";
  return (
    `<div class="${cx("mb-12 max-w-2xl", c)}">` +
    (p.eyebrow
      ? `<p class="${cx("mb-3 text-sm font-semibold uppercase tracking-wider", dark ? "opacity-80" : "text-primary")}" ${ctx.e("eyebrow")}>${esc(p.eyebrow)}</p>`
      : "") +
    (p.heading
      ? `<h2 class="font-heading text-3xl font-bold tracking-tight sm:text-4xl" ${ctx.e("heading")}>${esc(p.heading)}</h2>`
      : "") +
    (p.subheading
      ? `<p class="${cx("mt-4 text-lg", muted(dark))}" ${ctx.e("subheading")}>${esc(p.subheading)}</p>`
      : "") +
    `</div>`
  );
}

export type BtnVariant = "primary" | "secondary" | "outline" | "ghost";
const BTN_SIZE: Record<string, string> = {
  sm: "px-3.5 py-2 text-sm",
  md: "px-5 py-2.5 text-sm",
  lg: "px-7 py-3.5 text-base",
};
const BTN_LIGHT: Record<string, string> = {
  primary: "bg-primary text-primary-fg shadow-sm hover:opacity-90",
  secondary: "border border-line bg-surface text-fg hover:bg-line/50",
  outline: "border border-primary text-primary hover:bg-primary/10",
  ghost: "text-primary hover:bg-primary/10",
};
const BTN_DARK: Record<string, string> = {
  primary: "bg-bg text-fg shadow-sm hover:opacity-90",
  secondary: "bg-white/15 hover:bg-white/25",
  outline: "border border-current hover:bg-white/10",
  ghost: "hover:bg-white/10",
};

export function btn(
  ctx: RenderContext,
  label: string,
  href: string,
  variant: string,
  dark: boolean,
  path: string,
  size = "md",
  o: { icon?: string; submit?: boolean; full?: boolean } = {},
): string {
  if (!label) return "";
  const cls = cx(
    "inline-flex items-center justify-center gap-2 rounded-btn font-semibold transition",
    pick(BTN_SIZE, size),
    pick(dark ? BTN_DARK : BTN_LIGHT, variant),
    o.full && "w-full",
  );
  const inner = `${o.icon ? icon(o.icon, "h-4 w-4") : ""}<span ${ctx.e(path)}>${esc(label)}</span>`;
  if (o.submit) return `<button type="submit" class="${cls}">${inner}</button>`;
  return `<a href="${esc(ctx.href(href))}" class="${cls}">${inner}</a>`;
}

export function iconBox(name: string, dark: boolean, size = "h-11 w-11"): string {
  return `<div class="${cx("inline-flex shrink-0 items-center justify-center rounded-theme", size, dark ? "bg-white/15" : "bg-primary/10 text-primary")}">${icon(name, "h-5 w-5")}</div>`;
}

export function stars(rating: number, cls = "h-4 w-4"): string {
  const n = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
  let out = "";
  for (let i = 0; i < 5; i++) {
    out += `<span class="${i < n ? "text-amber-400" : "text-line"}">${icon("star", cls).replace('fill="none"', 'fill="currentColor"')}</span>`;
  }
  return `<div class="flex items-center gap-0.5" role="img" aria-label="${n} out of 5 stars">${out}</div>`;
}

export const INPUT_CLS =
  "w-full rounded-theme border border-line bg-bg px-3.5 py-2.5 text-sm text-fg placeholder:text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30";

// ---------------------------------------------------------------------------
// Effects: gradients, glows, meshes and motion (pure CSS, no JavaScript).
// ---------------------------------------------------------------------------

export const GRADIENTS = [
  "primary-accent",
  "primary-violet",
  "violet-pink",
  "cyan-blue",
  "emerald-teal",
  "sunset",
  "gold",
  "midnight",
  "candy",
] as const;
export type GradientId = (typeof GRADIENTS)[number];

const GRADIENT_CLASS: Record<string, string> = {
  "primary-accent": "bg-gradient-to-br from-primary to-accent",
  "primary-violet": "bg-gradient-to-br from-primary to-violet-500",
  "violet-pink": "bg-gradient-to-r from-violet-500 to-pink-500",
  "cyan-blue": "bg-gradient-to-r from-cyan-500 to-blue-500",
  "emerald-teal": "bg-gradient-to-r from-emerald-500 to-teal-500",
  sunset: "bg-gradient-to-r from-orange-400 via-rose-500 to-purple-600",
  gold: "bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500",
  midnight: "bg-gradient-to-br from-slate-800 via-indigo-900 to-slate-950",
  candy: "bg-gradient-to-r from-pink-400 via-fuchsia-400 to-amber-300",
};
export const gradientClass = (g: unknown): string => pick(GRADIENT_CLASS, g);

export const GRADIENT_OPTIONS = GRADIENTS as readonly string[];

const GRADIENT_TEXT: Record<string, string> = {
  "primary-accent": "from-primary to-accent",
  "primary-violet": "from-primary to-violet-500",
  "violet-pink": "from-violet-500 to-pink-500",
  "cyan-blue": "from-cyan-500 to-blue-500",
  "emerald-teal": "from-emerald-500 to-teal-500",
  sunset: "from-orange-400 via-rose-500 to-purple-600",
  gold: "from-amber-400 to-yellow-600",
  midnight: "from-slate-300 via-indigo-300 to-slate-400",
  candy: "from-pink-400 via-fuchsia-400 to-amber-300",
};

/** Gradient-painted text (background-clip). Requires a parent with a contrasting bg. */
export function gradientText(g: unknown): string {
  return `bg-gradient-to-r ${pick(GRADIENT_TEXT, g)} bg-clip-text text-transparent`;
}

/** Horizontal gradient line/fill (for dividers, connector lines, card top edges). */
export const gradH = (g: unknown): string => `bg-gradient-to-r ${pick(GRADIENT_TEXT, g)}`;

/**
 * Card painted with a gradient border: gradient padding box + inner surface.
 * `inner` may add its own background (e.g. translucent glass).
 */
export function gradCard(g: unknown, pad: string, inner: string, innerCls = ""): string {
  return `<div class="rounded-theme ${gradientClass(g)} p-[2px]"><div class="rounded-theme ${pad} ${innerCls || "bg-bg"}">${inner}</div></div>`;
}

/** Decorative blurred color blobs. `variant` picks the arrangement. */
export function mesh(variant: string, dark = false): string {
  if (variant === "two")
    return `<div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true"><div class="absolute -left-24 -top-24 h-72 w-72 rounded-full ${dark ? "bg-primary/25" : "bg-primary/20"} blur-3xl"></div><div class="absolute -bottom-24 -right-24 h-72 w-72 rounded-full ${dark ? "bg-accent/25" : "bg-accent/20"} blur-3xl"></div></div>`;
  if (variant === "corners")
    return `<div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true"><div class="absolute -left-32 -top-32 h-80 w-80 rounded-full bg-fuchsia-500/25 blur-3xl"></div><div class="absolute -right-32 -top-32 h-80 w-80 rounded-full bg-cyan-500/25 blur-3xl"></div><div class="absolute -bottom-32 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-amber-500/20 blur-3xl"></div></div>`;
  if (variant === "stripes")
    return `<div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true"><div class="absolute -top-1/2 left-1/4 h-[200%] w-40 -rotate-12 bg-white/5 blur-2xl"></div><div class="absolute -top-1/2 left-1/2 h-[200%] w-24 -rotate-12 bg-white/10 blur-2xl"></div><div class="absolute -top-1/2 left-2/3 h-[200%] w-32 -rotate-12 bg-white/5 blur-2xl"></div></div>`;
  // "glow" (default): one big centered glow
  return `<div class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true"><div class="absolute left-1/2 top-1/2 h-[36rem] w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full ${dark ? "bg-primary/30" : "bg-primary/15"} blur-3xl"></div></div>`;
}

/** Glow ring/shadow for cards and icon tiles. */
export function glow(dark = false): string {
  return dark ? "shadow-[0_0_60px_-15px_rgba(129,140,248,0.6)]" : "shadow-[0_0_50px_-12px_rgba(79,70,229,0.45)]";
}

/** Icon tile with gradient fill and optional glow. */
export function gradIcon(name: string, g: unknown, dark = false, size = "h-12 w-12"): string {
  return `<div class="${cx("inline-flex shrink-0 items-center justify-center rounded-theme text-white", gradientClass(g), glow(dark), size)}">${icon(name, "h-6 w-6")}</div>`;
}

/** Gradient text button (use on light backgrounds; on dark use "secondary" instead). */
export function gradBtn(ctx: RenderContext, label: string, href: string, g: unknown, path: string, o: { icon?: string; full?: boolean; dark?: boolean } = {}): string {
  if (!label) return "";
  const cls = cx(
    "inline-flex items-center justify-center gap-2 rounded-btn px-7 py-3.5 text-base font-semibold text-white shadow-lg transition hover:opacity-90 hover:shadow-xl",
    gradientClass(g),
    o.full && "w-full",
  );
  return `<a href="${esc(ctx.href(href))}" class="${cls}">${o.icon ? icon(o.icon, "h-4 w-4") : ""}<span ${ctx.e(path)}>${esc(label)}</span></a>`;
}

/** Animated sheen that sweeps across a card or button on hover. */
export const shine = (dark = false): string =>
  `<span class="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]" aria-hidden="true"><span class="cms-shine absolute inset-y-0 -left-full w-1/2 skew-x-12 ${dark ? "bg-white/20" : "bg-white/60"}"></span></span>`;

export const shineCard = (dark = false): string => `relative overflow-hidden ${shine(dark)}`;

/** Floating decorative blobs for hero backgrounds. */
export function blobs(variant: string): string {
  if (variant === "grid")
    return `<div class="pointer-events-none absolute inset-0" aria-hidden="true"><div class="cms-float absolute left-[8%] top-[18%] h-16 w-16 rounded-2xl bg-primary/20"></div><div class="cms-float-slow absolute right-[12%] top-[30%] h-10 w-10 rounded-full bg-accent/25"></div><div class="cms-float absolute bottom-[20%] left-[20%] h-8 w-8 rounded-full bg-fuchsia-400/20" style="animation-delay:1.5s"></div></div>`;
  if (variant === "rings")
    return `<div class="pointer-events-none absolute inset-0" aria-hidden="true"><div class="cms-spin-slow absolute -right-24 -top-24 h-72 w-72 rounded-full border-2 border-dashed border-primary/30"></div><div class="cms-spin-reverse absolute -bottom-32 -left-32 h-96 w-96 rounded-full border border-accent/30"></div></div>`;
  // "orb" (default)
  return `<div class="pointer-events-none absolute inset-0" aria-hidden="true"><div class="cms-float absolute right-[10%] top-[15%] h-24 w-24 rounded-full bg-gradient-to-br from-primary/40 to-accent/40 blur-xl"></div><div class="cms-float-slow absolute bottom-[15%] left-[8%] h-16 w-16 rounded-full bg-accent/30 blur-lg" style="animation-delay:2s"></div></div>`;
}

/** Extra classes for section-level components that render their own background. */
export const EFFECT_SECTION_EXTRA: Record<string, string> = {
  none: "",
  mesh: "relative isolate overflow-hidden",
  glow: "relative",
  sparkles: "relative overflow-hidden",
};
