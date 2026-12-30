import type { Metadata } from "next";
import { Container, PageIntro } from "@/components/marketing/primitives";
import { getLocale, getTexts } from "@/lib/i18n/server";
import { localeAlternates } from "@/lib/seo";
import { ReportForm } from "@/components/marketing/report-form";
import { DriftBackground } from "@/components/marketing/Driftbackground";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTexts();
  const locale = await getLocale();
  return {
    title: t.report.seo.title,
    description: t.report.seo.description,
    alternates: localeAlternates("report", locale),
  };
}

/**
 * Public notice-and-action channel (DSA Art. 16). Anyone can report illegal
 * content or a shop without an account; the form answers with a reference ID.
 */
export default async function ReportPage() {
  const t = await getTexts();
  const r = t.report;

  return (
    <>
      <div className="relative isolate overflow-hidden">
        <DriftBackground />

        <PageIntro eyebrow={r.eyebrow} title={r.title} description={r.description} />
      </div>
      <Container className="py-16 sm:py-24">
        <div className="mx-auto max-w-2xl">
          <ReportForm />
          <p className="mt-10 text-sm leading-6 text-muted">{r.note}</p>
          <p className="mt-3 text-sm leading-6 text-muted">{r.privacyNote}</p>
        </div>
      </Container>
    </>
  );
}
