import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Cpu,
  Globe,
  Server,
  Sparkles,
  Wrench,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container, PageIntro } from "@/components/marketing/primitives";
import { getLocale, getTexts } from "@/lib/i18n/server";
import { localizedHref } from "@/lib/i18n/routes";
import { localeAlternates } from "@/lib/seo";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTexts();
  const locale = await getLocale();

  return {
    title: t.about.seo.title,
    description: t.about.seo.description,
    alternates: localeAlternates("about", locale),
  };
}

const OFFERING_ICONS = [Sparkles, Globe, Server, Wrench];
const OPEN_LINKS = [
  { key: "openCtaDocs", href: "/docs" },
  { key: "openCtaHosting", href: "/self-hosting" },
  { key: "openCtaProviders", href: "/providers" },
] as const;

export default async function AboutPage() {
  const t = await getTexts();
  const locale = await getLocale();
  const a = t.about;

  return (
    <>
      {/* Hero */}
      <div className="relative isolate overflow-hidden">
        <div aria-hidden="true" className="ovelora-hero absolute inset-0 -z-10">
          <span className="ovelora-mountain ovelora-mountain-left" />
          <span className="ovelora-mountain ovelora-mountain-right" />
          <span className="ovelora-valley" />
        </div>

        <PageIntro eyebrow={a.eyebrow} title={a.title} description={a.description} />
      </div>

      {/* Why we are building it */}
      <Container className="flex flex-col items-start gap-8 py-20 sm:py-24">
        <h2 className="text-left text-2xl font-semibold tracking-tight">
          {a.whyTitle}
        </h2>
        <div className="w-full max-w-3xl space-y-5 text-left text-[17px] leading-8 text-ink/75">
          {a.whyParagraphs.map((paragraph, index) => (
            <p
              key={index}
              className={index === a.whyParagraphs.length - 1 ? "text-muted" : undefined}
            >
              {paragraph}
            </p>
          ))}
        </div>
      </Container>

      {/* What we offer */}
      <section className="border-y border-line bg-canvas">
        <Container className="py-20 sm:py-24">
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {a.offeringsTitle}
            </h2>
            <p className="mt-3 text-[17px] leading-8 text-muted">{a.offeringsText}</p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {a.offerings.map((offering, index) => {
              const Icon = OFFERING_ICONS[index % OFFERING_ICONS.length];

              return (
                <article
                  key={offering.title}
                  className="rounded-3xl border border-line bg-surface p-7 shadow-panel sm:p-8"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cobalt-50 text-cobalt">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="mt-5 text-xl font-semibold tracking-tight">
                    {offering.title}
                  </h3>
                  <p className="mt-2 text-[15px] leading-7 text-muted">{offering.text}</p>
                  <ul className="mt-5 space-y-2.5">
                    {offering.bullets.map((bullet) => (
                      <li key={bullet} className="flex gap-3 text-[15px] leading-6">
                        <Check
                          className="mt-0.5 h-[18px] w-[18px] shrink-0 text-cobalt"
                          aria-hidden="true"
                        />
                        {bullet}
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </Container>
      </section>

      {/* How a website gets made */}
      <Container className="py-20 sm:py-24">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
          {a.howTitle}
        </h2>
        <ol className="mt-12 grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {a.howSteps.map((step, index) => (
            <li key={step.title}>
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-lime text-sm font-semibold text-ink">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-4 text-lg font-semibold tracking-tight">{step.title}</h3>
              <p className="mt-2 text-[15px] leading-7 text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </Container>

      {/* Principles */}
      <section className="border-y border-line bg-surface">
        <Container className="py-20 sm:py-24">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {a.principlesTitle}
          </h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3">
            {a.principles.map((principle) => (
              <li key={principle.n}>
                <span className="text-sm font-medium text-cobalt">{principle.n}</span>
                <h3 className="mt-3 text-xl font-semibold tracking-tight">
                  {principle.title}
                </h3>
                <p className="mt-2 text-[15px] leading-7 text-muted">{principle.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Open source, your infrastructure */}
      <section className="bg-night text-white">
        <Container className="grid gap-12 py-20 sm:py-24 lg:grid-cols-[minmax(0,1.2fr)_minmax(260px,0.8fr)] lg:gap-16">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {a.openTitle}
            </h2>
            <p className="mt-4 max-w-2xl text-[17px] leading-8 text-white/70">
              {a.openText}
            </p>
            <ul className="mt-8 space-y-3">
              {a.openBullets.map((bullet) => (
                <li key={bullet} className="flex gap-3 text-[15px] leading-7 text-white/80">
                  <Check className="mt-1 h-[18px] w-[18px] shrink-0 text-lime" aria-hidden="true" />
                  {bullet}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-center gap-3">
            {OPEN_LINKS.map(({ key, href }) => (
              <Link
                key={key}
                href={localizedHref(href, locale)}
                className="group flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-4 text-sm font-medium text-white transition-colors hover:border-lime/40 hover:bg-white/[0.1]"
              >
                {a[key]}
                <Cpu
                  className="h-4 w-4 text-white/50 transition-colors group-hover:text-lime"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* CTA */}
      <Container className="flex flex-col items-start justify-between gap-6 py-20 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">{a.ctaTitle}</h2>
          <p className="mt-2 text-muted">{a.ctaText}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="dark" className="rounded-full px-5">
            <a href="https://github.com/Polityra" target="_blank" rel="noreferrer">
              {a.ctaGithub} <ArrowUpRight className="h-4 w-4" />
            </a>
          </Button>
          <Button asChild variant="outline" className="rounded-full px-5">
            <Link href={localizedHref("/features", locale)}>{a.ctaFeatures}</Link>
          </Button>
        </div>
      </Container>
    </>
  );
}
