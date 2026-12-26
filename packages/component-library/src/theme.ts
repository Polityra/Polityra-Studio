/**
 * Design tokens. Components only use semantic Tailwind colors
 * (bg-primary, text-fg, border-line ...) so a theme swap restyles the whole site.
 */
import type { ThemeInput } from "./types";

export const COLOR_TOKENS = [
  "primary",
  "primaryFg",
  "accent",
  "accentFg",
  "bg",
  "surface",
  "fg",
  "muted",
  "line",
] as const;
export type ColorToken = (typeof COLOR_TOKENS)[number];

const LIGHT = { bg: "#ffffff", surface: "#f8fafc", fg: "#0f172a", muted: "#64748b", line: "#e2e8f0" };
const DARK = { bg: "#0b1020", surface: "#131a2e", fg: "#e5e7eb", muted: "#94a3b8", line: "#263149" };

export const THEME_PRESETS: Record<string, { primary: string; accent: string; vibe: string }> = {
  indigo: { primary: "#4f46e5", accent: "#06b6d4", vibe: "modern SaaS, trustworthy" },
  emerald: { primary: "#059669", accent: "#f59e0b", vibe: "fresh, wellness, eco" },
  rose: { primary: "#e11d48", accent: "#6366f1", vibe: "bold, lifestyle, beauty" },
  amber: { primary: "#d97706", accent: "#0f766e", vibe: "warm, food, craft" },
  sky: { primary: "#0284c7", accent: "#7c3aed", vibe: "clean, travel, health" },
  violet: { primary: "#7c3aed", accent: "#ec4899", vibe: "creative, startups, apps" },
  slate: { primary: "#0f172a", accent: "#2563eb", vibe: "corporate, law, finance" },
  orange: { primary: "#ea580c", accent: "#0ea5e9", vibe: "energetic, fitness, events" },
  teal: { primary: "#0d9488", accent: "#f43f5e", vibe: "calm, medical, services" },
  mono: { primary: "#111827", accent: "#6b7280", vibe: "minimal, portfolio, editorial" },
  lime: { primary: "#65a30d", accent: "#f97316", vibe: "organic, sports, playful" },
  cyan: { primary: "#0891b2", accent: "#a855f7", vibe: "tech, analytics, fresh" },
  pink: { primary: "#db2777", accent: "#8b5cf6", vibe: "fashion, beauty, fun" },
  slate2: { primary: "#475569", accent: "#14b8a6", vibe: "professional, calm, corporate" },
  midnight: { primary: "#6366f1", accent: "#22d3ee", vibe: "night, premium, tech" },
  candy: { primary: "#f472b6", accent: "#fbbf24", vibe: "kids, events, sweets" },
  forest: { primary: "#166534", accent: "#ca8a04", vibe: "outdoors, eco, nature" },
  sunset: { primary: "#f97316", accent: "#ec4899", vibe: "creative, warm, lifestyle" },
  ocean: { primary: "#1e40af", accent: "#06b6d4", vibe: "trust, finance, depth" },
  grape: { primary: "#9333ea", accent: "#84cc16", vibe: "bold, music, nightlife" },
  gold: { primary: "#b45309", accent: "#78716c", vibe: "luxury, jewelry, premium" },
  mint: { primary: "#10b981", accent: "#8b5cf6", vibe: "wellness, health, clean" },
};

