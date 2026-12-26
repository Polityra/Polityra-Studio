import { ArrowUpRight, BookOpen, GitBranch, ShieldAlert } from "lucide-react";
import type { Metadata } from "next";
import { Container, PageIntro } from "@/components/marketing/primitives";
import { getLocale, getTexts } from "@/lib/i18n/server";
import { localeAlternates } from "@/lib/seo";

const CHANNEL_ICONS = [GitBranch, BookOpen, ShieldAlert] as const;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTexts();
  const locale = await getLocale();
  return {
    title: t.contact.seo.title,
    description: t.contact.seo.description,
    alternates: localeAlternates("contact", locale),
  };
}

export default async function ContactPage() {
  const t = await getTexts();
  const c = t.contact;

  return (
    <>
      <div className="relative isolate overflow-hidden">
        <div aria-hidden="true" className="ovelora-hero absolute inset-0 -z-10">
          <span className="ovelora-mountain ovelora-mountain-left" />
          <span className="ovelora-mountain ovelora-mountain-right" />
          <span className="ovelora-valley" />
        </div>


        <PageIntro eyebrow={c.eyebrow} title={c.title} description={c.description} />
      </div>
      <Container className="py-16 sm:py-24">
        <ul className="divide-y divide-line border-y border-line">
          {c.channels.map((channel, index) => {
            const Icon = CHANNEL_ICONS[index] ?? GitBranch;
            return (
              <li key={channel.title}>
                <a
                  href={channel.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group grid gap-4 py-8 transition-colors sm:grid-cols-[56px_1fr_auto] sm:items-center sm:gap-8"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cobalt-50 text-cobalt">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-lg font-semibold tracking-tight">{channel.title}</span>
                    <span className="mt-1 block max-w-xl text-[15px] leading-6 text-muted">{channel.text}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-cobalt group-hover:underline">
                    {channel.label} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </a>
              </li>
            );
          })}
        </ul>
        <p className="mt-8 text-sm text-muted">{c.note}</p>
      </Container>
    </>
  );
}
