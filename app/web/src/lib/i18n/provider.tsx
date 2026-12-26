"use client";

import { createContext, useContext } from "react";
import type { Locale } from "./config";
import type { Texts } from "./texts";

interface LocaleContextValue {
  locale: Locale;
  texts: Texts;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({
  locale,
  texts,
  children,
}: LocaleContextValue & { children: React.ReactNode }) {
  return <LocaleContext.Provider value={{ locale, texts }}>{children}</LocaleContext.Provider>;
}

function useLocaleContext(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error("useTexts and useLocale must be used inside <LocaleProvider>.");
  return ctx;
}

/** All texts for the selected language, for client components. */
export function useTexts(): Texts {
  return useLocaleContext().texts;
}

export function useLocale(): Locale {
  return useLocaleContext().locale;
}