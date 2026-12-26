import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { Container, Eyebrow, PageIntro } from "@/components/marketing/primitives";
import { getLocale, getTexts } from "@/lib/i18n/server";
import { companies, getCompany } from "@/lib/companies";
import { localeAlternates, pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ id: string }> };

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

  const category: string = company.category[locale];
  const description: string = company.description[locale];
  const facts: string[] = company.facts[locale];
  const role: string = company.role[locale];
  const others = companies.filter((other) => other.id !== company.id);

  return (
    <>
      <div className="relative isolate overflow-hidden">
        <div aria-hidden="true" className="ovelora-hero absolute inset-0 -z-10">
          <span className="ovelora-mountain ovelora-mountain-left" />
          <span className="ovelora-mountain ovelora-mountain-right" />
          <span className="ovelora-valley" />
        </div>

        <PageIntro eyebrow={c.eyebrow} title={company.name} description={description} />
      </div>

      <Container className="py-14 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-3xl">
          {/* Identity */}
          <div className="flex flex-col gap-4 rounded-xl border border-line bg-surface px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-line bg-canvas p-2">
                <Image
                  src={`/companies/${company.logo}`}
                  alt=""
                  width={224}
                  height={112}
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <p className="text-sm font-semibold tracking-tight">{company.name}</p>
                <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-muted">
                  <span className="h-1 w-1 rounded-full bg-ok" aria-hidden="true" />
                  {category}
                </p>
              </div>
            </div>
            <Button
              asChild
              variant="dark"
              size="sm"
              className="h-9 self-start rounded-full px-4 text-sm font-semibold sm:self-auto"
            >
              <a href={company.url} target="_blank" rel="noreferrer">
                {c.visitWebsite} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </Button>
          </div>

          {/* About */}
          <section className="mt-14">
            <Eyebrow>{c.aboutTitle}</Eyebrow>
            <h2 className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">
              {company.name}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-muted">{description}</p>
            <ul className="mt-6 divide-y divide-line rounded-xl border border-line bg-surface">
              {facts.map((fact) => (
                <li key={fact} className="flex items-start gap-3 px-5 py-4 sm:px-6">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-ok" aria-hidden="true" />
                  <span className="text-sm leading-6 text-ink/80">{fact}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* How Polityra Studio uses it */}
          <section className="mt-14">
            <Eyebrow>{c.roleTitle}</Eyebrow>
            <div className="mt-3 rounded-xl border border-line bg-surface px-6 py-6 sm:px-7">
              <p className="text-sm leading-7 text-muted">{role}</p>
            </div>
          </section>

          {/* Other companies */}
          <section className="mt-14">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
                  {c.moreTitle}
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-muted">{c.moreText}</p>
              </div>
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 self-start text-sm font-medium transition-colors hover:text-cobalt sm:self-auto"
              >
                {c.backHome} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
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
                    <span className="block text-xs text-muted">
                      {other.category[locale]}
                    </span>
                  </span>
                  <ArrowRight
                    className="ml-auto h-4 w-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-cobalt"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </section>
        </div>
      </Container>
    </>
  );
}
