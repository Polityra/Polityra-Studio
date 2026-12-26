import type { Metadata } from "next";
import { Check } from "lucide-react";
import { Container, PageIntro } from "@/components/marketing/primitives";
import { getLocale, getTexts } from "@/lib/i18n/server";
import { localeAlternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTexts();
  const locale = await getLocale();
  return {
    title: t.providers.seo.title,
    description: t.providers.seo.description,
    alternates: localeAlternates("providers", locale),
  };
}

export default async function ProvidersPage() {
  const t = await getTexts();
  const p = t.providers;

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
          {p.providers.map((provider) => (
            <section
              key={provider.name}
              className="rounded-3xl border border-line bg-surface p-6 shadow-panel sm:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <h2 className="text-lg font-semibold tracking-tight">{provider.name}</h2>
                <span className="shrink-0 rounded-full bg-cobalt-50 px-3 py-1 text-xs font-medium text-cobalt-700">
                  {provider.badge}
                </span>
              </div>
              <p className="mt-2 text-[15px] leading-6 text-muted">{provider.description}</p>
              <ul className="mt-5 space-y-2.5">
                {provider.bullets.map((bullet) => (
                  <li key={bullet} className="flex gap-3 text-[15px] leading-6">
                    <Check className="mt-0.5 h-[18px] w-[18px] shrink-0 text-cobalt" aria-hidden="true" />
                    {bullet}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <div className="mt-14 rounded-3xl border border-line bg-surface p-8 shadow-panel sm:p-10">
          <h2 className="text-xl font-semibold tracking-tight">{p.setupTitle}</h2>
          <ol className="mt-6 space-y-3">
            {p.setup.map((step) => (
              <li key={step} className="flex gap-3 text-[15px] leading-6">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cobalt" aria-hidden="true" />
                {step}
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-14">
          <h2 className="text-xl font-semibold tracking-tight">{p.compareTitle}</h2>
          <div className="mt-5 overflow-x-auto rounded-3xl border border-line bg-surface shadow-panel">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-canvas text-[13px] uppercase tracking-wide text-muted">
                  <th className="px-5 py-3.5 font-medium">{p.compareLabels.name}</th>
                  <th className="px-5 py-3.5 font-medium">{p.compareLabels.runs}</th>
                  <th className="px-5 py-3.5 font-medium">{p.compareLabels.cost}</th>
                  <th className="px-5 py-3.5 font-medium">{p.compareLabels.privacy}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {p.compare.map((row) => (
                  <tr key={row.name}>
                    <td className="px-5 py-4 font-medium">{row.name}</td>
                    <td className="px-5 py-4 text-muted">{row.runs}</td>
                    <td className="px-5 py-4 text-muted">{row.cost}</td>
                    <td className="px-5 py-4 text-muted">{row.privacy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-6 max-w-2xl text-sm leading-6 text-muted">{p.note}</p>
        </div>
      </Container>
    </>
  );
}
