import type { Metadata } from "next";
import { LegalDocument } from "@/components/marketing/legal-document";
import { getLocale, getTexts } from "@/lib/i18n/server";
import { localizedHref } from "@/lib/i18n/routes";
import { localeAlternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTexts();
  const locale = await getLocale();
  return {
    title: t.cookies.seo.title,
    description: t.cookies.seo.description,
    alternates: localeAlternates("cookies", locale),
  };
}

export default async function Page() {
  const t = await getTexts();
  const locale = await getLocale();
  const doc = t.cookies;

  return (
    <LegalDocument
      eyebrow={doc.eyebrow}
      title={doc.title}
      updated={doc.updated}
      intro={doc.intro}
      sections={doc.sections}
      footerLink={{
        href: localizedHref(doc.footerLink.href, locale),
        label: doc.footerLink.label,
      }}
    />
  );
}
