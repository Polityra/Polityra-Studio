import Link from "next/link";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { Container, PageIntro } from "@/components/marketing/primitives";
import { getLocale, getTexts } from "@/lib/i18n/server";
import { localizedHref } from "@/lib/i18n/routes";
import { localeAlternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTexts();
  const locale = await getLocale();
  return {
    title: t.guides.seo.title,
    description: t.guides.seo.description,
    alternates: localeAlternates("guides", locale),
  };
}

export default async function GuidesPage() {
  const t = await getTexts();
  const locale = await getLocale();
  const p = t.guides;

  return (
    <>
      <div className="relative isolate overflow-hidden">
        <div aria-hidden="true" className="ovelora-hero absolute inset-0 -z-10">
          <span className="ovelora-mountain ovelora-mountain-left" />
          <span className="ovelora-mountain ovelora-mountain-right" />
          <span className="ovelora-valley" />
        </div>


        <PageIntro eyebrow={p.eyebrow} title={p.title} description={p.description} />
      </div>
      <Container className="py-16 sm:py-24">
        <div className="mx-auto max-w-3xl space-y-8">
          {p.guides.map((guide, index) => (
            <article
              key={guide.id}
              id={guide.id}
              className="rounded-3xl border border-line bg-surface p-6 shadow-panel sm:p-8"
            >
              <div className="flex items-center gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cobalt-50 font-mono text-sm font-medium text-cobalt-700">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h2 className="text-xl font-semibold tracking-tight">{guide.title}</h2>
                  <p className="mt-1 text-sm text-muted">{guide.description}</p>
                </div>
              </div>
              <ol className="mt-6 space-y-3">
                {guide.steps.map((step) => (
                  <li key={step} className="flex gap-3 text-[15px] leading-6">
                    <span
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cobalt"
                      aria-hidden="true"
                    />
                    {step}
                  </li>
                ))}
              </ol>
            </article>
          ))}
        </div>
        <div className="mx-auto mt-14 flex max-w-3xl flex-col items-start gap-4 rounded-3xl bg-night p-8 text-white sm:flex-row sm:items-center sm:justify-between sm:p-10">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">{p.ctaTitle}</h2>
            <p className="mt-2 max-w-md text-[15px] leading-7 text-white/70">{p.ctaText}</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Button asChild className="rounded-full bg-lime px-5 text-ink hover:bg-lime/90">
              <Link href={localizedHref("/signup", locale)}>{p.ctaSignup}</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="rounded-full border-white/20 bg-white/10 px-5 text-white shadow-none backdrop-blur-md transition-all duration-200 hover:border-white/30 hover:bg-white/20"
            >
              <Link href={localizedHref("/docs", locale)}>{p.ctaDocs}</Link>
            </Button>
          </div>
        </div>
      </Container>
    </>
  );
}
