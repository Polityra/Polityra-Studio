import {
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
import { Container, SectionHeading } from "@/components/marketing/primitives";
import { Tile } from "@/components/marketing/home/tile";
import { Reveal } from "@/components/marketing/home/reveal";
import { getTexts } from "@/lib/i18n/server";

export async function Capabilities() {
  const t = await getTexts();
  const c = t.capabilities;

  return (
    <section id="capabilities" className="overflow-x-clip pb-24 sm:pb-32">
      <Container>
        <SectionHeading title={c.title} />

        <div className="mt-12 grid gap-4 lg:grid-cols-6">
          <Reveal from="left" className="lg:col-span-4">
            <Tile className="h-full" title={c.aiCreation.title} text={c.aiCreation.text}>
              <div className="rounded-2xl border border-white/70 bg-white/65 p-4 shadow-[inset_0_1px_0_rgb(255_255_255/0.9),0_8px_24px_rgb(21_24_39/0.04)] backdrop-blur-xl">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-grape text-white shadow-sm shadow-grape/20">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <p className="text-sm leading-6 text-ink">{c.aiCreation.examplePrompt}</p>
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                  {c.aiCreation.pages.map((page, i) => (
                    <div key={page} className="rounded-lg border border-line/70 bg-white/80 p-3 shadow-sm">
                      <div className="h-1.5 w-8 rounded-full bg-grape/70" />
                      <div className="mt-2 h-1.5 w-full rounded-full bg-line" />
                      <div className="mt-1.5 h-1.5 w-2/3 rounded-full bg-line" />
                      <p className="mt-3 font-medium text-ink">{page}</p>
                      {i === 0 && <p className="text-muted">{c.aiCreation.generated}</p>}
                    </div>
                  ))}
                </div>
              </div>
            </Tile>
          </Reveal>

          <Reveal from="right" className="lg:col-span-2">
            <Tile className="h-full" tone="grape" title={c.livePreview.title} text={c.livePreview.text}>
              <div className="flex items-end justify-center gap-3">
                <div className="flex h-24 w-32 items-center justify-center rounded-lg border border-white/50 bg-white/35 shadow-sm backdrop-blur-md">
                  <Monitor className="h-6 w-6 text-grape" aria-hidden="true" />
                </div>
                <div className="flex h-20 w-12 items-center justify-center rounded-lg border border-white/50 bg-white/35 shadow-sm backdrop-blur-md">
                  <Smartphone className="h-5 w-5 text-grape" aria-hidden="true" />
                </div>
              </div>
            </Tile>
          </Reveal>

          <Reveal from="left" className="lg:col-span-2">
            <Tile className="h-full" title={c.editing.title} text={c.editing.text}>
              <div className="space-y-2 text-[13px]">
                <p className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-ink px-3.5 py-2 text-white">
                  {c.editing.user}
                </p>
                <p className="w-fit max-w-[85%] rounded-2xl rounded-bl-md bg-canvas px-3.5 py-2 text-ink ring-1 ring-line">
                  {c.editing.reply}
                </p>
              </div>
            </Tile>
          </Reveal>

          {/* No animation: middle card */}
          <Tile className="lg:col-span-2" title={c.history.title} text={c.history.text}>
            <ul className="space-y-1.5 text-[13px]">
              {[3, 2, 1].map((n, i) => (
                <li
                  key={n}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 ${i === 0 ? "bg-bubblegum/10 text-ink" : "text-muted"}`}
                >
                  <History className="h-3.5 w-3.5" aria-hidden="true" />
                  {c.history.versionLabel} {n}
                  {i === 0 && <span className="ml-auto text-xs font-medium">{c.history.current}</span>}
                </li>
              ))}
            </ul>
          </Tile>

          <Reveal from="right" className="lg:col-span-2">
            <Tile className="h-full" title={c.export.title} text={c.export.text}>
              <div className="rounded-xl bg-night p-3.5 font-mono text-[12px] leading-6 text-white/70 shadow-[0_8px_24px_rgb(10_31_77/0.12)]">
                <p className="flex items-center gap-2"><Folder className="h-3.5 w-3.5 text-bubblegum" aria-hidden="true" />app/</p>
                <p className="flex items-center gap-2 pl-4"><FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />page.tsx</p>
                <p className="flex items-center gap-2 pl-4"><FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />layout.tsx</p>
                <p className="flex items-center gap-2"><FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />package.json</p>
              </div>
            </Tile>
          </Reveal>

          <Reveal from="left" className="lg:col-span-2">
            <Tile className="h-full" title={c.github.title} text={c.github.text}>
              <div className="flex items-center gap-3 rounded-xl border border-white/70 bg-white/60 p-3.5 text-sm shadow-sm backdrop-blur-lg">
                <GitBranch className="h-4 w-4 text-ink" aria-hidden="true" />
                <span className="font-medium">your-org / your-site</span>
                <Check className="ml-auto h-4 w-4 text-ok" aria-hidden="true" />
              </div>
            </Tile>
          </Reveal>

          {/* No animation: middle card */}
          <Tile className="lg:col-span-2" title={c.deploy.title} text={c.deploy.text}>
            <div className="flex items-center gap-3 rounded-xl border border-line bg-canvas p-3.5 text-sm">
              <Globe2 className="h-4 w-4 text-ink" aria-hidden="true" />
              <span className="truncate font-medium">yourname.com</span>
              <span className="ml-auto rounded-full bg-ok-soft px-2 py-0.5 text-xs font-medium text-ok">
                {c.deploy.verified}
              </span>
            </div>
          </Tile>

          <Reveal from="right" className="lg:col-span-2">
            <Tile className="h-full" tone="ink" title={c.providers.title} text={c.providers.text}>
              <div className="flex flex-wrap gap-2 text-xs">
                {["Anthropic Claude", "Ollama", "OpenAI-compatible"].map((p) => (
                  <span key={p} className="rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-white/80 backdrop-blur-sm">{p}</span>
                ))}
              </div>
            </Tile>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}