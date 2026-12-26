import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { Container, PageIntro } from "@/components/marketing/primitives";
import { getLocale, getTexts } from "@/lib/i18n/server";
import { localizedHref } from "@/lib/i18n/routes";
import { localeAlternates } from "@/lib/seo";
import { cn } from "@/lib/utils/cn";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTexts();
  const locale = await getLocale();
  return {
    title: t.pricing.seo.title,
    description: t.pricing.seo.description,
    alternates: localeAlternates("pricing", locale),
  };
}

export default async function PricingPage() {
  const t = await getTexts();
  const locale = await getLocale();
  const p = t.pricing;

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
          {p.plans.map((plan) => (
            <div
              key={plan.name}
              className={cn(
                "relative isolate flex flex-col overflow-hidden rounded-3xl p-8 sm:p-10",
                plan.highlight
                  ? "hero-atmosphere-dark text-white shadow-composer"
                  : "border border-line bg-surface shadow-panel",
              )}
            >
              <h2 className="text-xl font-semibold tracking-tight">{plan.name}</h2>
              <p className={cn("mt-2 max-w-md text-[15px]", plan.highlight ? "text-white/70" : "text-muted")}>
                {plan.description}
              </p>

              <p className="mt-6 flex items-baseline gap-2">
                <span className="text-5xl font-semibold tracking-[-0.04em]">{plan.price}</span>
                <span className={cn("text-sm", plan.highlight ? "text-white/65" : "text-muted")}>{plan.period}</span>
              </p>

              <ul className="mt-8 space-y-3.5">
                {plan.features.map((item) => (
                  <li key={item} className="flex gap-3 text-[15px]">
                    <span
                      className={cn(
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
                        plan.highlight ? "bg-lime text-ink" : "bg-lime-soft text-ink",
                      )}
                    >
                      <Check className="h-3 w-3" aria-hidden="true" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-10">
                <Button
                  asChild
                  className={cn(
                    "w-full rounded-full px-5",
                    plan.highlight
                      ? "bg-lime text-ink hover:bg-lime/85"
                      : "border border-line-strong bg-surface text-ink hover:bg-canvas",
                  )}
                >
                  <Link href={localizedHref(plan.ctaHref, locale)}>
                    {plan.ctaLabel} <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="mx-auto mt-14 max-w-3xl">
          <h2 className="text-lg font-semibold">{p.compareTitle}</h2>
          <dl className="mt-4 divide-y divide-line rounded-3xl border border-line bg-surface px-6 shadow-panel">
            {p.compare.map((row) => (
              <div key={row.label} className="flex justify-between gap-4 py-4 text-[15px]">
                <dt className="text-muted">{row.label}</dt>
                <dd className="text-right font-medium">{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <p className="mx-auto mt-8 max-w-2xl text-center text-sm leading-6 text-muted">
          {p.footnote}{" "}
          <Link href={localizedHref("/faq", locale)} className="font-medium text-cobalt hover:underline">{p.footnoteLink}</Link>.
        </p>
      </Container>
    </>
  );
}
