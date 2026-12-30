import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, BookOpen, Check } from "lucide-react";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { Container, Eyebrow, PageIntro } from "@/components/marketing/primitives";
import { getLocale, getTexts } from "@/lib/i18n/server";
import { companies, getCompany } from "@/lib/companies";
import { localeAlternates, pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ id: string }> };

// Section labels for this page. Move these into the i18n dictionaries if you prefer.
const labels = {
  en: {
    atGlance: "At a glance",
    since: "Since",
    creator: "Created by",
    steward: "Maintained by",
    license: "Licence",
    category: "Category",
    docs: "Documentation",
    onPage: "On this page",
    overview: "Overview",
    features: "Core capabilities",
    timeline: "Milestones",
    highlights: "Highlights",
  },
  fi: {
    atGlance: "Pähkinänkuoressa",
    since: "Vuodesta",
    creator: "Luonut",
    steward: "Ylläpitäjä",
    license: "Lisenssi",
    category: "Luokka",
    docs: "Dokumentaatio",
    onPage: "Tällä sivulla",
    overview: "Yleiskuva",
    features: "Keskeiset ominaisuudet",
    timeline: "Virstanpylväät",
    highlights: "Nostot",
  },
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const company = getCompany(id);
  if (!company) return {};

  const locale = await getLocale();
  return {
    ...pageMetadata({
      path: `/companies/${company.id}`,
      title: `${company.name} | Polityra Studio`,
      description: company.description[locale],
    }),
    alternates: localeAlternates("companies", locale, `/${company.id}`),
  };
}

export default async function CompanyPage({ params }: Props) {
  const { id } = await params;
  const company = getCompany(id);
  if (!company) notFound();

  const [t, locale] = await Promise.all([getTexts(), getLocale()]);
  const c = t.companies;
  const l = labels[locale];
  const others = companies.filter((other) => other.id !== company.id);

  const details = [
    [l.category, company.category[locale]],
    [l.since, String(company.since)],
    [l.creator, company.creator[locale]],
    [l.steward, company.steward[locale]],
    [l.license, company.license[locale]],
  ];

  const sections = [
    ["overview", l.overview],
    ["features", l.features],
    ["role", c.roleTitle],
    ["timeline", l.timeline],
  ];

  return (
    <>
      <div className="relative isolate overflow-hidden">
        <div aria-hidden="true" className="ovelora-hero absolute inset-0 -z-10">
          <span className="ovelora-mountain ovelora-mountain-left" />
          <span className="ovelora-mountain ovelora-mountain-right" />
          <span className="ovelora-valley" />
        </div>

        <PageIntro
          eyebrow={c.eyebrow}
          title={company.name}
          description={company.description[locale]}
        />
      </div>

      <Container className="py-14 sm:py-20 lg:py-24">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-16">
          {/* Sidebar */}
          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-xl border border-line bg-surface p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-line bg-canvas p-2">
                  <Image
                    src={`/companies/${company.logo}`}
                    alt=""
                    width={224}
                    height={112}
                    className="h-full w-full object-contain"
                  />
                </span>
                <div>
                  <p className="text-sm font-semibold tracking-tight">{company.name}</p>
                  <p className="mt-0.5 text-xs text-muted">{l.atGlance}</p>
                </div>
              </div>

              <dl className="mt-5 divide-y divide-line border-t border-line">
                {details.map(([label, value]) => (
                  <div key={label} className="py-3">
                    <dt className="text-xs text-muted">{label}</dt>
                    <dd className="mt-1 text-sm font-medium leading-5">{value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-2 grid gap-2">
                <Button asChild variant="dark" size="sm" className="h-9 rounded-full text-sm font-semibold">
                  <a href={company.url} target="_blank" rel="noreferrer">
                    {c.visitWebsite} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </Button>
                <a
                  href={company.docsUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-line text-sm font-medium transition-colors hover:border-line-strong hover:text-cobalt"
                >
                  <BookOpen className="h-3.5 w-3.5" aria-hidden="true" /> {l.docs}
                </a>
              </div>
            </div>

            <nav aria-label={l.onPage} className="hidden px-5 py-2 lg:block">
              <p className="text-xs text-muted">{l.onPage}</p>
              <ul className="mt-2 space-y-1.5">
                {sections.map(([anchor, label]) => (
                  <li key={anchor}>
                    <a href={`#${anchor}`} className="text-sm transition-colors hover:text-cobalt">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          {/* Main content */}
          <div className="space-y-16">
            <section id="overview" className="scroll-mt-24">
              <Eyebrow>{c.aboutTitle}</Eyebrow>
              <h2 className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">{l.overview}</h2>
              <p className="mt-4 text-base leading-8 text-muted">{company.overview[locale]}</p>

              <h3 className="mt-8 text-sm font-semibold tracking-tight">{l.highlights}</h3>
              <ul className="mt-3 space-y-3">
                {company.facts[locale].map((fact) => (
                  <li key={fact} className="flex items-start gap-3">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-ok" aria-hidden="true" />
                    <span className="text-sm leading-6 text-ink/80">{fact}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section id="features" className="scroll-mt-24">
              <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{l.features}</h2>
              <div className="mt-5 grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2">
                {company.features.map((feature, index) => (
                  <div key={feature.title.en} className="bg-surface p-5 sm:p-6">
                    <span className="font-mono text-xs text-cobalt">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 className="mt-3 text-sm font-semibold tracking-tight">
                      {feature.title[locale]}
                    </h3>
                    <p className="mt-1.5 text-sm leading-6 text-muted">{feature.text[locale]}</p>
                  </div>
                ))}
              </div>
            </section>

            <section id="role" className="scroll-mt-24 rounded-xl border border-line-strong bg-surface p-6 sm:p-8">
              <Eyebrow>{c.roleTitle}</Eyebrow>
              <p className="mt-3 text-lg leading-8">{company.role[locale]}</p>
            </section>

            <section id="timeline" className="scroll-mt-24">
              <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{l.timeline}</h2>
              <ol className="mt-6 border-l border-line">
                {company.timeline.map((item) => (
                  <li key={`${item.year}-${item.text.en}`} className="relative pb-7 pl-6 last:pb-0">
                    <span
                      className="absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-canvas bg-cobalt"
                      aria-hidden="true"
                    />
                    <p className="font-mono text-xs text-muted">{item.year}</p>
                    <p className="mt-1 text-sm leading-6">{item.text[locale]}</p>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        </div>

        {/* Other companies */}
        <section className="mx-auto mt-20 max-w-6xl border-t border-line pt-14">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">{c.moreTitle}</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-muted">{c.moreText}</p>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 self-start text-sm font-medium transition-colors hover:text-cobalt sm:self-auto"
            >
              {c.backHome} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((other) => (
              <Link
                key={other.id}
                href={`/companies/${other.id}`}
                className="group flex items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3 transition-colors hover:border-line-strong"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line bg-canvas p-1.5">
                  <Image
                    src={`/companies/${other.logo}`}
                    alt=""
                    width={144}
                    height={72}
                    className="h-full w-full object-contain"
                  />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold tracking-tight">
                    {other.name}
                  </span>
                  <span className="block text-xs text-muted">{other.category[locale]}</span>
                </span>
                <ArrowRight
                  className="ml-auto h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-cobalt"
                  aria-hidden="true"
                />
              </Link>
            ))}
          </div>
        </section>
      </Container>
    </>
  );
}