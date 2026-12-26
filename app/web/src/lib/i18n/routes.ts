import type { Locale } from "./config";

/**
 * Locale-specific URL slugs for every route in the app.
 *
 * The keys are the canonical English slugs. Each locale gets its own
 * indexable URL (e.g. /features in English, /ominaisuudet in Finnish) so
 * search engines can find and rank the page in every language. The proxy,
 * internal links, hreflang tags and the sitemap all derive from this map —
 * edit a slug here and everything follows.
 *
 * Only the first path segment is localized. Nested routes keep their
 * canonical sub-paths: /tyopoyta/customer renders the customer dashboard
 * in Finnish, /muokkaa/123 the editor for project 123.
 */
export const routeSlugs = {
  // Marketing pages.
  features: { en: "features", fi: "ominaisuudet" },
  pricing: { en: "pricing", fi: "hinnoittelu" },
  faq: { en: "faq", fi: "ukk" },
  about: { en: "about", fi: "tietoja" },
  templates: { en: "templates", fi: "mallipohjat" },
  changelog: { en: "changelog", fi: "muutosloki" },
  status: { en: "status", fi: "tila" },
  docs: { en: "docs", fi: "dokumentaatio" },
  guides: { en: "guides", fi: "oppaat" },
  "self-hosting": { en: "self-hosting", fi: "itse-isannointi" },
  providers: { en: "providers", fi: "tekoalypalvelut" },
  contact: { en: "contact", fi: "yhteystiedot" },
  report: { en: "report", fi: "ilmoita" },
  security: { en: "security", fi: "tietoturva" },
  brand: { en: "brand", fi: "brandi" },
  privacy: { en: "privacy", fi: "tietosuoja" },
  terms: { en: "terms", fi: "kayttoehdot" },
  cookies: { en: "cookies", fi: "evasteet" },
  companies: { en: "companies", fi: "yritykset" },
  // Auth pages.
  login: { en: "login", fi: "kirjaudu" },
  signup: { en: "signup", fi: "rekisteroidy" },
  // Dashboard pages.
  dashboard: { en: "dashboard", fi: "tyopoyta" },
  projects: { en: "projects", fi: "projektit" },
  deployments: { en: "deployments", fi: "julkaisut" },
  domains: { en: "domains", fi: "domainit" },
  billing: { en: "billing", fi: "laskutus" },
  profile: { en: "profile", fi: "profiili" },
  admin: { en: "admin", fi: "hallinta" },
  editor: { en: "editor", fi: "muokkaa" },
} as const;

export type RouteKey = keyof typeof routeSlugs;

export const routeKeys = Object.keys(routeSlugs) as RouteKey[];

const slugIndex = new Map<string, { key: RouteKey; locale: Locale }>();
for (const key of routeKeys) {
  slugIndex.set(routeSlugs[key].en, { key, locale: "en" });
  slugIndex.set(routeSlugs[key].fi, { key, locale: "fi" });
}

/**
 * Routes that stay out of the sitemap: auth and dashboard pages are noindex
 * app pages, and /companies only exists as /companies/[id] — there is no
 * page at the bare slug to list.
 */
const sitemapExcludedRouteKeys = new Set<RouteKey>([
  "login",
  "signup",
  "dashboard",
  "projects",
  "deployments",
  "domains",
  "billing",
  "profile",
  "admin",
  "editor",
  "companies",
]);

/** Marketing routes the sitemap lists, in every language. */
export const indexableRouteKeys = routeKeys.filter(
  (key) => !sitemapExcludedRouteKeys.has(key),
);

/** Resolves a single URL path segment (e.g. "ominaisuudet") to its route. */
export function resolveRouteSegment(
  segment: string,
): { key: RouteKey; locale: Locale } | null {
  return slugIndex.get(segment) ?? null;
}

/** The localized URL path for a route key, e.g. localizedPath("features", "fi") → "/ominaisuudet". */
export function localizedPath(key: RouteKey, locale: Locale): string {
  return `/${routeSlugs[key][locale]}`;
}

/** Splits "/ominaisuudet/foo" into { segment: "ominaisuudet", rest: "/foo" }. */
function splitFirstSegment(
  pathname: string,
): { segment: string; rest: string } | null {
  const withoutLeading = pathname.startsWith("/") ? pathname.slice(1) : pathname;
  if (!withoutLeading) return null;

  const slash = withoutLeading.indexOf("/");
  return slash === -1
    ? { segment: withoutLeading, rest: "" }
    : { segment: withoutLeading.slice(0, slash), rest: withoutLeading.slice(slash) };
}

/**
 * Rewrites an internal href written with its canonical English slug to the
 * slug of `locale`, localizing the route's first segment and preserving the
 * rest of the path, query strings and hash fragments. External URLs, asset
 * paths and unknown routes are returned unchanged, so it is safe to apply
 * to any href coming from the dictionaries.
 */
export function localizedHref(href: string, locale: Locale): string {
  if (!href.startsWith("/") || href.startsWith("//")) return href;

  const [pathPart, ...hashParts] = href.split("#");
  const hash = hashParts.length > 0 ? `#${hashParts.join("#")}` : "";
  const [pathname, ...queryParts] = pathPart.split("?");
  const query = queryParts.length > 0 ? `?${queryParts.join("?")}` : "";

  const split = splitFirstSegment(pathname);
  if (!split) return href;

  const resolved = resolveRouteSegment(split.segment);
  if (!resolved) return href;

  return localizedPath(resolved.key, locale) + split.rest + query + hash;
}

/**
 * The same route in another locale's slug (e.g. "/ominaisuudet" with "en"
 * → "/features"), or null when the path does not start with a localized
 * route slug. The language switcher uses this to move between language
 * URLs on any page, auth and dashboard included.
 */
export function localeSwitchPath(pathname: string, locale: Locale): string | null {
  const split = splitFirstSegment(pathname);
  if (!split) return null;

  const resolved = resolveRouteSegment(split.segment);
  if (!resolved) return null;

  return localizedPath(resolved.key, locale) + split.rest;
}

/**
 * Maps a (possibly localized) path back to its canonical English path by
 * canonicalizing the first segment only, e.g. "/ominaisuudet" → "/features"
 * and "/tyopoyta/customer" → "/dashboard/customer". Used for active-state
 * and icon lookups that are written against canonical slugs.
 */
export function canonicalPath(pathname: string): string {
  return localeSwitchPath(pathname, "en") ?? pathname;
}
