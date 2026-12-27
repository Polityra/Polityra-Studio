import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PromptComposer } from "@/components/marketing/prompt-composer";
import { Container } from "@/components/marketing/primitives";
import { getLocale, getTexts } from "@/lib/i18n/server";
import { localizedHref } from "@/lib/i18n/routes";
import { TypingPlaceholder } from "@/components/marketing/typing-placeholder";


export async function FinalCta() {
  const t = await getTexts();
  const locale = await getLocale();

  return (
    <section className="hero-atmosphere-dark relative isolate overflow-hidden py-24 text-center text-white sm:py-32">
      <Container>
        <h2 className="mx-auto max-w-2xl text-[2rem] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-5xl">
          {t.finalCta.title}
        </h2>
        <div className="mx-auto mt-10 max-w-[680px]">
          <PromptComposer id="cta-composer" onDark />
        </div>
        <Link href={localizedHref("/features", locale)} className="mt-4 inline-flex items-center gap-1.5 text-sm text-white/70 hover:text-white">
          {t.finalCta.link} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </Container>
    </section>
  );
}