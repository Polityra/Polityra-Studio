import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Container, SectionHeading } from "@/components/marketing/primitives";
import { getLocale, getTexts } from "@/lib/i18n/server";
import { localizedHref } from "@/lib/i18n/routes";

export async function Intro() {
  const t = await getTexts();
  const locale = await getLocale();

  return (
    <section className="py-24 sm:py-32">
      <Container className="text-center">
        <SectionHeading
          align="center"
          title={<>{t.intro.titleLine1}<br />{t.intro.titleLine2}</>}
          description={t.intro.description}
        />
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild variant="outline" className="rounded-full px-5">
            <Link href={localizedHref("/features", locale)}>{t.intro.explore}</Link>
          </Button>
          <Button asChild variant="dark" className="rounded-full px-5">
            <Link href={localizedHref("/signup", locale)}>{t.intro.getStarted}</Link>
          </Button>
        </div>
      </Container>
    </section>
  );
}