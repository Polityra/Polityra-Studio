import { NextResponse, type NextRequest } from "next/server";
import { localeHeader } from "./lib/i18n/config";
import { resolveRouteSegment, routeSlugs } from "./lib/i18n/routes";

/**
 * Serves every page at a locale-specific URL: /features stays English while
 * /ominaisuudet renders the same page in Finnish — marketing pages, auth
 * pages and the dashboard alike. The locale is decided by the URL (via a
 * request header), not the cookie, so every language lives at its own URL.
 * Localized slugs are rewritten to the canonical English page component;
 * the browser URL is preserved.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const withoutLeading = pathname.slice(1);
  const slash = withoutLeading.indexOf("/");
  const segment = slash === -1 ? withoutLeading : withoutLeading.slice(0, slash);

  const resolved = resolveRouteSegment(segment);
  if (!resolved) return NextResponse.next();

  const headers = new Headers(request.headers);
  headers.set(localeHeader, resolved.locale);

  if (resolved.locale === "en") {
    return NextResponse.next({ request: { headers } });
  }

  // Nested sub-paths ride along: /projektit/123 → /editor/123.
  const rest = slash === -1 ? "" : withoutLeading.slice(slash);
  const url = request.nextUrl.clone();
  url.pathname = `/${routeSlugs[resolved.key].en}${rest}`;
  return NextResponse.rewrite(url, { request: { headers } });
}

export const config = {
  matcher: [
    // Every page route in any language. The proxy itself decides which
    // first segments are localized route slugs (resolveRouteSegment), so
    // adding a slug to the route map needs no matcher edit here. Matcher
    // values must be statically analyzable constants, hence this one
    // negative-lookahead pattern instead of a generated list. Framework
    // internals and public assets are skipped entirely.
    "/((?!api|_next|flags|img|favicon\\.ico|robots\\.txt|sitemap\\.xml).*)",
  ],
};
