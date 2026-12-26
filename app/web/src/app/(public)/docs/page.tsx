import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { Container, PageIntro } from "@/components/marketing/primitives";
import { DocsExplorer, type DocsSection } from "@/components/marketing/docs-explorer";
import { getLocale, getTexts } from "@/lib/i18n/server";
import { localizedHref } from "@/lib/i18n/routes";
import { localeAlternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTexts();
  const locale = await getLocale();
  return {
    title: t.docs.seo.title,
    description: t.docs.seo.description,
    alternates: localeAlternates("docs", locale),
  };
}

export default async function DocsPage() {
  const t = await getTexts();
  const locale = await getLocale();
  const p = t.docs;

  const sections: DocsSection[] = p.sections.map((section) => ({
    id: section.id,
    title: section.title,
    description: section.description,
    bullets: section.bullets,
    href: section.href ? localizedHref(section.href, locale) : null,
  }));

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

      <Container className="py-16 sm:py-20">
        <div className="rounded-3xl border border-line bg-surface p-8 shadow-panel sm:p-10">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-2xl font-semibold tracking-tight">{p.quickstartTitle}</h2>
            <span className="rounded-full bg-lime px-3 py-1 text-xs font-medium text-ink">
              {p.openLabel}
            </span>
          </div>
          <p className="mt-3 text-muted">{p.quickstartText}</p>
          <ol className="mt-8 grid gap-4 sm:grid-cols-2">
            {p.quickstartSteps.map((step, index) => (
              <li
                key={step}
                className="flex gap-4 rounded-2xl bg-canvas p-4 text-[15px] leading-6"
              >
                <span className="font-mono text-sm font-medium text-cobalt">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-14">
          <DocsExplorer
            sections={sections}
            strings={{
              searchPlaceholder: p.searchPlaceholder,
              searchAria: p.searchAria,
              noResults: p.noResults,
              onThisPage: p.onThisPage,
              learnMore: p.learnMore,
            }}
          />
        </div>

        <div className="mt-14">
          <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-grape">
            {p.moreTitle}
          </h2>
          <div className="mt-5 grid gap-6 md:grid-cols-3">
            {p.more.map((item) => (
              <a
                key={item.href}
                href={localizedHref(item.href, locale)}
                className="group rounded-3xl border border-line bg-surface p-6 shadow-panel transition-colors hover:border-cobalt-200"
              >
                <span className="inline-flex items-center gap-1 text-[15px] font-semibold text-ink group-hover:text-cobalt">
                  {item.label}
                  <ArrowUpRight
                    className="h-4 w-4 text-muted transition-colors group-hover:text-cobalt"
                    aria-hidden="true"
                  />
                </span>
                <p className="mt-2 text-sm leading-6 text-muted">{item.text}</p>
              </a>
            ))}
          </div>
        </div>
      </Container>
    </>
  );
}
