import Link from "next/link";
import { ArrowRight, Check, GitBranch, History, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  BrowserFrame,
  Container,
  Eyebrow,
  PageIntro,
} from "@/components/marketing/primitives";
import { pageMetadata, publicPages } from "@/lib/seo";

export const metadata = pageMetadata(publicPages.features);

function Block({
  id,
  eyebrow,
  title,
  text,
  bullets,
  status,
  flip,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  text: string;
  bullets: string[];
  status?: string;
  flip?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 border-b border-line py-20 last:border-0 sm:py-28">
      <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div className={flip ? "lg:order-2" : undefined}>
          <Eyebrow>{eyebrow}</Eyebrow>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.03em] sm:text-[2.4rem] sm:leading-[1.1]">{title}</h2>
          <p className="mt-4 text-[17px] leading-8 text-muted">{text}</p>
          <ul className="mt-6 space-y-2.5">
            {bullets.map((b) => (
              <li key={b} className="flex gap-3 text-[15px]">
                <Check className="mt-1 h-4 w-4 shrink-0 text-cobalt" aria-hidden="true" />
                {b}
              </li>
            ))}
          </ul>
          {status && (
            <p className="mt-6 inline-block rounded-full bg-warn-soft px-3 py-1 text-xs font-medium text-warn">{status}</p>
          )}
        </div>
        <div className={flip ? "lg:order-1" : undefined}>{children}</div>
      </Container>
    </section>
  );
}

export default function FeaturesPage() {
  return (
    <>
      <PageIntro
        eyebrow="Features"
        title="A website builder, built in the open."
        description="AI-assisted creation with editable project code. Availability of some workflows depends on the build you run."
      >
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="dark" className="rounded-full px-5">
            <Link href="/signup">Start building</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-full px-5">
            <a href="https://github.com/Polityra/Polityra-CMS" target="_blank" rel="noreferrer">View source</a>
          </Button>
        </div>
      </PageIntro>

      <Block
        id="create"
        eyebrow="AI-powered creation"
        title="From a sentence to a first draft."
        text="Describe the site you want. A configured AI provider generates a structured project you can preview straight away."
        bullets={["Plain-language prompts", "Choose Next.js, React, static or Node.js", "Starts from a platform subdomain"]}
      >
        <div className="rounded-3xl border border-line bg-surface p-5 shadow-panel">
          <div className="rounded-2xl border border-line bg-canvas p-4">
            <p className="text-[15px] leading-7">A portfolio for a freelance photographer with a gallery and a contact form.</p>
            <div className="mt-4 flex items-center justify-between">
              <span className="rounded-full border border-line bg-surface px-3 py-1 text-xs">Build Next.js</span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-cobalt text-white">
                <Sparkles className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          </div>
        </div>
      </Block>

      <Block
        id="build"
        flip
        eyebrow="Live preview and AI editing"
        title="Refine it by asking."
        text="Watch changes land on a real canvas, switch between desktop and mobile, and ask the AI for the next edit."
        bullets={["Desktop, tablet and mobile preview", "AI edits create a new version", "Component and page structure panels"]}
      >
        <BrowserFrame url="your-site.polityra.app">
          <div className="space-y-4 p-8">
            <div className="h-3 w-24 rounded-full bg-cobalt/70" />
            <div className="h-6 w-3/4 rounded-md bg-ink/85" />
            <div className="h-6 w-1/2 rounded-md bg-ink/85" />
            <div className="h-3 w-2/3 rounded-full bg-line-strong" />
            <div className="h-10 w-32 rounded-lg bg-cobalt" />
            <div className="h-28 rounded-xl bg-gradient-to-br from-cobalt-100 to-lime-soft" />
          </div>
        </BrowserFrame>
      </Block>

      <Block
        id="own"
        eyebrow="Ownership"
        title="Take the code and go."
        text="Every project is plain source code. Download it, push it to GitHub or run it on infrastructure you control."
        bullets={["Source code export", "GitHub integration", "Version history with restore", "Configurable AI providers, including local models"]}
      >
        <div className="space-y-3">
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-4">
            <GitBranch className="h-5 w-5" aria-hidden="true" />
            <span className="font-medium">your-org / your-site</span>
            <span className="ml-auto rounded-full bg-ok-soft px-2.5 py-0.5 text-xs font-medium text-ok">Exported</span>
          </div>
          {["Version 3 · current", "Version 2", "Version 1"].map((v, i) => (
            <div key={v} className={`flex items-center gap-3 rounded-2xl border p-4 text-sm ${i === 0 ? "border-cobalt-200 bg-cobalt-50" : "border-line bg-surface text-muted"}`}>
              <History className="h-4 w-4" aria-hidden="true" />
              {v}
            </div>
          ))}
        </div>
      </Block>

      <Block
        id="business"
        flip
        eyebrow="Deployment and domains"
        title="Publish when it is ready."
        text="Publish to a platform subdomain and connect a domain you own, with verification status shown in your workspace."
        bullets={["Platform subdomain for every project", "Custom domain verification", "Deployment status and errors in one place"]}
        status="Production hosting and domains may not be complete in every build."
      >
        <div className="rounded-3xl border border-line bg-surface p-6">
          {[
            ["yourname.com", "Verified", "bg-ok-soft text-ok"],
            ["blog.yourname.com", "Pending DNS", "bg-warn-soft text-warn"],
          ].map(([d, s, c]) => (
            <div key={d} className="flex items-center justify-between border-b border-line py-4 last:border-0">
              <span className="font-medium">{d}</span>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${c}`}>{s}</span>
            </div>
          ))}
        </div>
      </Block>

      <section className="bg-night py-20 text-center text-white">
        <Container>
          <h2 className="text-3xl font-semibold tracking-[-0.03em]">Open source. Apache-2.0.</h2>
          <p className="mx-auto mt-3 max-w-md text-white/65">Follow the project as it develops.</p>
          <div className="mt-7 flex justify-center gap-3">
            <Button asChild className="rounded-full bg-lime px-5 text-ink hover:bg-lime/90">
              <a href="https://github.com/Polityra" target="_blank" rel="noreferrer">
                Polityra on GitHub <ArrowRight className="h-4 w-4" />
              </a>
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
