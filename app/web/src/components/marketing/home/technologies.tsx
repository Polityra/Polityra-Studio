import { Container } from "@/components/marketing/primitives";
import { getTexts } from "@/lib/i18n/server";
import { TechnologiesGrid } from "./technologies-grid";

export async function Technologies() {
  const t = await getTexts();

  return (
    <section className="pb-24 sm:pb-32" aria-labelledby="stack-heading">
      <Container>
        <p id="stack-heading" className="text-center text-sm text-muted">
          {t.technologies.heading}
        </p>
        <TechnologiesGrid />
      </Container>
    </section>
  );
}