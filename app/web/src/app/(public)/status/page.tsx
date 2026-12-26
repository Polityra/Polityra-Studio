import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";

import { Container, Eyebrow, PageIntro } from "@/components/marketing/primitives";
import { getLocale, getTexts } from "@/lib/i18n/server";
import { localeAlternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTexts();
  const locale = await getLocale();

  return {
    title: t.status.seo.title,
    description: t.status.seo.description,
    alternates: localeAlternates("status", locale),
  };
}

export default async function StatusPage() {
  const t = await getTexts();
  const p = t.status;

  const stats = [
    { label: p.statsMonitored, value: String(p.services.length) },
    { label: p.statsIncidents, value: "0" },
    { label: p.statsSystem, value: p.operational },
  ];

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

      <Container className="py-14 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-3xl">
          {/* Overall status */}
          <section className="rounded-xl border border-line bg-surface">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-6 py-4">
              <span className="h-2 w-2 shrink-0 rounded-full bg-ok" aria-hidden="true" />
              <span className="text-sm font-semibold tracking-tight">
                {p.operational}
              </span>
              <span className="rounded-full border border-ok/25 bg-ok-soft px-2.5 py-0.5 text-[11px] font-medium text-ok">
                {p.badge}
              </span>
              <span className="ml-auto text-xs text-muted">{p.overviewBadge}</span>
            </div>
            <div className="grid divide-y divide-line border-t border-line sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {stats.map((item) => (
                <div key={item.label} className="px-6 py-4">
                  <p className="text-xs text-muted">{item.label}</p>
                  <p className="mt-1 text-sm font-semibold tracking-tight">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Services */}
          <section className="mt-14">
            <Eyebrow>{p.infraEyebrow}</Eyebrow>
            <h2 className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">
              {p.availabilityTitle}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
              {p.availabilityText}
            </p>

            <div className="mt-6 divide-y divide-line rounded-xl border border-line bg-surface">
              {p.services.map((service) => (
                <div
                  key={service.name}
                  className="flex items-center gap-4 px-5 py-4 sm:px-6"
                >
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold tracking-tight">
                      {service.name}
                    </h3>
                    <p className="mt-0.5 text-sm leading-6 text-muted">
                      {service.description}
                    </p>
                  </div>
                  <span className="ml-auto inline-flex shrink-0 items-center gap-2 text-xs font-medium text-ok">
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-ok"
                      aria-hidden="true"
                    />
                    {p.operational}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Incident reporting */}
          <section className="mt-14 rounded-xl border border-line bg-surface px-6 py-7 sm:px-8">
            <Eyebrow>{p.reportEyebrow}</Eyebrow>
            <h2 className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">
              {p.reportTitle}
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
              {p.reportText}
            </p>
            <a
              href="https://github.com/Polityra/polityra-studio/issues"
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-lime px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-lime/90"
            >
              {p.reportCta}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </section>

          <div className="mt-8 flex flex-col gap-2 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-xl text-xs leading-5 text-muted">{p.note}</p>
            <span className="inline-flex items-center gap-2 text-xs font-medium text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-ok" aria-hidden="true" />
              {p.footerStatus}
            </span>
          </div>
        </div>
      </Container>
    </>
  );
}
