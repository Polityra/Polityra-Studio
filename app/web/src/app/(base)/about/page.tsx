import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container, Eyebrow } from "@/components/marketing/primitives";
import { pageMetadata, publicPages } from "@/lib/seo";

export const metadata = pageMetadata(publicPages.about);

const principles = [
  { n: "01", title: "Make the first step easier", text: "Use an idea or prompt to get a starting point, then shape it into a website that fits your needs." },
  { n: "02", title: "Keep the work inspectable", text: "An AI-assisted workflow should leave room to understand, edit and continue working with the project code." },
  { n: "03", title: "Build in the open", text: "Polityra Studio is open source. Its features and documentation evolve alongside development." },
];

export default function AboutPage() {
  return (
    <>
      <section className="border-b border-line">
        <Container className="pb-20 pt-16 sm:pb-28 sm:pt-24">
          <Eyebrow>About Polityra Studio</Eyebrow>
          <h1 className="mt-4 max-w-4xl text-[2.6rem] font-semibold leading-[1.04] tracking-[-0.04em] sm:text-[4.25rem]">
            Anyone with an idea should be able to own a website.
          </h1>
        </Container>
      </section>

      <Container className="grid gap-12 py-20 sm:py-28 lg:grid-cols-[1fr_1.4fr] lg:gap-24">
        <h2 className="text-2xl font-semibold tracking-tight">Why we are building it</h2>
        <div className="space-y-5 text-[17px] leading-8 text-ink/75">
          <p>
            AI can turn a sentence into a working website. But too often the result lives inside someone else&apos;s
            platform, and the code is out of reach.
          </p>
          <p>
            Polityra Studio takes the opposite view. It is an AI-assisted website builder owned and maintained by the
            Polityra organization, released under Apache-2.0, and designed so the project stays yours: readable code,
            exportable files, and your choice of AI provider.
          </p>
          <p className="text-muted">
            The project is under active development. Some planned workflows, including production hosting, custom
            domains and data integrations, may not be complete in the current build.
          </p>
        </div>
      </Container>

      <section className="border-y border-line bg-surface">
        <Container className="py-20 sm:py-24">
          <h2 className="text-2xl font-semibold tracking-tight">What guides the work</h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3">
            {principles.map((p) => (
              <li key={p.n}>
                <span className="text-sm font-medium text-cobalt">{p.n}</span>
                <h3 className="mt-3 text-xl font-semibold tracking-tight">{p.title}</h3>
                <p className="mt-2 text-[15px] leading-7 text-muted">{p.text}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <Container className="flex flex-col items-start justify-between gap-6 py-20 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Explore the code and community.</h2>
          <p className="mt-2 text-muted">Follow the project and its updates on GitHub.</p>
        </div>
        <div className="flex gap-3">
          <Button asChild variant="dark" className="rounded-full px-5">
            <a href="https://github.com/Polityra" target="_blank" rel="noreferrer">
              Polityra on GitHub <ArrowRight className="h-4 w-4" />
            </a>
          </Button>
          <Button asChild variant="outline" className="rounded-full px-5">
            <Link href="/features">Features</Link>
          </Button>
        </div>
      </Container>
    </>
  );
}
