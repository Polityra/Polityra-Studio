import type { Metadata } from "next";

export const siteUrl = new URL(
  process.env.NEXT_PUBLIC_SITE_URL || "https://www.studio.polityra.org",
);

/**
 * Search keywords for the whole site. Leads with the brand and its
 * positioning ("Lovable alternative") so search engines can match the
 * queries people actually use.
 */
export const siteKeywords = [
  "Polityra",
  "Polityra Studio",
  "Lovable alternative",
  "open source Lovable alternative",
  "open source AI website builder",
  "AI website builder",
  "AI app builder",
  "open source website builder",
  "website builder with source code",
  "own your website code",
  "Next.js website builder",
  "Apache 2.0 website builder",
  "vibe coding tool",
  "AI-powered website creation",
] as const;

const socialImage = {
  url: "/images/polityra-studio-banner.png",
  width: 3428,
  height: 946,
  alt: "Polityra Studio",
};

export const publicPages = {
  home: {
    path: "/",
    title: "Open-source AI website builder — Lovable alternative",
    description:
      "Build and refine websites with Polityra Studio, an open-source, AI-assisted website builder maintained by the Polityra organization.",
  },
  features: {
    path: "/features",
    title: "Features",
    description:
      "Explore Polityra Studio features for AI-assisted website creation, project editing, previews, and working with your source code.",
  },
  pricing: {
    path: "/pricing",
    title: "Open source",
    description:
      "Learn about Polityra Studio as an Apache-2.0 licensed open-source project and how to explore and contribute to its code.",
  },
  about: {
    path: "/about",
    title: "About",
    description:
      "Learn about Polityra Studio, the open-source website builder, its guiding principles, and the community behind the project.",
  },
  faq: {
    path: "/faq",
    title: "Frequently asked questions",
    description:
      "Find answers about Polityra Studio, AI-assisted website creation, open-source licensing, hosting, and project data.",
  },
  contact: {
    path: "/contact",
    title: "Contact and contribute",
    description:
      "Find the Polityra Studio community, report issues, explore setup documentation, or learn how to report security concerns.",
  },
  privacy: {
    path: "/privacy",
    title: "Privacy",
    description:
      "Read the Polityra Studio privacy information and learn how data handling depends on the deployment and its configured services.",
  },
  terms: {
    path: "/terms",
    title: "Terms",
    description:
      "Read the terms and project information for using and exploring Polityra Studio.",
  },
  cookies: {
    path: "/cookies",
    title: "Cookies",
    description:
      "Learn about cookies and session storage used by Polityra Studio and how their use can depend on the deployment.",
  },
} as const;

export function pageMetadata(page: (typeof publicPages)[keyof typeof publicPages]): Metadata {
  const title = `${page.title} | Polityra Studio`;

  return {
    title: page.title,
    description: page.description,
    keywords: [...siteKeywords],
    alternates: { canonical: page.path },
    openGraph: {
      type: "website",
      url: page.path,
      siteName: "Polityra Studio",
      title,
      description: page.description,
      images: [socialImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: page.description,
      images: [socialImage],
    },
  };
}
