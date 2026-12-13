import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container, PageIntro } from "@/components/marketing/primitives";
import { pageMetadata, publicPages } from "@/lib/seo";

export const metadata = pageMetadata(publicPages.pricing);

const included = [
  "The complete web app, API and shared packages",
  "AI-assisted website generation and editing",
  "Live preview and version history",
  "Source code export and GitHub export",
  "Your choice of configured AI provider",
  "Apache-2.0: use, modify and distribute",
];

const compare = [
  { label: "Source code", value: "Open, Apache-2.0" },
  { label: "Hosting", value: "Run it yourself" },
  { label: "AI provider", value: "Configured by the operator" },
  { label: "Your projects", value: "Exportable as plain code" },
  { label: "Subscription tiers", value: "None on this site" },
];

export default function PricingPage() {
  return (
    <>
      <PageIntro
        eyebrow="Pricing"
        title="No invented plans. Just an open project."
        description="Polityra Studio is released under Apache-2.0. There are no subscription tiers or prices to compare here."
      />
      <Container className="py-16 sm:py-24">
        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div className="rounded-3xl border border-line bg-surface p-8 sm:p-10">
            <div className="flex items-baseline justify-between gap-4">
              <h2 className="text-2xl font-semibold tracking-tight">Open source</h2>
              <span className="rounded-full bg-lime px-3 py-1 text-xs font-medium text-ink">Apache-2.0</span>
            </div>
            <p className="mt-3 max-w-md text-muted">Everything in the repository, free to run on your own infrastructure.</p>
            <ul className="mt-8 space-y-3.5">
              {included.map((item) => (
                <li key={item} className="flex gap-3 text-[15px]">
                  <Check className="mt-0.5 h-[18px] w-[18px] shrink-0 text-cobalt" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-wrap gap-3">
              <Button asChild variant="dark" className="rounded-full px-5">
                <a href="https://github.com/Polityra/Polityra-CMS" target="_blank" rel="noreferrer">
                  View the repository <ArrowUpRight className="h-4 w-4" />
                </a>
              </Button>
              <Button asChild variant="outline" className="rounded-full px-5">
                <Link href="/signup">Create an account</Link>
              </Button>
            </div>
          </div>

          <div className="rounded-3xl bg-night p-8 text-white sm:p-10">
            <h2 className="text-lg font-semibold">At a glance</h2>
            <dl className="mt-6 divide-y divide-white/10">
              {compare.map((row) => (
                <div key={row.label} className="flex justify-between gap-4 py-4 text-[15px]">
                  <dt className="text-white/60">{row.label}</dt>
                  <dd className="text-right font-medium">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <p className="mt-8 max-w-2xl text-sm leading-6 text-muted">
          A separately operated hosted service, if offered, may have its own terms, availability and costs. This page
          does not describe or promise hosted plans.{" "}
          <Link href="/faq" className="font-medium text-cobalt hover:underline">Read the FAQ</Link>.
        </p>
      </Container>
    </>
  );
}
