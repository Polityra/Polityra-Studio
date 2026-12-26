import { defineComponent, f } from "../fields";
import { arr, cx, esc, pick } from "../util";
import { GAP, WIDTH, btn, sectionProps, section } from "./_shared";

const ALIGN_TEXT: Record<string, string> = { left: "text-left", center: "text-center", right: "text-right" };
const ITEMS: Record<string, string> = { start: "items-start", center: "items-center", end: "items-end", stretch: "items-stretch" };
const JUSTIFY: Record<string, string> = { start: "justify-start", center: "justify-center", between: "justify-between", end: "justify-end" };

const gap = (def = "md") => f.select("Gap", Object.keys(GAP), def);

const COLS: Record<string, string> = {
  "1-1": "md:grid-cols-2",
  "1-2": "md:grid-cols-[1fr_2fr]",
  "2-1": "md:grid-cols-[2fr_1fr]",
  "1-3": "md:grid-cols-[1fr_3fr]",
  "3-1": "md:grid-cols-[3fr_1fr]",
  "1-1-1": "md:grid-cols-3",
  "1-2-1": "md:grid-cols-[1fr_2fr_1fr]",
  "1-1-1-1": "md:grid-cols-2 lg:grid-cols-4",
};

const GRID: Record<string, string> = {
  "1": "grid-cols-1",
  "2": "grid-cols-1 sm:grid-cols-2",
  "3": "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  "4": "grid-cols-2 lg:grid-cols-4",
  "5": "grid-cols-2 md:grid-cols-3 lg:grid-cols-5",
  "6": "grid-cols-2 md:grid-cols-3 lg:grid-cols-6",
};

const CARD: Record<string, string> = {
  elevated: "bg-surface text-fg shadow-lg",
  outlined: "border border-line bg-bg text-fg",
  filled: "bg-surface text-fg",
  primary: "bg-primary text-primary-fg",
};
const PAD: Record<string, string> = { sm: "p-4", md: "p-6", lg: "p-8" };

const SPACER: Record<string, string> = { xs: "h-2", sm: "h-4", md: "h-8", lg: "h-16", xl: "h-24", "2xl": "h-32" };

