import { Container, SectionHeading } from "@/components/marketing/primitives";
import { getTexts } from "@/lib/i18n/server";

export async function Workflow() {
  const t = await getTexts();
  const steps = t.workflow.steps;

  return (
    <section className="border-y border-line bg-surface py-24 sm:py-32">
      <Container>
        <SectionHeading title={t.workflow.title} />
        <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-0">
          {steps.map((step, i) => (
            <li key={step.title} className="relative md:pr-10">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/30 bg-gradient-to-br from-grape to-bubblegum text-[11px] font-semibold tracking-wide text-white shadow-sm shadow-grape/20">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {i < steps.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="hidden h-px flex-1 bg-gradient-to-r from-grape/25 to-line md:block"
                  />
                )}
              </div>
              <h3 className="mt-6 text-xl font-semibold tracking-tight">{step.title}</h3>
              <p className="mt-2 max-w-xs text-[15px] leading-6 text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );

}