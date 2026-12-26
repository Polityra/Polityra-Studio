import { cookies, headers } from "next/headers";
import {
  defaultLocale,
  isLocale,
  localeCookie,
  localeHeader,
  locales,
  type Locale,
} from "./config";
import { getDictionary, type Texts } from "./texts";

/**
 * Picks the language for the current request:
 * 1. the locale header set by the proxy — marketing routes are locale-specific
 *    by URL (e.g. /features vs /ominaisuudet), which keeps every language at
 *    its own indexable URL for search engines
 * 2. the "lang" cookie, set by the language switcher
 * 3. the browser's Accept-Language header
 * 4. the default language
 */
export async function getLocale(): Promise<Locale> {
  const routed = (await headers()).get(localeHeader);
  if (isLocale(routed)) return routed;

  const saved = (await cookies()).get(localeCookie)?.value;
  if (isLocale(saved)) return saved;

  const accept = (await headers()).get("accept-language") ?? "";
  for (const part of accept.split(",")) {
    const tag = part.split(";")[0].trim().toLowerCase().split("-")[0];
    const match = locales.find((l) => l === tag);
    if (match) return match;
  }

  return defaultLocale;
}

export async function getTexts(): Promise<Texts> {
  return getDictionary(await getLocale());
}