export const layoutComponents = [
  defineComponent({
    type: "section",
    label: "Section",
    category: "layout",
    level: "section",
    accepts: "blocks",
    description: "Generic full-width section that holds any blocks (heading, text, columns, card, image, button...).",
    aiHint: "Use for custom layouts that no ready-made section covers. Put blocks in children.",
    props: {
      ...sectionProps(),
      width: f.select("Content width", Object.keys(WIDTH), "default"),
      align: f.select("Text alignment", Object.keys(ALIGN_TEXT), "left"),
      gap: gap("md"),
    },
    resize: { height: true, heightMode: "min" },
    render: (p, ctx) =>
      section(p, `<div class="${cx("flex flex-col", pick(GAP, p.gap), pick(ALIGN_TEXT, p.align))}">${ctx.children}</div>`, {
        width: pick(WIDTH, p.width),
      }),
  }),

  defineComponent({
    type: "columns",
    label: "Columns",
    category: "layout",
    level: "block",
    accepts: "blocks",
    description: "Side-by-side columns (stack on mobile). Each direct child becomes one column.",
    aiHint: 'layout "1-2" = narrow + wide. Wrap each column\'s content in a "stack" or "card".',
    props: {
      layout: f.select("Layout", Object.keys(COLS), "1-1"),
      gap: gap("lg"),
      align: f.select("Vertical align", Object.keys(ITEMS), "start"),
    },
    resize: { width: true },
    render: (p, ctx) =>
      `<div class="${cx("grid grid-cols-1", pick(COLS, p.layout), pick(GAP, p.gap), pick(ITEMS, p.align))}">${ctx.children}</div>`,
  }),

  defineComponent({
    type: "grid",
    label: "Grid",
    category: "layout",
    level: "block",
    accepts: "blocks",
    description: "Equal-width responsive grid of blocks (1-6 columns).",
    props: {
      columns: f.select("Columns", Object.keys(GRID), "3"),
      gap: gap("md"),
    },
    resize: { width: true },
    render: (p, ctx) => `<div class="${cx("grid", pick(GRID, p.columns), pick(GAP, p.gap))}">${ctx.children}</div>`,
  }),

  defineComponent({
    type: "stack",
    label: "Stack",
    category: "layout",
    level: "block",
    accepts: "blocks",
    description: "Flex container that stacks blocks vertically or in a responsive row.",
    props: {
      direction: f.select("Direction", ["vertical", "horizontal"], "vertical"),
      gap: gap("md"),
      align: f.select("Align", Object.keys(ITEMS), "start"),
      justify: f.select("Justify", Object.keys(JUSTIFY), "start"),
      wrap: f.bool("Wrap", false),
    },
    resize: { width: true },
    render: (p, ctx) =>
      `<div class="${cx(
        "flex",
        p.direction === "horizontal" ? "flex-col sm:flex-row" : "flex-col",
        p.wrap && "flex-wrap",
        pick(GAP, p.gap),
        pick(ITEMS, p.align),
        pick(JUSTIFY, p.justify),
      )}">${ctx.children}</div>`,
  }),

  defineComponent({
    type: "card",
    label: "Card",
    category: "layout",
    level: "block",
    accepts: "blocks",
    description: "Bordered/elevated container for grouping blocks.",
    props: {
      variant: f.select("Style", Object.keys(CARD), "outlined"),
      padding: f.select("Padding", Object.keys(PAD), "md"),
      gap: gap("sm"),
    },
    resize: { width: true, height: true, heightMode: "min" },
    render: (p, ctx) =>
      `<div class="${cx("flex flex-col rounded-theme", pick(CARD, p.variant), pick(PAD, p.padding), pick(GAP, p.gap))}">${ctx.children}</div>`,
  }),

  defineComponent({
    type: "spacer",
    label: "Spacer",
    category: "layout",
    level: "block",
    description: "Empty vertical space.",
    props: { size: f.select("Size", Object.keys(SPACER), "md") },
    resize: { height: true, heightMode: "fixed" },
    render: (p) => `<div class="${pick(SPACER, p.size)}" aria-hidden="true"></div>`,
  }),

  defineComponent({
    type: "divider",
    label: "Divider",
    category: "layout",
    level: "block",
    description: "Horizontal rule.",
    props: {
      style: f.select("Style", ["solid", "dashed", "dotted"], "solid"),
      spacing: f.select("Spacing", ["sm", "md", "lg"], "md"),
    },
    render: (p) =>
      `<hr class="${cx(
        "w-full border-0 border-t border-line",
        pick({ solid: "border-solid", dashed: "border-dashed", dotted: "border-dotted" }, p.style),
        pick({ sm: "my-2", md: "my-4", lg: "my-8" }, p.spacing),
      )}">`,
  }),

  defineComponent({
    type: "tabs",
    label: "Tabs",
    category: "layout",
    level: "block",
    accepts: ["tab"],
    description: "Tabbed panel: add two or more \"tab\" children, each holding its own content. Switches with pure CSS (no JavaScript).",
    aiHint: 'Add 2-4 "tab" children; put blocks (heading, text, image...) inside each tab. First tab is active by default.',
    props: {
      align: f.select("Tab alignment", ["left", "center"], "left"),
    },
    resize: { width: true },
    render: (p, ctx) => {
      const align = p.align === "center" ? "justify-center" : "";
      return `<div class="w-full"><div class="flex flex-wrap gap-1 ${align}" role="tablist">${ctx.children}</div></div>`;
    },
  }),

  defineComponent({
    type: "tab",
    label: "Tab",
    category: "layout",
    level: "block",
    accepts: "blocks",
    description: "One tab inside a \"tabs\" container. Its label shows on the tab button; its children show when selected.",
    aiHint: "Only use inside a tabs container. Give it a short label.",
    props: {
      label: f.text("Tab label", "Tab", { max: 30 }),
    },
    render: (p, ctx) =>
      `<div class="w-full"><input type="radio" name="cms-tabs" class="peer/cms hidden" checked>` +
      `<label class="inline-flex cursor-pointer items-center gap-2 rounded-t-theme border-b-2 border-transparent px-4 py-2.5 text-sm font-medium text-muted transition hover:text-fg peer-checked/cms:border-primary peer-checked/cms:text-primary">${esc(p.label)}</label>` +
      `<div class="hidden peer-checked/cms:block rounded-b-theme border border-line bg-surface p-6 text-fg">${ctx.children}</div></div>`,
  }),

  defineComponent({
    type: "flip-card",
    label: "Flip card",
    category: "layout",
    level: "block",
    accepts: "blocks",
    description: "Card that flips on hover to reveal hidden content. Put the front content as children; the back text is a prop.",
    aiHint: "Put 2-3 blocks inside (icon, title, text). The back shows backText. Great for team cards or fun facts.",
    props: {
      backText: f.area("Back text", "Here is the secret side of this card. Hover to reveal it.", { max: 300 }),
      backTitle: f.text("Back title", "Surprise", { max: 60 }),
      height: f.select("Height", ["sm", "md", "lg"], "md"),
    },
    resize: { width: true },
    render: (p, ctx) => {
      const h = pick({ sm: "h-56", md: "h-72", lg: "h-96" }, p.height);
      return (
        `<div class="group w-full [perspective:1200px] ${h}">` +
        `<div class="relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d] group-hover:[transform:rotateY(180deg)]">` +
        `<div class="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-theme border border-line bg-surface p-6 text-fg shadow-sm [backface-visibility:hidden]">${ctx.children}</div>` +
        `<div class="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-theme bg-gradient-to-br from-primary to-accent p-6 text-white shadow-lg [backface-visibility:hidden] [transform:rotateY(180deg)]">` +
        (p.backTitle ? `<h3 class="text-lg font-semibold" ${ctx.e("backTitle")}>${esc(p.backTitle)}</h3>` : "") +
        `<p class="text-center leading-relaxed" ${ctx.e("backText")}>${esc(p.backText)}</p></div></div></div>`
      );
    },
  }),

  defineComponent({
    type: "spotlight-card",
    label: "Spotlight card",
    category: "layout",
    level: "block",
    accepts: "blocks",
    description: "Card with a soft radial glow behind it and a hover lift. Put blocks inside.",
    aiHint: "Use to spotlight one important piece of content: a quote, a stat, a mini-CTA.",
    props: {
      tone: f.select("Glow tone", ["primary", "accent", "neutral"], "primary"),
      lift: f.bool("Hover lift", true),
    },
    resize: { width: true, height: true, heightMode: "min" },
    render: (p, ctx) => {
      const tone = p.tone === "accent" ? "from-accent/25" : p.tone === "neutral" ? "from-fg/10" : "from-primary/25";
      return (
        `<div class="relative w-full">` +
        `<div class="absolute -inset-3 rounded-3xl bg-gradient-to-br ${tone} to-transparent blur-2xl" aria-hidden="true"></div>` +
        `<div class="${cx("relative rounded-theme border border-line bg-surface p-6 text-fg shadow-sm", p.lift && "transition hover:-translate-y-1 hover:shadow-xl")}">${ctx.children}</div></div>`
      );
    },
  }),

  defineComponent({
    type: "timeline-columns",
    label: "Timeline columns",
    category: "layout",
    level: "block",
    accepts: "blocks",
    description: "Multi-column container with a vertical line between columns — for side-by-side histories or comparison narratives.",
    aiHint: "Add 2-3 columns; each column is a stack of blocks. The line separates them on desktop.",
    props: {
      columns: f.select("Columns", ["2", "3"], "2"),
    },
    resize: { width: true },
    render: (p, ctx) =>
      `<div class="${cx("grid w-full gap-8", p.columns === "3" ? "md:grid-cols-3" : "md:grid-cols-2")}">${ctx.children}</div>`,
  }),

  defineComponent({
    type: "stats-row",
    label: "Stats row",
    category: "layout",
    level: "block",
    description: "Compact inline row of numbers with labels — for placing inside any section.",
    aiHint: "2-4 items. value includes units, e.g. \"10k+\", \"99.9%\".",
    props: {
      items: f.list(
        "Stats",
        { value: f.text("Value", "10k+", { max: 14 }), label: f.text("Label", "Customers", { max: 40 }) },
        [
          { value: "10k+", label: "Customers" },
          { value: "99.9%", label: "Uptime" },
          { value: "24/7", label: "Support" },
        ],
        { min: 1, max: 4 },
      ),
      align: f.select("Alignment", ["left", "center"], "left"),
    },
    resize: { width: true },
    render: (p, ctx) => {
      const align = p.align === "center" ? "justify-center text-center" : "";
      return `<div class="${cx("flex flex-wrap gap-8", align)}">${arr<any>(p.items)
        .map(
          (it, i) =>
            `<div><p class="font-heading text-2xl font-bold text-primary" ${ctx.e(`items.${i}.value`)}>${esc(it.value)}</p><p class="text-sm text-muted" ${ctx.e(`items.${i}.label`)}>${esc(it.label)}</p></div>`,
        )
        .join("")}</div>`;
    },
  }),

  defineComponent({
    type: "cta-card",
    label: "CTA card",
    category: "layout",
    level: "block",
    description: "Mini call-to-action panel with heading, text and button — place inside any section.",
    aiHint: "Use inside a section to end it with a conversion nudge. Keep the heading short.",
    props: {
      heading: f.text("Heading", "Ready when you are", { max: 80 }),
      text: f.area("Text", "Start free and invite your team in one click.", { max: 200, optional: true }),
      ctaLabel: f.text("Button label", "Get started", { max: 30 }),
      ctaHref: f.url("Button link", "#contact"),
      variant: f.select("Style", ["surface", "primary", "gradient"], "surface"),
    },
    resize: { width: true },
    render: (p, ctx) => {
      const style =
        p.variant === "primary"
          ? "bg-primary text-primary-fg"
          : p.variant === "gradient"
            ? "bg-gradient-to-br from-primary to-accent text-white"
            : "border border-line bg-surface text-fg";
      return (
        `<div class="${cx("flex flex-col items-start gap-4 rounded-theme p-8 sm:flex-row sm:items-center sm:justify-between", style)}">` +
        `<div><h3 class="text-xl font-semibold" ${ctx.e("heading")}>${esc(p.heading)}</h3>${p.text ? `<p class="${cx("mt-1", p.variant === "surface" ? "text-muted" : "opacity-90")}" ${ctx.e("text")}>${esc(p.text)}</p>` : ""}</div>` +
        btn(ctx, p.ctaLabel, p.ctaHref, p.variant === "surface" ? "primary" : "secondary", p.variant !== "surface", "ctaLabel", "md") +
        `</div>`
      );
    },
  }),
];
