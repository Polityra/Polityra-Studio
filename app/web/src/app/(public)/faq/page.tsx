import { Accordion } from "@/components/marketing/accordion";
import { Container, PageIntro } from "@/components/marketing/primitives";
import { getLocale, getTexts } from "@/lib/i18n/server";
import { localizedHref } from "@/lib/i18n/routes";
import { localeAlternates } from "@/lib/seo";
import Link from "next/link";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTexts();
  const locale = await getLocale();

  return {
    title: t.faq.seo.title,
    description: t.faq.seo.description,
    alternates: localeAlternates("faq", locale),
  };
}

export default async function FAQPage() {
  const t = await getTexts();
  const locale = await getLocale();
  const f = t.faq;

  const totalQuestions = f.categories.reduce(
    (total, category) => total + category.questions.length,
    0
  );

  return (
    <>
      <div className="relative isolate overflow-hidden">
        <div aria-hidden="true" className="ovelora-hero absolute inset-0 -z-10">
          <span className="ovelora-mountain ovelora-mountain-left" />
          <span className="ovelora-mountain ovelora-mountain-right" />
          <span className="ovelora-valley" />
        </div>

        <PageIntro eyebrow={f.eyebrow} title={f.title} description={f.description} />
      </div>

      <Container className="max-w-6xl py-16 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,1.45fr)_minmax(280px,0.85fr)] lg:gap-16">
          {/* Left: questions */}
          <div className="min-w-0 space-y-12">
            {f.categories.map((category, index) => (
              <section
                key={category.category}
                id={"faq-category-" + index}
                className="scroll-mt-24"
              >
                <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-cobalt">
                  {category.category}
                </h2>
                <div className="mt-4">
                  <Accordion items={category.questions} />
                </div>
              </section>
            ))}
          </div>

          {/* Right: jump-to-topic + contact box */}
          <aside className="space-y-6 lg:sticky lg:top-24">
            <div className="rounded-3xl border border-line bg-surface p-7 sm:p-8">
              <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-grape">
                {f.jumpTitle}
              </h2>
              <nav aria-label="FAQ categories" className="mt-5 space-y-1.5">
                {f.categories.map((category, index) => (
                  <a
                    key={category.category}
                    href={"#faq-category-" + index}
                    className="group flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-canvas"
                  >
                    <span className="text-sm font-medium text-ink group-hover:text-cobalt">
                      {category.category}
                    </span>
                    <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-black/[0.04] px-2 text-xs font-medium text-muted">
                      {category.questions.length}
                    </span>
                  </a>
                ))}
              </nav>
              <p className="mt-5 border-t border-line pt-4 text-xs text-muted">
                {totalQuestions} {totalQuestions === 1 ? "question" : "questions"}
              </p>
            </div>

            <div className="rounded-3xl bg-night p-7 text-white sm:p-8">
              <h2 className="text-xl font-semibold tracking-tight">{f.contactTitle}</h2>
              <p className="mt-3 text-sm leading-7 text-white/70">{f.contactText}</p>
              <Link
                href={localizedHref("/contact", locale)}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-lime px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-lime/85"
              >
                {f.contactCta}
              </Link>
            </div>
          </aside>
        </div>
      </Container>
    </>
  );
}
