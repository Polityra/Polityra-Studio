import type { Metadata } from "next";
import { LegalDocument } from "@/components/marketing/legal-document";
import { getLocale, getTexts } from "@/lib/i18n/server";
import { localizedHref } from "@/lib/i18n/routes";
import { localeAlternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTexts();
  const locale = await getLocale();
  return {
    title: t.privacy.seo.title,
    description: t.privacy.seo.description,
    alternates: localeAlternates("privacy", locale),
  };
}

export default async function Page() {
  const t = await getTexts();
  const locale = await getLocale();
  const doc = t.privacy;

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
