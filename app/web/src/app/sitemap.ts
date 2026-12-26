import type { MetadataRoute } from "next";
import { locales } from "@/lib/i18n/config";
import { indexableRouteKeys, localizedPath } from "@/lib/i18n/routes";
import { siteUrl } from "@/lib/seo";

/**
 * Multilingual sitemap: every indexable marketing page is listed once per
 * language at its own URL, with hreflang alternates so search engines can
 * serve the right language version in search results. Auth and dashboard
 * routes are noindex app pages and stay out (see indexableRouteKeys).
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const home = siteUrl.toString();
  const entries: MetadataRoute.Sitemap = [
    { url: home, alternates: { languages: { en: home } } },
  ];

  for (const key of indexableRouteKeys) {
    const languages = Object.fromEntries(
      locales.map((locale) => [
        locale,
        new URL(localizedPath(key, locale), siteUrl).toString(),
      ]),
    );
    for (const locale of locales) {
      entries.push({ url: languages[locale], alternates: { languages } });
    }
  }

  return entries;
}
