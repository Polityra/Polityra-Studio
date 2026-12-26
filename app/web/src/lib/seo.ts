import type { Metadata } from "next";
import type { Locale } from "@/lib/i18n/config";
import { localizedPath, type RouteKey } from "@/lib/i18n/routes";

export const siteName = "Polityra Studio";

export const siteUrl = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "https://ovelora.com");

export interface PublicPage {
  path: string;
  title: string;
  description: string;
}

export const publicPages = {
  home: {
    path: "/",
    title: "Polityra Studio | Build websites and apps with AI",
    description:
      "Turn your ideas into complete websites and applications. Create, edit and export real code with AI, and own everything you build.",
  },
  features: {
    path: "/features",
    title: "Features | Polityra Studio",
    description:
      "AI-powered creation, live preview, version history, source code export, GitHub integration and configurable AI providers.",
  },
  about: {
    path: "/about",
    title: "About | Polityra Studio",
    description:
      "Polityra Studio is the production deployment of the open-source Polityra Studio project by the Polityra organization.",
  },
  pricing: {
    path: "/pricing",
    title: "Pricing | Polityra Studio",
    description: "Simple plans for building, publishing and growing your sites with Polityra Studio.",
  },
  contact: {
    path: "/contact",
    title: "Contact | Polityra Studio",
    description: "Get in touch with the Polityra Studio team.",
  },
  faq: {
    path: "/faq",
    title: "FAQ | Polityra Studio",
    description: "Frequently asked questions about Polityra Studio and the Polityra Studio project.",
  },
  terms: {
    path: "/terms",
    title: "Terms | Polityra Studio",
    description: "Terms of service for using Polityra Studio.",
  },
  privacy: {
    path: "/privacy",
    title: "Privacy | Polityra Studio",
    description: "How Polityra Studio handles your data.",
  },
  cookies: {
    path: "/cookies",
    title: "Cookies | Polityra Studio",
    description: "How Polityra Studio uses cookies.",
  },
  signup: {
    path: "/signup",
    title: "Get started | Polityra Studio",
    description: "Create your Polityra Studio account and build your first site in minutes.",
  },
} as const satisfies Record<string, PublicPage>;

export function pageMetadata(page: PublicPage): Metadata {
  const url = new URL(page.path, siteUrl).toString();
  return {
    metadataBase: siteUrl,
    title: page.title,
    description: page.description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName,
      title: page.title,
      description: page.description,
      url,
    },
    twitter: {
      card: "summary_large_image",
      title: page.title,
      description: page.description,
    },
  };
}
/**
 * Locale-aware metadata alternates for a marketing route: the canonical URL
 * is the one for the language actually being served, and hreflang links tell
 * search engines about every language version (x-default → English).
 */
export function localeAlternates(
  key: RouteKey,
  locale: Locale,
  /** Extra path after the route slug, e.g. "/openai" for /companies/openai. */
  suffix = "",
): NonNullable<Metadata["alternates"]> {
  const en = new URL(localizedPath(key, "en") + suffix, siteUrl).toString();
  const fi = new URL(localizedPath(key, "fi") + suffix, siteUrl).toString();
  return {
    canonical: locale === "fi" ? fi : en,
    languages: { en, fi, "x-default": en },
  };
}
