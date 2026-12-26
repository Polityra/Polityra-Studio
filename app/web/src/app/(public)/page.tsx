import type { Metadata } from "next";
import { Hero } from "@/components/marketing/home/hero";
import { Intro } from "@/components/marketing/home/intro";
import { Technologies } from "@/components/marketing/home/technologies";
import { Capabilities } from "@/components/marketing/home/capabilities";
import { Workflow } from "@/components/marketing/home/workflow";
import { Ownership } from "@/components/marketing/home/ownership";
import { FinalCta } from "@/components/marketing/home/final-cta";
import { pageMetadata, publicPages, siteUrl } from "@/lib/seo";
import { getTexts } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTexts();
  return pageMetadata({ ...publicPages.home, ...t.seo.home });
}

export default async function Home() {
  const t = await getTexts();

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Polityra Studio",
    alternateName: "Polityra Studio",
    keywords: "Polityra Studio, AI website builder, AI app builder, open source website builder",
    url: siteUrl.toString(),
    description: t.seo.home.description,
    publisher: { "@type": "Organization", name: "Polityra Studio", url: siteUrl.toString() },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />

      <Hero />
      <Intro />
      <Technologies />
      <Capabilities />
      <Workflow />
      <Ownership />
      <FinalCta />
    </>
  );
}