/** Whitelisted fonts: name -> Google Fonts family parameter + CSS fallback. */
export const FONTS: Record<string, { google: string; stack: string }> = {
  Inter: { google: "Inter:wght@400;500;600;700", stack: "Inter, ui-sans-serif, system-ui, sans-serif" },
  "DM Sans": { google: "DM+Sans:wght@400;500;700", stack: '"DM Sans", ui-sans-serif, system-ui, sans-serif' },
  Poppins: { google: "Poppins:wght@400;500;600;700", stack: "Poppins, ui-sans-serif, system-ui, sans-serif" },
  Manrope: { google: "Manrope:wght@400;500;700;800", stack: "Manrope, ui-sans-serif, system-ui, sans-serif" },
  "Space Grotesk": { google: "Space+Grotesk:wght@400;500;700", stack: '"Space Grotesk", ui-sans-serif, system-ui, sans-serif' },
  "Playfair Display": { google: "Playfair+Display:wght@400;600;700", stack: '"Playfair Display", Georgia, serif' },
  Merriweather: { google: "Merriweather:wght@400;700", stack: "Merriweather, Georgia, serif" },
  Lora: { google: "Lora:wght@400;600;700", stack: "Lora, Georgia, serif" },
  "Plus Jakarta Sans": { google: "Plus+Jakarta+Sans:wght@400;500;700;800", stack: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif' },
  "Work Sans": { google: "Work+Sans:wght@400;500;600;700", stack: '"Work Sans", ui-sans-serif, system-ui, sans-serif' },
};

const RADIUS: Record<string, [string, string]> = {
  none: ["0px", "0px"],
  sm: ["0.25rem", "0.25rem"],
  md: ["0.5rem", "0.5rem"],
  lg: ["0.75rem", "0.75rem"],
  xl: ["1.25rem", "9999px"],
};

export const DEFAULT_THEME: Required<Pick<ThemeInput, "preset" | "mode" | "fontHeading" | "fontBody" | "radius">> = {
  preset: "indigo",
  mode: "light",
  fontHeading: "Inter",
  fontBody: "Inter",
  radius: "md",
};

export const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

function hexToRgb(hex: string): [number, number, number] {
  let h = hex.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function readableOn(hex: string): string {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.45 ? "#0f172a" : "#ffffff";
}

export function resolveColors(theme: ThemeInput): Record<ColorToken, string> {
  const preset = THEME_PRESETS[theme.preset ?? ""] ?? THEME_PRESETS[DEFAULT_THEME.preset];
  const base = theme.mode === "dark" ? DARK : LIGHT;
  const out: Record<string, string> = {
    primary: preset.primary,
    accent: preset.accent,
    ...base,
  };
  // In dark mode a near-black primary would vanish; lift it.
  if (theme.mode === "dark" && readableOn(out.primary) === "#ffffff" && hexToRgb(out.primary).every((v) => v < 60)) {
    out.primary = "#e5e7eb";
  }
  for (const [k, v] of Object.entries(theme.colors ?? {})) {
    if ((COLOR_TOKENS as readonly string[]).includes(k) && v && HEX.test(v)) out[k] = v;
  }
  out.primaryFg = theme.colors?.primaryFg && HEX.test(theme.colors.primaryFg) ? theme.colors.primaryFg : readableOn(out.primary);
  out.accentFg = theme.colors?.accentFg && HEX.test(theme.colors.accentFg) ? theme.colors.accentFg : readableOn(out.accent);
  return out as Record<ColorToken, string>;
}

const kebab = (s: string) => s.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());

/** CSS custom properties for the theme. Values for colors are space-separated RGB channels. */
export function themeCss(theme: ThemeInput): string {
  const colors = resolveColors(theme);
  const fh = FONTS[theme.fontHeading ?? ""] ?? FONTS[DEFAULT_THEME.fontHeading];
  const fb = FONTS[theme.fontBody ?? ""] ?? FONTS[DEFAULT_THEME.fontBody];
  const [r, rb] = RADIUS[theme.radius ?? DEFAULT_THEME.radius] ?? RADIUS.md;
  const vars = Object.entries(colors)
    .map(([k, v]) => `--c-${kebab(k)}:${hexToRgb(v).join(" ")}`)
    .join(";");
  return `:root{${vars};--radius:${r};--radius-btn:${rb};--font-heading:${fh.stack};--font-body:${fb.stack}}`;
}

export function fontsHref(theme: ThemeInput): string {
  const names = new Set([theme.fontHeading ?? DEFAULT_THEME.fontHeading, theme.fontBody ?? DEFAULT_THEME.fontBody]);
  const fams = [...names].filter((n) => FONTS[n]).map((n) => "family=" + FONTS[n].google);
  return fams.length ? `https://fonts.googleapis.com/css2?${fams.join("&")}&display=swap` : "";
}

/**
 * Tailwind v4 `@theme` block for build-time scaffolds (Next.js / Vite).
 *
 * Statically resolves the document theme into Tailwind's theme namespaces
 * (--color-*, --font-*, --radius-*) so every semantic utility used by the
 * components (bg-primary, text-primary-fg, bg-surface, text-fg, text-muted,
 * border-line, font-heading, font-body, rounded-theme, rounded-btn) works
 * without a tailwind.config file. Pair it with `@import "tailwindcss";`.
 */
export function tailwindThemeBlock(theme: ThemeInput): string {
  const colors = resolveColors(theme);
  const fh = FONTS[theme.fontHeading ?? ""] ?? FONTS[DEFAULT_THEME.fontHeading];
  const fb = FONTS[theme.fontBody ?? ""] ?? FONTS[DEFAULT_THEME.fontBody];
  const [r, rb] = RADIUS[theme.radius ?? DEFAULT_THEME.radius] ?? RADIUS.md;
  const lines = [
    `  --color-primary: ${colors.primary};`,
    `  --color-primary-fg: ${colors.primaryFg};`,
    `  --color-accent: ${colors.accent};`,
    `  --color-accent-fg: ${colors.accentFg};`,
    `  --color-bg: ${colors.bg};`,
    `  --color-surface: ${colors.surface};`,
    `  --color-fg: ${colors.fg};`,
    `  --color-muted: ${colors.muted};`,
    `  --color-line: ${colors.line};`,
    `  --font-heading: ${fh.stack};`,
    `  --font-body: ${fb.stack};`,
    `  --radius-theme: ${r};`,
    `  --radius-btn: ${rb};`,
  ];
  return `@theme {\n${lines.join("\n")}\n}`;
}

const rgbVar = (name: string) => `rgb(var(--c-${name}) / <alpha-value>)`;

/**
 * Tailwind `theme.extend` shared by the CDN script and by a build-time preset.
 * Use as: module.exports = { presets: [{ theme: { extend: tailwindExtend } }] }
 */
export const tailwindExtend = {
  colors: {
    primary: { DEFAULT: rgbVar("primary"), fg: rgbVar("primary-fg") },
    accent: { DEFAULT: rgbVar("accent"), fg: rgbVar("accent-fg") },
    bg: rgbVar("bg"),
    surface: rgbVar("surface"),
    fg: rgbVar("fg"),
    muted: rgbVar("muted"),
    line: rgbVar("line"),
  },
  fontFamily: {
    heading: ["var(--font-heading)"],
    body: ["var(--font-body)"],
  },
  borderRadius: {
    theme: "var(--radius)",
    btn: "var(--radius-btn)",
  },
};

export const THEME_OPTIONS = {
  presets: Object.keys(THEME_PRESETS),
  fonts: Object.keys(FONTS),
  radius: Object.keys(RADIUS),
  modes: ["light", "dark"],
};
