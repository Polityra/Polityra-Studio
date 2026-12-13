/* eslint-disable react/jsx-no-comment-textnodes */
import Link from "next/link";
import {
  ArrowRight,
  Check,
  FileCode2,
  Folder,
  GitBranch,
  Globe2,
  History,
  Monitor,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { PromptComposer } from "@/components/marketing/prompt-composer";
import {
  Container,
  SectionHeading,
} from "@/components/marketing/primitives";
import { pageMetadata, publicPages, siteUrl } from "@/lib/seo";
import { TypingPlaceholder } from "@/components/marketing/typing-placeholder";

export const metadata = pageMetadata(publicPages.home);

const structuredData = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Polityra Studio",
  alternateName: "Polityra",
  keywords:
    "Polityra, Polityra Studio, Lovable alternative, open source website builder, AI website builder, AI app builder",
  url: siteUrl.toString(),
  description: publicPages.home.description,
  publisher: { "@type": "Organization", name: "Polityra", url: "https://github.com/Polityra" },
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <Hero />
      <Intro />
      <Technologies />
      <Capabilities />
      <Workflow />
      <Ownership />
      <FinalCta />
    </>
  );
}

function Hero() {
  return (
    <section className="relative -mt-16 isolate overflow-hidden">
      <div
        aria-hidden="true"
        className="hero-atmosphere absolute -inset-x-[5%] inset-y-0 -z-10"
      />

      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-1/5 bg-gradient-to-b from-transparent to-canvas"
      />

      <Container className="flex min-h-[760px] flex-col items-center pb-56 pt-44 text-center sm:min-h-[920px] sm:pt-52">
        <h1 className="animate-fade-up max-w-3xl text-[2.75rem] font-semibold leading-[1.02] tracking-[-0.04em] text-ink sm:text-[4.5rem]">
          Build something extraordinary.
        </h1>
        <p className="animate-fade-up mt-5 max-w-xl text-base leading-7 text-ink/70 sm:text-lg [animation-delay:80ms]">
          Turn your ideas into complete websites and applications. Create, edit and export real code with AI.
        </p>
        <div className="hero-prompt animate-fade-up mt-10 w-full max-w-[720px] [animation-delay:160ms]">
          <PromptComposer id="hero-composer" />
          <TypingPlaceholder targetId="hero-composer" />
        </div>
      </Container>
    </section>
  );
}

function Intro() {
  return (
    <section className="py-24 sm:py-32">
      <Container className="text-center">
        <SectionHeading
          align="center"
          title={<>One platform.<br />Endless possibilities.</>}
          description="Everything you need to bring digital products to life."
        />
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild variant="outline" className="rounded-full px-5">
            <Link href="/features">Explore features</Link>
          </Button>
          <Button asChild variant="dark" className="rounded-full px-5">
            <Link href="/signup">Get started</Link>
          </Button>
        </div>
      </Container>
    </section>
  );
}

const technologies = [
  "Next.js",
  "React",
  "Node.js",
  "TypeScript",
  "GitHub",
  "Stripe",
  "Anthropic Claude",
  "Ollama",
  "OpenAI-compatible APIs",
  "MySQL",
];

