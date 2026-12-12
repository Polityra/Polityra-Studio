import Link from "next/link";
import { Accordion } from "@/components/marketing/accordion";
import { Container, PageIntro } from "@/components/marketing/primitives";
import { pageMetadata, publicPages } from "@/lib/seo";

export const metadata = pageMetadata(publicPages.faq);

const faqs = [
  {
    category: "The project",
    questions: [
      { q: "What is Polityra Studio?", a: "Polityra Studio is an open-source, AI-assisted website builder maintained by the Polityra organization. The project is under active development." },
      { q: "Is it open source?", a: "Yes. The project is licensed under Apache-2.0. Read the license text for its permissions and conditions." },
      { q: "Where can I find the source code?", a: "Visit the Polityra organization on GitHub to explore its projects. Setup instructions and current requirements are maintained with the repository." },
    ],
  },
  {
    category: "Using the studio",
    questions: [
      { q: "How does AI generation work?", a: "The workflow uses a server-configured AI provider to help generate or update project files from a prompt. Which provider is available depends on the deployment configuration." },
      { q: "Do I need coding experience?", a: "You can begin with a natural-language description. Technical knowledge can help when configuring integrations or working directly with generated project code." },
      { q: "Can I host the result or connect a custom domain?", a: "Production hosting and custom-domain workflows may not be fully implemented yet. Check the current build and project documentation before relying on them." },
    ],
  },
  {
    category: "Development and data",
    questions: [
      { q: "Is the product finished?", a: "No. Polityra Studio is under active development, and capabilities can change. Some roadmap features are not available in every build." },
      { q: "Where is my project data stored?", a: "Storage depends on the deployment you use. Self-hosted instances are controlled by their operator; for AI features, prompts are sent to the provider configured by that deployment." },
      { q: "Does this project have paid plans?", a: "This site does not offer or describe subscription tiers. A separately operated hosted service, if available, may have its own terms and costs." },
    ],
  },
];

export default function FAQPage() {
  return (
    <>
      <PageIntro
        eyebrow="FAQ"
        title="Clear answers for an evolving project."
        description="What to know about Polityra Studio and its current capabilities."
      />
      <Container className="py-16 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-20">
          <nav aria-label="Question groups" className="hidden lg:block">
            <ul className="sticky top-24 space-y-3 text-sm">
              {faqs.map((g) => (
                <li key={g.category}>
                  <a href={`#${g.category.replace(/\s+/g, "-").toLowerCase()}`} className="text-muted hover:text-ink">
                    {g.category}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="max-w-3xl space-y-16">
            {faqs.map((group) => (
              <section key={group.category} id={group.category.replace(/\s+/g, "-").toLowerCase()} className="scroll-mt-24">
                <h2 className="mb-2 text-2xl font-semibold tracking-tight">{group.category}</h2>
                <Accordion items={group.questions.map(({ q, a }) => ({ q, a }))} />
              </section>
            ))}
            <p className="text-[15px] text-muted">
              Something else?{" "}
              <Link href="/contact" className="font-medium text-cobalt hover:underline">
                Find the right channel
              </Link>
              .
            </p>
          </div>
        </div>
      </Container>
    </>
  );
}
