import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TemplateUseButton } from "@/components/marketing/template-use-button";
import { Container, PageIntro } from "@/components/marketing/primitives";
import { getLocale, getTexts } from "@/lib/i18n/server";
import { localizedHref } from "@/lib/i18n/routes";
import { localeAlternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTexts();
  const locale = await getLocale();
  return {
    title: t.templates.seo.title,
    description: t.templates.seo.description,
    alternates: localeAlternates("templates", locale),
  };
}

export default async function TemplatesPage() {
  const t = await getTexts();
  const locale = await getLocale();
  const p = t.templates;

  return (
    <>
      <div className="relative isolate overflow-hidden">
        <div aria-hidden="true" className="ovelora-hero absolute inset-0 -z-10">
          <span className="ovelora-mountain ovelora-mountain-left" />
          <span className="ovelora-mountain ovelora-mountain-right" />
          <span className="ovelora-valley" />
        </div>

        <PageIntro eyebrow={p.eyebrow} title={p.title} description={p.description}>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="dark" className="rounded-full px-5">
              <Link href="/">
                {p.ctaStart} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="rounded-full px-5">
              <Link href={localizedHref("/docs", locale)}>{p.ctaDocs}</Link>
            </Button>
          </div>
        </PageIntro>
      </div>
      <Container className="py-16 sm:py-24">
        <div className="space-y-14">
          {p.categories.map((category) => (
            <section key={category.category}>
              <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-cobalt">
                {category.category}
              </h2>
              <div className="mt-5 grid gap-6 md:grid-cols-2">
                {category.templates.map((template) => (
                  <article
                    key={template.name}
                    className="rounded-3xl border border-line bg-surface p-6 shadow-panel sm:p-8"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <h3 className="text-lg font-semibold tracking-tight">{template.name}</h3>
                      <span className="shrink-0 rounded-full bg-cobalt-50 px-3 py-1 text-xs font-medium text-cobalt-700">
                        {template.mode}
                      </span>
                    </div>
                    <p className="mt-2 text-[15px] leading-6 text-muted">{template.description}</p>
                    <div className="mt-5 rounded-2xl bg-canvas p-4">
                      <p className="font-mono text-[13px] leading-6 text-ink/80">{template.prompt}</p>
                    </div>
                    <TemplateUseButton prompt={template.prompt} mode={template.mode} />
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
        <div className="mt-14 rounded-3xl bg-night p-8 text-white sm:p-10">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{p.tipTitle}</h2>
          <p className="mt-3 max-w-2xl text-[15px] leading-7 text-white/70">{p.tipText}</p>
        </div>
      </Container>
    </>
  );
}