function Technologies() {
  return (
    <section className="pb-24 sm:pb-32" aria-labelledby="stack-heading">
      <Container>
        <p id="stack-heading" className="text-center text-sm text-muted">
          Built on, and working with, tools you already know
        </p>
        <ul className="mx-auto mt-8 flex max-w-4xl flex-wrap justify-center gap-x-10 gap-y-4">
          {technologies.map((name) => (
            <li key={name} className="text-[17px] font-semibold tracking-tight text-ink/45">
              {name}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}

function Tile({
  className,
  title,
  text,
  children,
  tone = "light",
}: {
  className?: string;
  title: string;
  text: string;
  children?: React.ReactNode;
  tone?: "light" | "cobalt" | "ink";
}) {
  const tones = {
    light: "bg-surface border border-line",
    cobalt: "bg-cobalt-50 border border-cobalt-100",
    ink: "bg-night text-white",
  } as const;
  return (
    <div className={`flex flex-col overflow-hidden rounded-3xl p-7 sm:p-8 ${tones[tone]} ${className ?? ""}`}>
      <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
      <p className={`mt-2 max-w-md text-[15px] leading-6 ${tone === "ink" ? "text-white/65" : "text-muted"}`}>{text}</p>
      {children && <div className="mt-7 flex-1">{children}</div>}
    </div>
  );
}

function Capabilities() {
  return (
    <section id="capabilities" className="pb-24 sm:pb-32">
      <Container>
        <SectionHeading title="Everything you need to build and grow." />

        <div className="mt-12 grid gap-4 lg:grid-cols-6">
          <Tile
            className="lg:col-span-4"
            title="AI-powered creation"
            text="Describe a website in plain language. Get a structured first draft with pages, sections and content you can refine."
          >
            <div className="rounded-2xl border border-line bg-canvas p-4">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cobalt text-white">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <p className="text-sm leading-6 text-ink">
                  A calm, modern site about the history of Finland, with a timeline, a gallery and a contact page.
                </p>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                {["Home", "Timeline", "Gallery"].map((page, i) => (
                  <div key={page} className="rounded-lg border border-line bg-surface p-3">
                    <div className="h-1.5 w-8 rounded-full bg-cobalt/70" />
                    <div className="mt-2 h-1.5 w-full rounded-full bg-line" />
                    <div className="mt-1.5 h-1.5 w-2/3 rounded-full bg-line" />
                    <p className="mt-3 font-medium text-ink">{page}</p>
                    {i === 0 && <p className="text-muted">Generated</p>}
                  </div>
                ))}
              </div>
            </div>
          </Tile>

          <Tile
            className="lg:col-span-2"
            tone="cobalt"
            title="Live preview"
            text="See every change on a real canvas, on desktop and mobile."
          >
            <div className="flex items-end justify-center gap-3">
              <div className="flex h-24 w-32 items-center justify-center rounded-lg border border-cobalt-200 bg-surface">
                <Monitor className="h-6 w-6 text-cobalt" aria-hidden="true" />
              </div>
              <div className="flex h-20 w-12 items-center justify-center rounded-lg border border-cobalt-200 bg-surface">
                <Smartphone className="h-5 w-5 text-cobalt" aria-hidden="true" />
              </div>
            </div>
          </Tile>

          <Tile
            className="lg:col-span-2"
            title="AI-assisted editing"
            text="Ask for a change. Each result becomes a new version of your site."
          >
            <div className="space-y-2 text-[13px]">
              <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-ink px-3.5 py-2 text-white">
                Make the hero calmer and add a timeline.
              </p>
              <p className="w-fit max-w-[85%] rounded-2xl rounded-bl-md bg-canvas px-3.5 py-2 text-ink ring-1 ring-line">
                Done. Saved as a new version.
              </p>
            </div>
          </Tile>

          <Tile
            className="lg:col-span-2"
            title="Version history"
            text="Every generation is kept. Restore an earlier version at any point."
          >
            <ul className="space-y-1.5 text-[13px]">
              {["Version 3", "Version 2", "Version 1"].map((v, i) => (
                <li
                  key={v}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 ${i === 0 ? "bg-lime-soft text-ink" : "text-muted"}`}
                >
                  <History className="h-3.5 w-3.5" aria-hidden="true" />
                  {v}
                  {i === 0 && <span className="ml-auto text-xs font-medium">Current</span>}
                </li>
              ))}
            </ul>
          </Tile>

          <Tile
            className="lg:col-span-2"
            title="Source code export"
            text="Download the complete project and keep building anywhere."
          >
            <div className="rounded-xl bg-night p-3.5 font-mono text-[12px] leading-6 text-white/70">
              <p className="flex items-center gap-2"><Folder className="h-3.5 w-3.5 text-lime" aria-hidden="true" />app/</p>
              <p className="flex items-center gap-2 pl-4"><FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />page.tsx</p>
              <p className="flex items-center gap-2 pl-4"><FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />layout.tsx</p>
              <p className="flex items-center gap-2"><FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />package.json</p>
            </div>
          </Tile>

          <Tile
            className="lg:col-span-2"
            title="GitHub integration"
            text="Connect your account and export a project to a repository."
          >
            <div className="flex items-center gap-3 rounded-xl border border-line bg-canvas p-3.5 text-sm">
              <GitBranch className="h-4 w-4 text-ink" aria-hidden="true" />
              <span className="font-medium">your-org / your-site</span>
              <Check className="ml-auto h-4 w-4 text-ok" aria-hidden="true" />
            </div>
          </Tile>

          <Tile
            className="lg:col-span-2"
            title="Deployment and domains"
            text="Publish to a platform subdomain and connect a domain you own."
          >
            <div className="flex items-center gap-3 rounded-xl border border-line bg-canvas p-3.5 text-sm">
              <Globe2 className="h-4 w-4 text-ink" aria-hidden="true" />
              <span className="truncate font-medium">yourname.com</span>
              <span className="ml-auto rounded-full bg-ok-soft px-2 py-0.5 text-xs font-medium text-ok">Verified</span>
            </div>
          </Tile>

          <Tile
            className="lg:col-span-2"
            tone="ink"
            title="Configurable AI providers"
            text="Use a hosted model such as Claude, or run locally with Ollama."
          >
            <div className="flex flex-wrap gap-2 text-xs">
              {["Anthropic Claude", "Ollama", "OpenAI-compatible"].map((p) => (
                <span key={p} className="rounded-full border border-white/15 px-3 py-1 text-white/80">{p}</span>
              ))}
            </div>
          </Tile>
        </div>
      </Container>
    </section>
  );
}

const steps = [
  { n: "01", title: "Describe your idea", text: "Write what you want in plain language." },
  { n: "02", title: "Build and refine with AI", text: "Preview the draft and ask for changes until it fits." },
  { n: "03", title: "Export and own your project", text: "Take the source code and host it wherever you like." },
];

function Workflow() {
  return (
    <section className="border-y border-line bg-surface py-24 sm:py-32">
      <Container>
        <SectionHeading title="From idea to reality." />
        <ol className="mt-14 grid gap-10 md:grid-cols-3 md:gap-0">
          {steps.map((step, i) => (
            <li key={step.n} className="relative md:pr-10">
              <div className="flex items-center gap-4">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-lime text-sm font-semibold text-ink">
                  {step.n}
                </span>
                {i < steps.length - 1 && <span aria-hidden="true" className="hidden h-px flex-1 bg-line-strong md:block" />}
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

function Ownership() {
  const points = [
    "Exportable source code",
    "GitHub integration",
    "Independent hosting possibilities",
    "Configurable AI providers",
    "Local AI support where available",
  ];
  return (
    <section className="bg-night py-24 text-white sm:py-32">
      <Container className="grid items-center gap-14 lg:grid-cols-2">
        <div>
          <SectionHeading
            tone="dark"
            eyebrow="Ownership"
            title="Your code. Your project. Your freedom."
            description="Polityra Studio is open source under Apache-2.0. What you build is plain code you can read, change and run anywhere."
          />
          <ul className="mt-8 space-y-3">
            {points.map((p) => (
              <li key={p} className="flex items-center gap-3 text-[15px] text-white/85">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-lime text-ink">
                  <Check className="h-3 w-3" aria-hidden="true" />
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5 font-mono text-[13px] leading-7 text-white/70">
          <p className="text-white/40">$ git clone your-site</p>
          <p className="text-white/40">$ npm install &amp;&amp; npm run dev</p>
          <p className="mt-3"><span className="text-lime">ready</span> started on http://localhost:3000</p>
          <p className="mt-3 text-white/40">// the code is yours.</p>
        </div>
      </Container>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="hero-atmosphere-dark relative isolate overflow-hidden py-24 text-center text-white sm:py-32">
      <Container>
        <h2 className="mx-auto max-w-2xl text-[2rem] font-semibold leading-[1.1] tracking-[-0.03em] sm:text-5xl">
          Ready to bring your idea to life?
        </h2>
        <div className="mx-auto mt-10 max-w-[680px]">
          <PromptComposer id="cta-composer" onDark />
        </div>
        <Link href="/features" className="mt-4 inline-flex items-center gap-1.5 text-sm text-white/70 hover:text-white">
          See what the studio can do <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </Container>
    </section>
  );
}
