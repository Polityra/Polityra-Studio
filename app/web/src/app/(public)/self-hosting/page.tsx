import Link from "next/link";
import type { Metadata } from "next";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container, PageIntro } from "@/components/marketing/primitives";
import { getLocale, getTexts } from "@/lib/i18n/server";
import { localizedHref } from "@/lib/i18n/routes";
import { localeAlternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTexts();
  const locale = await getLocale();

  return {
    title: t.selfHosting.seo.title,
    description: t.selfHosting.seo.description,
    alternates: localeAlternates("self-hosting", locale),
  };
}

export default async function SelfHostingPage() {
  const t = await getTexts();
  const locale = await getLocale();
  const p = t.selfHosting;

  return (
    <>
      {/* Hero */}
      <div className="relative isolate overflow-hidden">
        <div aria-hidden="true" className="ovelora-hero absolute inset-0 -z-10">
          <span className="ovelora-mountain ovelora-mountain-left" />
          <span className="ovelora-mountain ovelora-mountain-right" />
          <span className="ovelora-valley" />
        </div>


        <PageIntro
          eyebrow={p.eyebrow}
          title={p.title}
          description={p.description}
        />
      </div>

      <Container className="py-10 sm:py-16 lg:py-24">
        {/* Requirements and installation steps */}
        <div className="grid grid-cols-1 items-start gap-4 sm:gap-6 lg:grid-cols-[1fr_1.4fr]">

          {/* Requirements */}
          <section className="min-w-0 rounded-2xl border border-line bg-surface p-5 shadow-panel sm:rounded-3xl sm:p-8">
            <h2 className="text-lg font-semibold tracking-tight sm:text-xl">
              {p.requirementsTitle}
            </h2>

            <ul className="mt-5 space-y-3 sm:mt-6 sm:space-y-3.5">
              {p.requirements.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-sm leading-6 sm:gap-3 sm:text-[15px]"
                >
                  <Check
                    className="mt-1 h-4 w-4 shrink-0 text-cobalt sm:h-[18px] sm:w-[18px]"
                    aria-hidden="true"
                  />
                  <span className="min-w-0">{item}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Installation steps */}
          <section className="min-w-0 rounded-2xl border border-line bg-surface p-5 shadow-panel sm:rounded-3xl sm:p-8">
            <h2 className="text-lg font-semibold tracking-tight sm:text-xl">
              {p.stepsTitle}
            </h2>

            <ol className="mt-5 space-y-6 sm:mt-6 sm:space-y-7">
              {p.steps.map((step, index) => (
                <li key={step.title} className="min-w-0">
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 shrink-0 font-mono text-xs font-medium text-cobalt sm:text-sm">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <h3 className="min-w-0 text-sm font-semibold leading-6 sm:text-[15px]">
                      {step.title}
                    </h3>
                  </div>

                  <p className="mt-2 text-sm leading-6 text-muted">
                    {step.text}
                  </p>

                  <pre className="mt-3 max-w-full overflow-x-auto overscroll-x-contain rounded-xl bg-ink p-3 font-mono text-xs leading-6 text-white/90 sm:rounded-2xl sm:p-4 sm:text-[13px]">
                    <code>{step.code}</code>
                  </pre>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Environment variables */}
        <section className="mt-8 rounded-2xl border border-line bg-surface p-5 shadow-panel sm:mt-12 sm:rounded-3xl sm:p-8 lg:p-10">
          <h2 className="text-lg font-semibold tracking-tight sm:text-xl">
            {p.envTitle}
          </h2>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted sm:text-[15px]">
            {p.envText}
          </p>

          <dl className="mt-5 divide-y divide-line sm:mt-6">
            {p.env.map((variable) => (
              <div
                key={variable.name}
                className="grid min-w-0 gap-1.5 py-4 sm:grid-cols-[200px_1fr] sm:gap-6 lg:grid-cols-[240px_1fr]"
              >
                <dt className="break-all font-mono text-xs font-medium text-cobalt-700 sm:text-[13px]">
                  {variable.name}
                </dt>

                <dd className="min-w-0 text-sm leading-6 text-muted">
                  {variable.description}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Production checklist */}
        <section className="mt-8 rounded-2xl border border-line bg-surface p-5 shadow-panel sm:mt-12 sm:rounded-3xl sm:p-8 lg:p-10">
          <h2 className="text-lg font-semibold tracking-tight sm:text-xl">
            {p.productionTitle}
          </h2>

          <ul className="mt-5 grid grid-cols-1 gap-3 sm:mt-6 sm:grid-cols-2 sm:gap-4">
            {p.production.map((item) => (
              <li
                key={item}
                className="flex items-start gap-2.5 text-sm leading-6 sm:gap-3 sm:text-[15px]"
              >
                <Check
                  className="mt-1 h-4 w-4 shrink-0 text-cobalt sm:h-[18px] sm:w-[18px]"
                  aria-hidden="true"
                />
                <span className="min-w-0">{item}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Call to action */}
        <section className="mt-8 flex flex-col gap-6 rounded-2xl bg-night p-5 text-white sm:mt-12 sm:rounded-3xl sm:p-8 lg:flex-row lg:items-center lg:justify-between lg:p-10">
          <div className="min-w-0">
            <h2 className="text-lg font-semibold tracking-tight sm:text-xl">
              {p.ctaTitle}
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-white/70 sm:text-[15px] sm:leading-7">
              {p.ctaText}
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:flex-wrap">
            <Button
              asChild
              className="w-full rounded-full bg-lime px-6 text-ink hover:bg-lime/90 sm:w-auto"
            >
              <Link
                href={localizedHref("/providers", locale)}
                className="justify-center"
              >
                {p.ctaProviders}
              </Link>
            </Button>

            <Button
              asChild
              variant="outline"
              className="w-full rounded-full border-white/20 bg-transparent px-6 text-white hover:border-white/40 hover:bg-white/10 sm:w-auto"
            >
              <Link
                href={localizedHref("/docs", locale)}
                className="justify-center"
              >
                {p.ctaDocs}
              </Link>
            </Button>
          </div>
        </section>
      </Container>
    </>
  );
}