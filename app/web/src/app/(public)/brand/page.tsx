import Link from "next/link";
import type { Metadata } from "next";
import Image from "next/image";
import { Check, Download, X } from "lucide-react";
import { Container, PageIntro } from "@/components/marketing/primitives";
import { getLocale, getTexts } from "@/lib/i18n/server";
import { localizedHref } from "@/lib/i18n/routes";
import { localeAlternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTexts();
  const locale = await getLocale();
  return {
    title: t.brand.seo.title,
    description: t.brand.seo.description,
    alternates: localeAlternates("brand", locale),
  };
}

export default async function BrandPage() {
  const t = await getTexts();
  const locale = await getLocale();
  const p = t.brand;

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
        <section>
          <h2 className="text-xl font-semibold tracking-tight">{p.logoTitle}</h2>
          <p className="mt-2 max-w-2xl text-[15px] leading-6 text-muted">{p.logoText}</p>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            {p.assets.map((asset) => (
              <div
                key={asset.src}
                className="rounded-3xl border border-line bg-surface p-6 shadow-panel"
              >
                <div className="relative h-28 w-full rounded-2xl bg-canvas p-4">
                  <Image
                    src={asset.src}
                    alt={asset.name}
                    fill
                    sizes="(max-width: 640px) 90vw, 40vw"
                    className="object-contain"
                  />
                </div>
                <div className="mt-4 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-[15px] font-semibold">{asset.name}</h3>
                    <p className="mt-1 text-sm leading-6 text-muted">{asset.note}</p>
                  </div>
                  <a
                    href={asset.src}
                    download
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-line-strong bg-surface px-3.5 py-1.5 text-[13px] font-medium text-ink transition-colors hover:bg-canvas"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    {p.download}
                  </a>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-xl font-semibold tracking-tight">{p.colorsTitle}</h2>
          <p className="mt-2 max-w-2xl text-[15px] leading-6 text-muted">{p.colorsText}</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {p.colors.map((color) => (
              <div
                key={color.name}
                className="overflow-hidden rounded-3xl border border-line bg-surface shadow-panel"
              >
                <div className="h-20 w-full" style={{ backgroundColor: color.hex }} aria-hidden="true" />
                <div className="p-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-[15px] font-semibold">{color.name}</h3>
                    <span className="font-mono text-[13px] text-muted">{color.hex}</span>
                  </div>
                  <p className="mt-1 text-[13px] leading-5 text-muted">{color.usage}</p>
                </div>
              </div>
            ))}
            <div className="flex flex-col overflow-hidden rounded-3xl border border-line bg-surface shadow-panel">
              <Image
                src={p.paletteCard.src}
                alt={p.paletteCard.title}
                width={640}
                height={200}
                sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 30vw"
                className="h-20 w-full object-cover"
              />
              <div className="flex flex-1 flex-col p-4">
                <h3 className="text-[15px] font-semibold">{p.paletteCard.title}</h3>
                <p className="mt-1 text-[13px] leading-5 text-muted">{p.paletteCard.text}</p>
                <a
                  href={p.paletteCard.src}
                  download
                  className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full border border-line-strong bg-surface px-3.5 py-1.5 text-[13px] font-medium text-ink transition-colors hover:bg-canvas"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  {p.download}
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-xl font-semibold tracking-tight">{p.typeTitle}</h2>
          <p className="mt-2 max-w-2xl text-[15px] leading-6 text-muted">{p.typeText}</p>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {p.fonts.map((font, index) => (
              <div
                key={font.name}
                className="rounded-3xl border border-line bg-surface p-6 shadow-panel sm:p-8"
              >
                <div className="flex items-baseline justify-between gap-4">
                  <h3 className="text-[15px] font-semibold">{font.name}</h3>
                  <span className="rounded-full bg-cobalt-50 px-3 py-1 text-xs font-medium text-cobalt-700">
                    {font.role}
                  </span>
                </div>
                <p
                  className={
                    (index === 0 ? "font-sans text-2xl" : "font-mono text-xl") +
                    " mt-5 tracking-tight"
                  }
                >
                  {font.sample}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-xl font-semibold tracking-tight">{p.usageTitle}</h2>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-line bg-surface p-6 shadow-panel sm:p-8">
              <ul className="space-y-3">
                {p.dos.map((item) => (
                  <li key={item} className="flex gap-3 text-[15px] leading-6">
                    <Check className="mt-0.5 h-[18px] w-[18px] shrink-0 text-ok" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl border border-line bg-surface p-6 shadow-panel sm:p-8">
              <ul className="space-y-3">
                {p.donts.map((item) => (
                  <li key={item} className="flex gap-3 text-[15px] leading-6">
                    <X className="mt-0.5 h-[18px] w-[18px] shrink-0 text-danger" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <p className="mt-14 max-w-3xl border-t border-line pt-6 text-sm leading-6 text-muted">
          {p.trademark}{" "}
          <Link href={localizedHref("/contact", locale)} className="font-medium text-cobalt hover:underline">
            {t.security.ctaContact}
          </Link>
          .
        </p>
      </Container>
    </>
  );
}
