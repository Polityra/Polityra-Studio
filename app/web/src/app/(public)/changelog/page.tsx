import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { Container, PageIntro } from "@/components/marketing/primitives";
import { getLocale, getTexts } from "@/lib/i18n/server";
import { localeAlternates } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTexts();
  const locale = await getLocale();
  return {
    title: t.changelog.seo.title,
    description: t.changelog.seo.description,
    alternates: localeAlternates("changelog", locale),
  };
}

/** Change-type chips, colored consistently across locales. */
function toneClass(type: string): string {
  if (type === "New" || type === "Uusi") return "bg-ok-soft text-ok";
  if (type === "Improved" || type === "Parannettu") return "bg-cobalt-50 text-cobalt-700";
  return "bg-warn-soft text-warn";
}

export default async function ChangelogPage() {
  const t = await getTexts();
  const p = t.changelog;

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
        <div className="mx-auto max-w-3xl space-y-12">
          {p.releases.map((release, index) => (
            <article key={release.version} className="border-l-2 border-line pl-6 sm:pl-8">
              <div className="flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-ink px-3 py-1 font-mono text-xs font-medium text-white">
                  v{release.version}
                </span>
                <time className="text-sm text-muted">{release.date}</time>
                {index === 0 && (
                  <span className="rounded-full bg-lime px-2.5 py-0.5 text-xs font-medium text-ink">
                    {p.latest}
                  </span>
                )}
              </div>
              <h2 className="mt-4 text-2xl font-semibold tracking-tight">{release.title}</h2>
              <p className="mt-2 text-[15px] leading-7 text-muted">{release.summary}</p>
              <ul className="mt-5 space-y-2.5">
                {release.changes.map((change) => (
                  <li key={change.text} className="flex items-start gap-3 text-[15px] leading-6">
                    <span
                      className={
                        "mt-0.5 shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium " +
                        toneClass(change.type)
                      }
                    >
                      {change.type}
                    </span>
                    {change.text}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <div className="mx-auto mt-16 max-w-3xl rounded-3xl bg-night p-8 text-white sm:p-10">
          <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{p.repoTitle}</h2>
          <p className="mt-3 max-w-xl text-[15px] leading-7 text-white/70">{p.repoText}</p>
          <a
            href="https://github.com/Polityra/polityra-studio"
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-lime px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-lime/90"
          >
            {p.repoCta} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </Container>
    </>
  );
}
