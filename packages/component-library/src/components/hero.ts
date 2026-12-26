import { defineComponent, f } from "../fields";
import { icon } from "../icons";
import { cx, esc, imgSrc, pick } from "../util";
import { btn, bgClass, gradientText, glow, header, isDark, mesh, muted, section, sectionProps } from "./_shared";

const SIZE: Record<string, string> = {
  md: "py-16 md:py-24",
  lg: "py-20 md:py-32",
  xl: "py-28 md:py-44",
};

const HERO_GRADIENTS = ["primary-accent", "primary-violet", "violet-pink", "cyan-blue", "emerald-teal", "sunset", "gold", "midnight", "candy"] as const;

export const heroComponents = [
  defineComponent({
    type: "hero",
    label: "Hero",
    category: "hero",
    level: "section",
    description: "Large intro section: headline, subtext, up to two buttons and an optional image.",
    aiHint:
      'Use once at the top (after the navbar). Variants: "centered", "split" (text left, image right), "split-reverse", "image-bg" (full photo background with overlay), "minimal".',
    props: {
      variant: f.select("Variant", ["centered", "split", "split-reverse", "image-bg", "minimal"], "centered"),
      ...sectionProps("default", "lg"),
      size: f.select("Height", Object.keys(SIZE), "lg"),
      eyebrow: f.text("Eyebrow", "Now in beta", { max: 60, optional: true }),
      heading: f.text("Heading", "Build something people love", { max: 100 }),
      subheading: f.area("Subheading", "A short, clear sentence that explains what you do and why it matters.", { max: 260, optional: true }),
      primaryLabel: f.text("Primary button", "Get started", { max: 30, optional: true }),
      primaryHref: f.url("Primary link", "#contact", { optional: true }),
      secondaryLabel: f.text("Secondary button", "Learn more", { max: 30, optional: true }),
      secondaryHref: f.url("Secondary link", "#features", { optional: true }),
      note: f.text("Note under buttons", "", { max: 80, optional: true, ai: 'e.g. "No credit card required"' }),
      image: f.image("Image", "placeholder:Hero image", { optional: true }),
      imageAlt: f.text("Image alt text", "Hero image", { max: 120, optional: true }),
    },
    resize: { height: true, heightMode: "min" },
    render: (p, ctx) => {
      const bgImage = p.variant === "image-bg";
      const dark = bgImage || isDark(p);
      const centered = p.variant === "centered" || bgImage;
      const split = p.variant === "split" || p.variant === "split-reverse";
      const eyebrow = p.eyebrow
        ? `<p class="${cx(
            "mb-4 inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider",
            dark ? "bg-white/15" : "bg-primary/10 text-primary",
          )}" ${ctx.e("eyebrow")}>${esc(p.eyebrow)}</p>`
        : "";
      const text =
        eyebrow +
        `<h1 class="font-heading text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl" ${ctx.e("heading")}>${esc(p.heading)}</h1>` +
        (p.subheading ? `<p class="${cx("mt-6 text-lg leading-relaxed sm:text-xl", muted(dark))}" ${ctx.e("subheading")}>${esc(p.subheading)}</p>` : "") +
        (p.primaryLabel || p.secondaryLabel
          ? `<div class="${cx("mt-8 flex flex-wrap gap-3", centered && "justify-center")}">${btn(ctx, p.primaryLabel, p.primaryHref, "primary", dark, "primaryLabel", "lg")}${btn(ctx, p.secondaryLabel, p.secondaryHref, "secondary", dark, "secondaryLabel", "lg")}</div>`
          : "") +
        (p.note ? `<p class="${cx("mt-4 text-sm", muted(dark))}" ${ctx.e("note")}>${esc(p.note)}</p>` : "");
      const img = p.image
        ? `<img src="${esc(imgSrc(p.image, 1200, 800))}" alt="${esc(p.imageAlt)}" class="w-full rounded-theme border border-line object-cover shadow-2xl">`
        : "";

      if (bgImage) {
        return (
          `<section${p.anchor ? ` id="${esc(p.anchor)}"` : ""} class="${cx("relative isolate overflow-hidden bg-slate-900 text-white", pick(SIZE, p.size))}">` +
          (p.image ? `<img src="${esc(imgSrc(p.image, 1600, 900))}" alt="" class="absolute inset-0 -z-10 h-full w-full object-cover">` : "") +
          `<div class="absolute inset-0 -z-10 bg-black/55"></div>` +
          `<div class="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">${text}</div></section>`
        );
      }
      if (split) {
        const cols =
          `<div class="grid items-center gap-12 md:grid-cols-2">` +
          `<div class="${cx(p.variant === "split-reverse" && p.image && "md:order-2")}">${text}</div>` +
          (img ? `<div>${img}</div>` : "") +
          `</div>`;
        return section(p, cols, { cls: pick(SIZE, p.size) });
      }
      if (p.variant === "minimal") {
        return section(p, `<div class="max-w-3xl">${text}</div>`, { cls: pick(SIZE, p.size) });
      }
      return section(p, `<div class="mx-auto max-w-3xl text-center">${text}</div>${img ? `<div class="mx-auto mt-14 max-w-5xl">${img}</div>` : ""}`, {
        cls: pick(SIZE, p.size),
      });
    },
  }),

  defineComponent({
    type: "page-header",
    label: "Page header",
    category: "hero",
    level: "section",
    description: "Compact title banner for inner pages (About, Services, Contact...).",
    aiHint: "Use instead of hero on secondary pages.",
    props: {
      ...sectionProps("surface", "md"),
      eyebrow: f.text("Eyebrow", "", { max: 60, optional: true }),
      heading: f.text("Title", "About us", { max: 100 }),
      subheading: f.area("Subtitle", "Learn more about who we are and what drives us.", { max: 260, optional: true }),
      align: f.select("Alignment", ["left", "center"], "left"),
    },
    render: (p, ctx) => {
      const dark = isDark(p);
      return section(
        p,
        `<div class="${cx("max-w-3xl", p.align === "center" && "mx-auto text-center")}">` +
          (p.eyebrow ? `<p class="${cx("mb-3 text-sm font-semibold uppercase tracking-wider", dark ? "opacity-80" : "text-primary")}" ${ctx.e("eyebrow")}>${esc(p.eyebrow)}</p>` : "") +
          `<h1 class="font-heading text-4xl font-bold tracking-tight sm:text-5xl" ${ctx.e("heading")}>${esc(p.heading)}</h1>` +
          (p.subheading ? `<p class="${cx("mt-4 text-lg", muted(dark))}" ${ctx.e("subheading")}>${esc(p.subheading)}</p>` : "") +
          `</div>`,
      );
    },
  }),

  defineComponent({
    type: "hero-gradient-text",
    label: "Gradient text hero",
    category: "hero",
    level: "section",
    description: "Hero whose headline is painted with a gradient, on a plain or mesh background.",
    aiHint: 'Variants: "plain" (clean bg), "mesh" (blurred color blobs behind), "dark" (dark bg with gradient headline).',
    props: {
      variant: f.select("Variant", ["plain", "mesh", "dark"], "mesh"),
      ...sectionProps("default", "lg"),
      size: f.select("Height", Object.keys(SIZE), "lg"),
      eyebrow: f.text("Eyebrow", "Introducing", { max: 60, optional: true }),
      heading: f.text("Heading", "Make every pixel count", { max: 100 }),
      gradient: f.select("Headline gradient", HERO_GRADIENTS, "primary-accent", { ai: "gradient painted into the headline text" }),
      subheading: f.area("Subheading", "One clear sentence about what you do and who it's for.", { max: 260, optional: true }),
      primaryLabel: f.text("Primary button", "Get started", { max: 30, optional: true }),
      primaryHref: f.url("Primary link", "#contact", { optional: true }),
      secondaryLabel: f.text("Secondary button", "Learn more", { max: 30, optional: true }),
      secondaryHref: f.url("Secondary link", "#features", { optional: true }),
      image: f.image("Image", "", { optional: true }),
      imageAlt: f.text("Image alt text", "Hero image", { max: 120, optional: true }),
    },
    resize: { height: true, heightMode: "min" },
    render: (p, ctx) => {
      const dark = p.variant === "dark";
      const text =
        (p.eyebrow ? `<p class="${cx("mb-4 inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider", dark ? "bg-white/15 text-white" : "bg-primary/10 text-primary")}" ${ctx.e("eyebrow")}>${esc(p.eyebrow)}</p>` : "") +
        `<h1 class="font-heading text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl ${dark ? "" : gradientText(p.gradient)}" ${ctx.e("heading")}>${esc(p.heading)}</h1>` +
        (p.subheading ? `<p class="${cx("mt-6 text-lg leading-relaxed sm:text-xl", muted(dark))}" ${ctx.e("subheading")}>${esc(p.subheading)}</p>` : "") +
        (p.primaryLabel || p.secondaryLabel
          ? `<div class="mt-8 flex flex-wrap justify-center gap-3">${btn(ctx, p.primaryLabel, p.primaryHref, "primary", dark, "primaryLabel", "lg")}${btn(ctx, p.secondaryLabel, p.secondaryHref, "secondary", dark, "secondaryLabel", "lg")}</div>`
          : "");
      const img = p.image ? `<img src="${esc(imgSrc(p.image, 1200, 700))}" alt="${esc(p.imageAlt)}" class="mx-auto mt-14 w-full max-w-5xl rounded-theme border border-line object-cover shadow-2xl ${dark ? glow(true) : ""}">` : "";
      const inner = `<div class="mx-auto max-w-3xl text-center">${text}</div>${img}`;
      if (p.variant === "mesh")
        return section(p, mesh("glow", false) + `<div class="relative">${inner}</div>`, { cls: cx(pick(SIZE, p.size), "relative isolate overflow-hidden") });
      if (dark)
        return section({ ...p, bg: "dark" }, inner, { cls: pick(SIZE, p.size) });
      return section(p, inner, { cls: pick(SIZE, p.size) });
    },
  }),

  defineComponent({
    type: "hero-mesh",
    label: "Mesh hero",
    category: "hero",
    level: "section",
    description: "Hero with animated-style blurred color mesh behind centered or split content.",
    aiHint: 'Variants: "centered" or "split". Mesh styles: glow (one big), two (corners), corners (three), stripes (diagonal).',
    props: {
      variant: f.select("Layout", ["centered", "split"], "centered"),
      mesh: f.select("Mesh style", ["glow", "two", "corners", "stripes"], "glow"),
      ...sectionProps("default", "lg"),
      size: f.select("Height", Object.keys(SIZE), "lg"),
      eyebrow: f.text("Eyebrow", "", { max: 60, optional: true }),
      heading: f.text("Heading", "Where great ideas take shape", { max: 100 }),
      subheading: f.area("Subheading", "Supporting sentence that adds context to the headline.", { max: 260, optional: true }),
      primaryLabel: f.text("Primary button", "Start building", { max: 30, optional: true }),
      primaryHref: f.url("Primary link", "#contact", { optional: true }),
      secondaryLabel: f.text("Secondary button", "", { max: 30, optional: true }),
      secondaryHref: f.url("Secondary link", "#features", { optional: true }),
      image: f.image("Image", "", { optional: true }),
      imageAlt: f.text("Image alt text", "Hero image", { max: 120, optional: true }),
    },
    resize: { height: true, heightMode: "min" },
    render: (p, ctx) => {
      const text =
        (p.eyebrow ? `<p class="mb-4 inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary" ${ctx.e("eyebrow")}>${esc(p.eyebrow)}</p>` : "") +
        `<h1 class="font-heading text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl" ${ctx.e("heading")}>${esc(p.heading)}</h1>` +
        (p.subheading ? `<p class="mt-6 text-lg leading-relaxed text-muted sm:text-xl" ${ctx.e("subheading")}>${esc(p.subheading)}</p>` : "") +
        (p.primaryLabel || p.secondaryLabel
          ? `<div class="${cx("mt-8 flex flex-wrap gap-3", p.variant === "centered" && "justify-center")}">${btn(ctx, p.primaryLabel, p.primaryHref, "primary", false, "primaryLabel", "lg")}${btn(ctx, p.secondaryLabel, p.secondaryHref, "secondary", false, "secondaryLabel", "lg")}</div>`
          : "");
      const img = p.image ? `<img src="${esc(imgSrc(p.image, 1000, 700))}" alt="${esc(p.imageAlt)}" class="w-full rounded-theme border border-line object-cover shadow-2xl">` : "";
      const body =
        p.variant === "split"
          ? `<div class="grid items-center gap-12 md:grid-cols-2"><div>${text}</div>${img ? `<div>${img}</div>` : ""}</div>`
          : `<div class="mx-auto max-w-3xl text-center">${text}</div>${img ? `<div class="mx-auto mt-14 max-w-5xl">${img}</div>` : ""}`;
      return section(p, mesh(p.mesh, false) + `<div class="relative">${body}</div>`, { cls: cx(pick(SIZE, p.size), "relative isolate overflow-hidden") });
    },
  }),

  defineComponent({
    type: "hero-split-glow",
    label: "Split hero with glow",
    category: "hero",
    level: "section",
    description: "Text left, image right — the image sits on a glowing gradient panel with soft blobs behind.",
    aiHint: "Great for product heroes. The glow draws attention to the screenshot/image.",
    props: {
      ...sectionProps("default", "lg"),
      size: f.select("Height", Object.keys(SIZE), "lg"),
      reverse: f.bool("Image on left", false),
      eyebrow: f.text("Eyebrow", "", { max: 60, optional: true }),
      heading: f.text("Heading", "Your product, beautifully presented", { max: 100 }),
      subheading: f.area("Subheading", "One or two sentences that explain the core value.", { max: 260, optional: true }),
      primaryLabel: f.text("Primary button", "Try it free", { max: 30, optional: true }),
      primaryHref: f.url("Primary link", "#contact", { optional: true }),
      secondaryLabel: f.text("Secondary button", "", { max: 30, optional: true }),
      secondaryHref: f.url("Secondary link", "#features", { optional: true }),
      image: f.image("Image", "placeholder:Product screenshot", { optional: true }),
      imageAlt: f.text("Image alt text", "Product screenshot", { max: 120, optional: true }),
    },
    resize: { height: true, heightMode: "min" },
    render: (p, ctx) => {
      const text =
        (p.eyebrow ? `<p class="mb-4 inline-flex rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary" ${ctx.e("eyebrow")}>${esc(p.eyebrow)}</p>` : "") +
        `<h1 class="font-heading text-4xl font-bold tracking-tight sm:text-5xl" ${ctx.e("heading")}>${esc(p.heading)}</h1>` +
        (p.subheading ? `<p class="mt-6 text-lg leading-relaxed text-muted sm:text-xl" ${ctx.e("subheading")}>${esc(p.subheading)}</p>` : "") +
        (p.primaryLabel || p.secondaryLabel
          ? `<div class="mt-8 flex flex-wrap gap-3">${btn(ctx, p.primaryLabel, p.primaryHref, "primary", false, "primaryLabel", "lg")}${btn(ctx, p.secondaryLabel, p.secondaryHref, "secondary", false, "secondaryLabel", "lg")}</div>`
          : "");
      const panel = p.image
        ? `<img src="${esc(imgSrc(p.image, 1100, 750))}" alt="${esc(p.imageAlt)}" class="relative w-full rounded-theme object-cover">`
        : `<div class="flex aspect-[3/2] w-full items-center justify-center rounded-theme bg-gradient-to-br from-primary/20 to-accent/20 text-primary">${icon("image", "h-12 w-12")}</div>`;
      return section(
        p,
        mesh("two", false) +
          `<div class="relative grid items-center gap-12 md:grid-cols-2">` +
          `<div class="${cx(p.reverse && "md:order-2")}">${text}</div>` +
          `<div class="${cx("relative", p.reverse && "md:order-1")}"><div class="absolute -inset-6 rounded-3xl bg-gradient-to-br from-primary/30 to-accent/30 blur-2xl" aria-hidden="true"></div><div class="relative overflow-hidden rounded-theme border border-line p-2 shadow-2xl ${glow(false)}">${panel}</div></div></div>`,
        { cls: cx(pick(SIZE, p.size), "relative isolate overflow-hidden") },
      );
    },
  }),
];

void header;
void bgClass;
