import en from "@/texts/en.json";
import fi from "@/texts/fi.json";
import { defaultLocale, type Locale } from "./config";

/** English is the source of truth: every other language must match its shape. */
export type Texts = typeof en;

const dictionaries: Record<Locale, Texts> = { en, fi };

export function getDictionary(locale: Locale): Texts {
  return dictionaries[locale] ?? dictionaries[defaultLocale];
}

/** Replace {placeholders} in a text, e.g. format("Hi {name}", { name: "Sam" }). */
export function format(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match,
  );
}