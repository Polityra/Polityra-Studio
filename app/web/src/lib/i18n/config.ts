export const locales = ["en", "fi"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";
export const localeCookie = "lang";

export const localeNames: Record<Locale, string> = {
  en: "English",
  fi: "Suomi",
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}
/**
 * Request header set by the proxy for locale-specific marketing routes.
 * When present, the URL (not the cookie) decides the language, so every
 * language lives at its own indexable URL for search engines.
 */
export const localeHeader = "x-ovelora-locale";
