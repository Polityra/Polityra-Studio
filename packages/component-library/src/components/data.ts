import { defineComponent, f } from "../fields";
import { icon } from "../icons";
import { arr, cx, esc, pick } from "../util";
import { header, headerProps, isDark, muted, section, sectionProps } from "./_shared";

const STAT_COLS: Record<number, string> = {
  1: "grid-cols-1",
  2: "grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-3",
  4: "grid-cols-2 lg:grid-cols-4",
};

export const dataComponents = [
  defineComponent({
    type: "stats",
    label: "Stats",
    category: "data",
    level: "section",
    description: "Key numbers (customers, uptime, years...) in a row.",
    aiHint: "2-4 items. value includes units, e.g. \"10k+\", \"99.9%\".",
    props: {
      variant: f.select("Variant", ["plain", "cards", "divided"], "plain"),
      ...sectionProps("surface", "md"),
      ...headerProps({ eyebrow: "", heading: "", sub: "", optionalHeading: true }),
      items: f.list(
        "Stats",
        {
          value: f.text("Value", "10k+", { max: 14 }),
          label: f.text("Label", "Happy customers", { max: 50 }),
          description: f.text("Description", "", { max: 100, optional: true }),
        },
        [
          { value: "10k+", label: "Happy customers", description: "" },
          { value: "99.9%", label: "Uptime", description: "" },
          { value: "24/7", label: "Support", description: "" },
          { value: "50+", label: "Countries", description: "" },
        ],
        { min: 1, max: 6 },
      ),
    },
    render: (p, ctx) => {
      const dark = isDark(p);
      const items = arr<any>(p.items);
      const cells = items
        .map(
          (it, i) =>
            `<div class="${cx("text-center", p.variant === "cards" && "rounded-theme border border-line bg-bg p-6 text-fg shadow-sm", p.variant === "divided" && i > 0 && "sm:border-l sm:border-current/20")}"><p class="${cx("font-heading text-4xl font-bold tracking-tight sm:text-5xl", !dark && p.variant !== "cards" && "text-primary", p.variant === "cards" && "text-primary")}" ${ctx.e(`items.${i}.value`)}>${esc(it.value)}</p><p class="${cx("mt-2 font-medium", p.variant === "cards" ? "text-fg" : "")}" ${ctx.e(`items.${i}.label`)}>${esc(it.label)}</p>${it.description ? `<p class="${cx("mt-1 text-sm", muted(dark))}" ${ctx.e(`items.${i}.description`)}>${esc(it.description)}</p>` : ""}</div>`,
        )
        .join("");
      return section(p, `${header(p, ctx, dark)}<div class="${cx("grid gap-6", pick(STAT_COLS, Math.max(1, Math.min(4, items.length))))}">${cells}</div>`);
    },
  }),

  defineComponent({
    type: "table",
    label: "Table",
    category: "data",
    level: "section",
    description: "Data or comparison table (e.g. plan comparison, schedule, specifications).",
    aiHint: "Every row's cells array should have the same length as columns.",
    props: {
      ...sectionProps(),
      ...headerProps({ eyebrow: "", heading: "Compare plans", sub: "", optionalHeading: true }),
      columns: f.list(
        "Columns",
        { label: f.text("Heading", "Column", { max: 40 }) },
        [{ label: "Feature" }, { label: "Basic" }, { label: "Pro" }],
        { min: 2, max: 6 },
      ),
      rows: f.list(
        "Rows",
        { cells: f.strs("Cells", ["", "", ""], { max: 6, maxItem: 80 }) },
        [
          { cells: ["Projects", "3", "Unlimited"] },
          { cells: ["Storage", "5 GB", "100 GB"] },
          { cells: ["Support", "Email", "Priority"] },
        ],
        { min: 1, max: 30 },
      ),
      striped: f.bool("Striped rows", true),
    },
    render: (p, ctx) => {
      const cols = arr<any>(p.columns);
      const head = cols.map((c, i) => `<th scope="col" class="px-4 py-3 text-left font-semibold" ${ctx.e(`columns.${i}.label`)}>${esc(c.label)}</th>`).join("");
      const body = arr<any>(p.rows)
        .map(
          (r, ri) =>
            `<tr class="${cx(p.striped && ri % 2 === 1 && "bg-surface")}">${cols
              .map((_, ci) => {
                const v = arr<string>(r.cells)[ci] ?? "";
                return `<td class="${cx("border-t border-line px-4 py-3", ci === 0 && "font-medium")}" ${ctx.e(`rows.${ri}.cells.${ci}`)}>${esc(v)}</td>`;
              })
              .join("")}</tr>`,
        )
        .join("");
      return section(
        p,
        `${header(p, ctx, isDark(p))}<div class="overflow-x-auto rounded-theme border border-line bg-bg text-fg"><table class="w-full min-w-[32rem] border-collapse text-sm"><thead class="bg-surface"><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`,
      );
    },
  }),

  defineComponent({
    type: "timeline",
    label: "Timeline",
    category: "data",
    level: "section",
    description: "Vertical timeline for history, milestones or roadmap.",
    props: {
      ...sectionProps(),
      ...headerProps({ eyebrow: "Our story", heading: "Milestones along the way", sub: "" }),
      items: f.list(
        "Events",
        { date: f.text("Date", "2024", { max: 24 }), title: f.text("Title", "Event", { max: 60 }), text: f.area("Text", "", { max: 240, optional: true }) },
        [
          { date: "2022", title: "Founded", text: "Started in a small garage with a big idea." },
          { date: "2023", title: "First 1,000 customers", text: "Word of mouth carried us further than we imagined." },
          { date: "2024", title: "Global launch", text: "Opened our doors to customers in more than 50 countries." },
          { date: "2026", title: "Next chapter", text: "Investing in the tools our community asked for most." },
        ],
        { min: 1, max: 10 },
      ),
    },
    render: (p, ctx) => {
      const dark = isDark(p);
      const items = arr<any>(p.items)
        .map(
          (it, i) =>
            `<li class="relative pb-10 pl-8 last:pb-0"><span class="${cx("absolute -left-[7px] top-1.5 h-3.5 w-3.5 rounded-full ring-4", dark ? "bg-current ring-white/20" : "bg-primary ring-primary/20")}"></span><p class="${cx("text-sm font-semibold", dark ? "opacity-80" : "text-primary")}" ${ctx.e(`items.${i}.date`)}>${esc(it.date)}</p><h3 class="mt-1 text-lg font-semibold" ${ctx.e(`items.${i}.title`)}>${esc(it.title)}</h3>${it.text ? `<p class="${cx("mt-1", muted(dark))}" ${ctx.e(`items.${i}.text`)}>${esc(it.text)}</p>` : ""}</li>`,
        )
        .join("");
      return section(p, `${header(p, ctx, dark)}<ol class="${cx("mx-auto max-w-2xl border-l-2", dark ? "border-white/30" : "border-line")}">${items}</ol>`);
    },
  }),

  defineComponent({
    type: "progress",
    label: "Progress bars",
    category: "data",
    level: "section",
    description: "Skill / metric bars with percentages.",
    props: {
      ...sectionProps(),
      ...headerProps({ eyebrow: "", heading: "What we're good at", sub: "", optionalHeading: true }),
      items: f.list(
        "Bars",
        { label: f.text("Label", "Skill", { max: 40 }), value: f.num("Value (0-100)", 80, 0, 100) },
        [
          { label: "Design", value: 95 },
          { label: "Development", value: 88 },
          { label: "Strategy", value: 76 },
        ],
        { min: 1, max: 8 },
      ),
    },
    render: (p, ctx) => {
      const dark = isDark(p);
      const bars = arr<any>(p.items)
        .map((it, i) => {
          const v = Math.max(0, Math.min(100, Number(it.value) || 0));
          return `<div><div class="mb-2 flex justify-between text-sm font-medium"><span ${ctx.e(`items.${i}.label`)}>${esc(it.label)}</span><span>${v}%</span></div><div class="${cx("h-2.5 overflow-hidden rounded-full", dark ? "bg-white/20" : "bg-line")}" role="progressbar" aria-valuenow="${v}" aria-valuemin="0" aria-valuemax="100"><div class="${cx("h-full rounded-full", dark ? "bg-current" : "bg-primary")}" style="width:${v}%"></div></div></div>`;
        })
        .join("");
      return section(p, `${header(p, ctx, dark)}<div class="mx-auto max-w-2xl space-y-6">${bars}</div>`);
    },
  }),

  defineComponent({
    type: "pricing-table",
    label: "Pricing table",
    category: "data",
    level: "section",
    description: "Detailed pricing breakdown table with a featured column.",
    aiHint: "2-4 columns. Mark one column as featured for emphasis.",
    props: {
      ...sectionProps(),
      ...headerProps({ eyebrow: "", heading: "Compare plans in detail", sub: "", optionalHeading: true }),
      columns: f.list(
        "Columns",
        { label: f.text("Heading", "Plan", { max: 30 }), featured: f.bool("Featured", false) },
        [{ label: "Basic", featured: false }, { label: "Pro", featured: true }, { label: "Business", featured: false }],
        { min: 2, max: 4 },
      ),
      rows: f.list(
        "Rows",
        { cells: f.strs("Cells", ["", "", ""], { max: 4, maxItem: 60 }) },
        [
          { cells: ["Price", "$0/mo", "$29/mo", "$99/mo"] },
          { cells: ["Projects", "3", "Unlimited", "Unlimited"] },
          { cells: ["Storage", "5 GB", "100 GB", "1 TB"] },
          { cells: ["Support", "Email", "Priority", "Dedicated"] },
        ],
        { min: 1, max: 20 },
      ),
    },
    render: (p, ctx) => {
      const cols = arr<any>(p.columns);
      const head = cols
        .map((c, i) => `<th scope="col" class="px-4 py-3 text-left font-semibold ${c.featured ? "text-primary" : ""}" ${ctx.e(`columns.${i}.label`)}>${esc(c.label)}</th>`)
        .join("");
      const body = arr<any>(p.rows)
        .map(
          (r, ri) =>
            `<tr class="${ri % 2 === 1 ? "bg-surface" : ""}">` +
            cols
              .map((c, ci) => {
                const v = arr<string>(r.cells)[ci] ?? "";
                return `<td class="border-t border-line px-4 py-3 ${ci === 0 ? "font-medium" : ""} ${c.featured ? "bg-primary/5" : ""}" ${ctx.e(`rows.${ri}.cells.${ci}`)}>${esc(v)}</td>`;
              })
              .join("") +
            `</tr>`,
        )
        .join("");
      return section(
        p,
        `${header(p, ctx, isDark(p))}<div class="overflow-x-auto rounded-theme border border-line bg-bg text-fg"><table class="w-full min-w-[32rem] border-collapse text-sm"><thead class="bg-surface"><tr><th scope="col" class="px-4 py-3 text-left font-semibold">Feature</th>${head}</tr></thead><tbody>${body}</tbody></table></div>`,
      );
    },
  }),

  defineComponent({
    type: "faq-accordion",
    label: "FAQ accordion",
    category: "data",
    level: "section",
    description: "Stacked expandable Q&A cards (pure CSS, no JavaScript).",
    aiHint: "3-8 questions. Each item is a card that expands in place.",
    props: {
      ...sectionProps(),
      ...headerProps({ eyebrow: "FAQ", heading: "Common questions", sub: "" }),
      items: f.list(
        "Questions",
        { question: f.text("Question", "Question?", { max: 140 }), answer: f.area("Answer", "Answer.", { max: 600 }) },
        [
          { question: "How long does setup take?", answer: "Most people are live within fifteen minutes." },
          { question: "Can I change plans later?", answer: "Yes, upgrade or downgrade at any time." },
          { question: "Is there a free trial?", answer: "Every plan starts with a 14-day free trial." },
        ],
        { min: 1, max: 10 },
      ),
    },
    render: (p, ctx) => {
      const open = ctx.mode === "edit" ? " open" : "";
      const items = arr<any>(p.items)
        .map(
          (it, i) =>
            `<details${open} class="group rounded-theme border border-line bg-surface p-5 text-fg transition open:shadow-md"><summary class="flex cursor-pointer list-none items-center justify-between gap-4 text-left font-semibold"><span ${ctx.e(`items.${i}.question`)}>${esc(it.question)}</span><span class="shrink-0 transition group-open:rotate-180">${icon("chevron-down", "h-5 w-5")}</span></summary><p class="mt-3 leading-relaxed text-muted" ${ctx.e(`items.${i}.answer`)}>${esc(it.answer)}</p></details>`,
        )
        .join("");
      return section(p, `${header(p, ctx, isDark(p))}<div class="mx-auto max-w-3xl space-y-4">${items}</div>`);
    },
  }),

  defineComponent({
    type: "spec-list",
    label: "Spec list",
    category: "data",
    level: "section",
    description: "Two-column key/value list for specifications, ingredients or details.",
    aiHint: "4-10 rows. Great for product specs, menu details or service inclusions.",
    props: {
      ...sectionProps(),
      ...headerProps({ eyebrow: "", heading: "Specifications", sub: "", optionalHeading: true }),
      items: f.list(
        "Rows",
        { key: f.text("Key", "Weight", { max: 40 }), value: f.text("Value", "250 g", { max: 80 }) },
        [
          { key: "Weight", value: "250 g" },
          { key: "Roast", value: "Medium" },
          { key: "Origin", value: "Ethiopia" },
          { key: "Process", value: "Washed" },
        ],
        { min: 1, max: 12 },
      ),
    },
    render: (p, ctx) => {
      const rows = arr<any>(p.items)
        .map(
          (it, i) =>
            `<div class="flex items-baseline justify-between gap-4 border-b border-line py-3 last:border-0"><dt class="text-muted" ${ctx.e(`items.${i}.key`)}>${esc(it.key)}</dt><dd class="text-right font-medium" ${ctx.e(`items.${i}.value`)}>${esc(it.value)}</dd></div>`,
        )
        .join("");
      return section(p, `${header(p, ctx, isDark(p))}<dl class="mx-auto max-w-2xl rounded-theme border border-line bg-bg px-6 py-2 text-fg">${rows}</dl>`);
    },
  }),
];
