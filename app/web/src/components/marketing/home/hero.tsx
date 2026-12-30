import { PromptComposer } from "@/components/marketing/prompt-composer";
import { Container } from "@/components/marketing/primitives";
import { TypingPlaceholder } from "@/components/marketing/typing-placeholder";
import { getTexts } from "@/lib/i18n/server";
import { HeroBackground } from "@/components/marketing/hero-background";
import { HeroSection } from "@/components/marketing/hero-section";


export async function Hero() {
  const t = await getTexts();

  return (
    <HeroSection>
      <HeroBackground />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-1/3 bg-gradient-to-b from-white via-white/70 to-transparent"
      />
      <Container className="flex h-full flex-col items-center justify-center pb-28 pt-20 text-center sm:pb-36">
        <h1 className="animate-fade-up max-w-3xl text-4xl font-semibold leading-[1.08] tracking-[-0.03em] text-ink sm:text-6xl">
          {t.hero.title}
        </h1>
        <p className="animate-fade-up mt-4 max-w-xl text-base text-ink/70 sm:text-lg [animation-delay:80ms]">
          {t.hero.subtitle}
        </p>
        <div className="hero-prompt animate-fade-up mt-8 w-full max-w-[720px] [animation-delay:160ms]">
          <PromptComposer id="hero-composer" placeholder={t.hero.placeholder} />
          <TypingPlaceholder targetId="hero-composer" />
        </div>
      </Container>
    </HeroSection>
  );
}