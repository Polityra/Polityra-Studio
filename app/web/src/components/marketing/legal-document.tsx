import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container, Eyebrow } from "./primitives";
import { getTexts } from "@/lib/i18n/server";
import { format } from "@/lib/i18n/texts";

export interface LegalSection {
  title: string;
  paragraphs: string[];
}

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export async function LegalDocument({
  eyebrow,
  title,
  updated,
  intro,
  sections,
  footerLink,
}: {
  eyebrow: string;
  title: string;
  updated: string;
  intro: string;
  sections: LegalSection[];
  footerLink: { href: string; label: string };
}) {
  const t = await getTexts();

  return (
    <>
      <Container className="pb-24 pt-16 sm:pt-24">
        <div className="grid gap-12 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-20">
          <aside className="hidden lg:block">
            <nav aria-label={t.legal.onThisPage} className="sticky top-24">
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">{t.legal.onThisPage}</p>
              <ul className="mt-4 space-y-2.5 border-l border-line">
                {sections.map((s) => (
                  <li key={s.title}>
                    <a
                      href={`#${slug(s.title)}`}
                      className="-ml-px block border-l border-transparent pl-4 text-sm text-muted transition-colors hover:border-cobalt hover:text-ink"
                    >
                      {s.title}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>

          <article className="max-w-[44rem]">
            <Eyebrow>{eyebrow}</Eyebrow>
            <h1 className="mt-3 text-4xl font-semibold tracking-[-0.03em] sm:text-5xl">{title}</h1>
            <p className="mt-3 text-sm text-muted">{format(t.legal.lastUpdated, { updated })}</p>
            <p className="mt-8 rounded-2xl bg-lime-soft px-5 py-4 text-[15px] leading-7 text-ink">{intro}</p>

            <div className="mt-12 space-y-12">
              {sections.map((section, i) => (
                <section key={section.title} id={slug(section.title)} className="scroll-mt-24">
                  <h2 className="text-xl font-semibold tracking-tight">
                    <span className="mr-3 text-muted">{String(i + 1).padStart(2, "0")}</span>
                    {section.title}
                  </h2>
                  <div className="mt-4 space-y-4 text-[16px] leading-8 text-ink/75">
                    {section.paragraphs.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                  </div>
                </section>
              ))}
            </div>

            <Link
              href={footerLink.href}
              className="mt-14 inline-flex items-center gap-2 text-sm font-medium text-cobalt hover:underline"
            >
              {footerLink.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </article>
        </div>
      </Container>
    </>
  );
}
