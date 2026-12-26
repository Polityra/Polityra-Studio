import { Check } from "lucide-react";
import { Container, SectionHeading } from "@/components/marketing/primitives";
import { getTexts } from "@/lib/i18n/server";

export async function Ownership() {
  const t = await getTexts();
  const o = t.ownership;

  return (
    <section className="bg-night py-24 text-white sm:py-32">
      <Container className="grid items-center gap-14 lg:grid-cols-2">
        <div>
          <SectionHeading tone="dark" eyebrow={o.eyebrow} title={o.title} description={o.description} />
          <ul className="mt-8 space-y-3">
            {o.points.map((p) => (
              <li key={p} className="flex items-center gap-3 text-[15px] text-white/85">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-grape to-bubblegum text-white">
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
          <p className="mt-3"><span className="text-bubblegum">ready</span> started on http://localhost:3000</p>
          <p className="mt-3 text-white/40">{o.terminalComment}</p>
        </div>
      </Container>
    </section>
  );
}