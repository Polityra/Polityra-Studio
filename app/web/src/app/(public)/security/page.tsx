import Link from "next/link";
import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container, PageIntro } from "@/components/marketing/primitives";
import { getLocale, getTexts } from "@/lib/i18n/server";
import { localizedHref } from "@/lib/i18n/routes";
import { localeAlternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTexts();
  const locale = await getLocale();
  return {
    title: t.security.seo.title,
    description: t.security.seo.description,
    alternates: localeAlternates("security", locale),
  };
}

export default async function SecurityPage() {
  const t = await getTexts();
  const locale = await getLocale();
  const p = t.security;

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
        <div className="grid gap-6 md:grid-cols-2">
          {p.principles.map((principle) => (
            <section
              key={principle.title}
              className="rounded-3xl border border-line bg-surface p-6 shadow-panel sm:p-8"
            >
              <ShieldCheck className="h-6 w-6 text-cobalt" aria-hidden="true" />
              <h2 className="mt-4 text-lg font-semibold tracking-tight">{principle.title}</h2>
              <p className="mt-2 text-[15px] leading-6 text-muted">{principle.text}</p>
            </section>
          ))}
        </div>

        <div className="mt-14 rounded-3xl bg-night p-8 text-white sm:p-10">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{p.reportTitle}</h2>
          <p className="mt-3 max-w-xl text-[15px] leading-7 text-white/70">{p.reportText}</p>
          <ol className="mt-6 space-y-3">
            {p.reportSteps.map((step) => (
              <li key={step} className="flex gap-3 text-[15px] leading-7 text-white/80">
                <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-lime" aria-hidden="true" />
                {step}
              </li>
            ))}
          </ol>
          <a
            href="mailto:security@ovelora.com"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-lime px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-lime/90"
          >
            security@ovelora.com
          </a>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          <section className="rounded-3xl border border-line bg-surface p-6 shadow-panel sm:p-8">
            <h2 className="text-lg font-semibold tracking-tight">{p.scopeTitle}</h2>
            <p className="mt-2 text-[15px] leading-6 text-muted">{p.scopeText}</p>
          </section>
          <section className="rounded-3xl border border-line bg-surface p-6 shadow-panel sm:p-8">
            <h2 className="text-lg font-semibold tracking-tight">{p.disclosureTitle}</h2>
            <p className="mt-2 text-[15px] leading-6 text-muted">{p.disclosureText}</p>
          </section>
        </div>

        <div className="mt-14 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[15px] text-muted">{p.ctaText}</p>
          <Button asChild variant="dark" className="rounded-full px-5">
            <Link href={localizedHref("/contact", locale)}>{p.ctaContact}</Link>
          </Button>
        </div>
      </Container>
    </>
  );
}
