import Link from "next/link";
import { ArrowRight, Check, GitBranch, History, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { BrowserFrame, Container, Eyebrow, PageIntro } from "@/components/marketing/primitives";
import { getLocale, getTexts } from "@/lib/i18n/server";
import { localizedHref } from "@/lib/i18n/routes";
import { localeAlternates } from "@/lib/seo";

function Block({
  id,
  eyebrow,
  title,
  text,
  bullets,
  status,
  flip,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  text: string;
  bullets: string[];
  status?: string;
  flip?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="relative scroll-mt-20 border-b border-line/70 py-20 last:border-0 sm:py-28 even:bg-canvas/50"
    >
      <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div className={flip ? "lg:order-2" : undefined}>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] sm:text-[2.4rem] sm:leading-[1.1]">
            {title}
          </h2>
          <p className="mt-4 text-[17px] leading-8 text-muted">{text}</p>

          <ul className="mt-6 space-y-3">
            {bullets.map((b) => (
              <li key={b} className="flex gap-3 text-[15px] leading-6">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cobalt/10">
                  <Check className="h-3 w-3 text-cobalt" aria-hidden="true" />
                </span>
                {b}
              </li>
            ))}
          </ul>

          {status && (
            <p className="mt-6 inline-block rounded-full border border-warn/10 bg-warn-soft/80 px-3 py-1 text-xs font-medium text-warn">
              {status}
            </p>
          )}
        </div>

        <div className={flip ? "lg:order-1" : undefined}>
          {children}
        </div>
      </Container>
    </section>
  );
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTexts();
  const locale = await getLocale();

  return {
    title: t.features.seo.title,
    description: t.features.seo.description,
    alternates: localeAlternates("features", locale),
  };
}

export default async function FeaturesPage() {
  const t = await getTexts();
  const locale = await getLocale();
  const f = t.features;

  return (
    <>
      <div className="relative isolate overflow-hidden">
        <div aria-hidden="true" className="ovelora-hero absolute inset-0 -z-10">
          <span className="ovelora-mountain ovelora-mountain-left" />
          <span className="ovelora-mountain ovelora-mountain-right" />
          <span className="ovelora-valley" />
        </div>

        <PageIntro eyebrow={f.eyebrow} title={f.title} description={f.description}>
          <div className="flex flex-wrap gap-3">
            <Button asChild variant="dark" className="rounded-full px-5">
              <Link href={localizedHref("/signup", locale)}>{f.ctaStart}</Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="rounded-full border-white/50 bg-white px-5 shadow-sm backdrop-blur-md transition-all duration-200 hover:border-gray-300 hover:bg-white"
            >
              <a href="https://github.com/Polityra" target="_blank" rel="noreferrer">
                {f.ctaSource}
              </a>
            </Button>
          </div>
        </PageIntro>
      </div>

      <Block
        id="create"
        eyebrow={f.create.eyebrow}
        title={f.create.title}
        text={f.create.text}
        bullets={f.create.bullets}
      >
        <div className="rounded-3xl border border-white/80 bg-white/65 p-5 shadow-[0_12px_40px_rgb(21_24_39/0.06),inset_0_1px_0_rgb(255_255_255/0.9)] backdrop-blur-xl">
          <div className="rounded-2xl border border-white/80 bg-white/75 p-4 shadow-sm">
            <p className="text-[15px] leading-7">{f.create.samplePrompt}</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="rounded-full border border-line/70 bg-white/80 px-3 py-1 text-xs">
                {f.create.sampleMode}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-grape to-bubblegum text-white shadow-md shadow-grape/20">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          </div>
        </div>
      </Block>

      <Block
        id="build"
        flip
        eyebrow={f.build.eyebrow}
        title={f.build.title}
        text={f.build.text}
        bullets={f.build.bullets}
      >
        <div className="rounded-3xl border border-white/70 bg-white/50 p-2 shadow-[0_16px_48px_rgb(21_24_39/0.07)] backdrop-blur-lg">
          <BrowserFrame url="your-site.ovelora.com">
            <div className="space-y-4 p-8">
              <div className="h-3 w-24 rounded-full bg-cobalt/70" />
              <div className="h-6 w-3/4 rounded-md bg-ink/85" />
              <div className="h-6 w-1/2 rounded-md bg-ink/85" />
              <div className="h-3 w-2/3 rounded-full bg-line-strong" />
              <div className="h-10 w-32 rounded-lg bg-cobalt" />
              <div className="h-28 rounded-xl bg-gradient-to-br from-cobalt-100 to-lime-soft" />
            </div>
          </BrowserFrame>
        </div>
      </Block>

      <Block
        id="own"
        eyebrow={f.own.eyebrow}
        title={f.own.title}
        text={f.own.text}
        bullets={f.own.bullets}
      >
        <div className="space-y-3 rounded-3xl border border-white/80 bg-white/60 p-4 shadow-[0_12px_36px_rgb(21_24_39/0.05)] backdrop-blur-xl">
          <div className="flex items-center gap-3 rounded-2xl border border-white/80 bg-white/80 p-4 shadow-sm">
            <GitBranch className="h-5 w-5" aria-hidden="true" />
            <span className="font-medium">your-org / your-site</span>
            <span className="ml-auto rounded-full bg-ok-soft px-2.5 py-0.5 text-xs font-medium text-ok">
              Exported
            </span>
          </div>

          {["Version 3 · current", "Version 2", "Version 1"].map((v, i) => (
            <div
              key={v}
              className={`flex items-center gap-3 rounded-xl border p-3.5 text-sm transition-colors ${
                i === 0
                  ? "border-cobalt/15 bg-cobalt/5 text-ink"
                  : "border-transparent bg-white/35 text-muted"
              }`}
            >
              <History className="h-4 w-4" aria-hidden="true" />
              {v}
              {i === 0 && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-cobalt" />
              )}
            </div>
          ))}
        </div>
      </Block>

      <Block
        id="deploy"
        flip
        eyebrow={f.deploy.eyebrow}
        title={f.deploy.title}
        text={f.deploy.text}
        bullets={f.deploy.bullets}
        status={f.deploy.status}
      >
        <div className="rounded-3xl border border-white/80 bg-white/65 p-5 shadow-[0_12px_40px_rgb(21_24_39/0.06)] backdrop-blur-xl">
          {[
            ["yourname.com", f.deploy.verified, "bg-ok-soft text-ok"],
            ["blog.yourname.com", f.deploy.pendingDns, "bg-warn-soft text-warn"],
          ].map(([d, s, c]) => (
            <div
              key={d}
              className="flex items-center justify-between gap-3 border-b border-line/70 py-4 last:border-0"
            >
              <span className="truncate font-medium">{d}</span>
              <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${c}`}>
                {s}
              </span>
            </div>
          ))}
        </div>
      </Block>

      <section className="hero-atmosphere-dark relative isolate overflow-hidden py-24 text-center text-white sm:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
        />
        <Container>
          <h2 className="text-3xl font-semibold tracking-[-0.03em]">
            {f.openSource.title}
          </h2>
          <p className="mx-auto mt-3 max-w-md text-white/65">
            {f.openSource.text}
          </p>
          <div className="mt-7 flex justify-center gap-3">
            <Button
              asChild
              className="rounded-full border border-white/20 bg-lime px-5 text-ink shadow-[0_4px_20px_rgb(255_255_255/0.08)] transition-all duration-200 hover:bg-lime/90"
            >
              <a href="https://github.com/Polityra" target="_blank" rel="noreferrer">
                {f.openSource.cta}
                <ArrowRight className="h-4 w-4" />
              </a>
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}