import { defineComponent, f } from "../fields";
import { icon } from "../icons";
import { arr, cx, esc, imgSrc, pick } from "../util";
import {
  btn,
  gradCard,
  gradH,
  gradientClass,
  gradientText,
  gradBtn,
  gradIcon,
  glow,
  header,
  headerProps,
  isDark,
  mesh,
  muted,
  section,
  sectionProps,
  shineCard,
} from "./_shared";

const GRAD_OPTIONS = ["primary-accent", "primary-violet", "violet-pink", "cyan-blue", "emerald-teal", "sunset", "gold", "midnight", "candy"] as const;
const MESH_OPTIONS = ["glow", "two", "corners", "stripes"] as const;

export const effectsComponents = [
  defineComponent({
    type: "gradient-hero",
    label: "Gradient hero",
    category: "effects",
    level: "section",
    description: "Full-bleed hero on a gradient background with decorative blobs, optional gradient-painted headline and a glowing button.",
    aiHint: 'Use for bold landing pages. "gradient" paints the whole section; meshes add depth. Keep heading short so the gradient text stays readable.',
    props: {
      gradient: f.select("Gradient", GRAD_OPTIONS, "primary-accent", { ai: "background gradient of the whole section" }),
      mesh: f.select("Decorative mesh", MESH_OPTIONS, "glow", { optional: true, ai: "blurred color blobs behind the content" }),
      variant: f.select("Layout", ["centered", "split"], "centered"),
      size: f.select("Height", ["md", "lg", "xl"], "lg"),
      eyebrow: f.text("Eyebrow", "New", { max: 60, optional: true }),
      heading: f.text("Heading", "Design without limits", { max: 100 }),
      gradientText: f.bool("Gradient headline", true, { ai: "paint the headline with a contrasting gradient" }),
      subheading: f.area("Subheading", "A short, bold sentence that sells the product.", { max: 260, optional: true }),
      primaryLabel: f.text("Primary button", "Start free", { max: 30, optional: true }),
      primaryHref: f.url("Primary link", "#contact", { optional: true }),
      secondaryLabel: f.text("Secondary button", "See how it works", { max: 30, optional: true }),
      secondaryHref: f.url("Secondary link", "#features", { optional: true }),
      image: f.image("Image", "", { optional: true }),
      imageAlt: f.text("Image alt text", "Product preview", { max: 120, optional: true }),
      anchor: f.text("Anchor id", "", { optional: true, max: 40, format: "slug" }),
    },
    resize: { height: true, heightMode: "min" },
    render: (p, ctx) => {
      const size = pick({ md: "py-20 md:py-28", lg: "py-24 md:py-36", xl: "py-32 md:py-48" }, p.size);
      const headCls = p.gradientText ? `font-heading text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl ${gradientText("midnight")}` : "font-heading text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl";
      const eyebrow = p.eyebrow
        ? `<p class="mb-4 inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur" ${ctx.e("eyebrow")}>${esc(p.eyebrow)}</p>`
        : "";
      const text =
        eyebrow +
        `<h1 class="${headCls}" ${ctx.e("heading")}>${esc(p.heading)}</h1>` +
        (p.subheading ? `<p class="mt-6 text-lg leading-relaxed text-white/85 sm:text-xl" ${ctx.e("subheading")}>${esc(p.subheading)}</p>` : "") +
        (p.primaryLabel || p.secondaryLabel
          ? `<div class="mt-8 flex flex-wrap items-center gap-3 ${p.variant === "centered" ? "justify-center" : ""}">` +
            (p.primaryLabel
              ? `<a href="${esc(ctx.href(p.primaryHref))}" class="relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-btn bg-white px-7 py-3.5 text-base font-semibold text-slate-900 shadow-xl transition hover:shadow-2xl ${shineCard()}"><span class="relative z-10" ${ctx.e("primaryLabel")}>${esc(p.primaryLabel)}</span></a>`
              : "") +
            (p.secondaryLabel
              ? `<a href="${esc(ctx.href(p.secondaryHref))}" class="inline-flex items-center justify-center rounded-btn border border-white/40 px-7 py-3.5 text-base font-semibold text-white transition hover:bg-white/10" ${ctx.e("secondaryLabel")}>${esc(p.secondaryLabel)}</a>`
              : "") +
            `</div>`
          : "");
      const inner =
        p.variant === "split"
          ? `<div class="grid items-center gap-12 md:grid-cols-2"><div>${text}</div>${p.image ? `<div><img src="${esc(imgSrc(p.image, 1000, 700))}" alt="${esc(p.imageAlt)}" class="w-full rounded-theme border border-white/20 object-cover shadow-2xl"></div>` : `<div>${mesh("two", true)}</div>`}</div>`
          : `<div class="mx-auto max-w-3xl text-center">${text}</div>${p.image ? `<div class="mx-auto mt-14 max-w-5xl"><img src="${esc(imgSrc(p.image, 1200, 700))}" alt="${esc(p.imageAlt)}" class="w-full rounded-theme border border-white/20 object-cover shadow-2xl"></div>` : ""}`;
      return (
        `<section${p.anchor ? ` id="${esc(p.anchor)}"` : ""} class="relative isolate overflow-hidden ${gradientClass(p.gradient)} ${size}">` +
        mesh(p.mesh, true) +
        `<div class="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">${inner}</div></section>`
      );
    },
  }),

  defineComponent({
    type: "gradient-features",
    label: "Gradient features",
    category: "effects",
    level: "section",
    description: "Feature grid where every icon sits on a glowing gradient tile. Works on light or dark backgrounds.",
    aiHint: 'Pair with "gradient-hero" or a plain hero. 3-6 items; icons come from the icon list.',
    props: {
      ...sectionProps(),
      ...headerProps({ eyebrow: "Features", heading: "Superpowers, included", sub: "Every plan ships with these." }),
      gradient: f.select("Icon gradient", GRAD_OPTIONS, "primary-accent"),
      glow: f.bool("Glowing tiles", true),
      columns: f.select("Columns", ["2", "3", "4"], "3"),
      items: f.list(
        "Items",
        { icon: f.icon("Icon", "sparkles"), title: f.text("Title", "Feature", { max: 60 }), text: f.area("Text", "Short description.", { max: 200 }) },
        [
          { icon: "sparkles", title: "Delightful by default", text: "Every detail is polished so your site feels premium." },
          { icon: "zap", title: "Instant everywhere", text: "Pages load fast on every device and connection." },
          { icon: "shield", title: "Safe and secure", text: "Your content is encrypted and backed up continuously." },
        ],
        { min: 1, max: 9 },
      ),
    },
    render: (p, ctx) => {
      const dark = isDark(p);
      const cols = pick({ "2": "sm:grid-cols-2", "3": "sm:grid-cols-2 lg:grid-cols-3", "4": "sm:grid-cols-2 lg:grid-cols-4" }, p.columns);
      const items = arr<any>(p.items)
        .map((it, i) => {
          const tile = p.glow ? gradIcon(it.icon, p.gradient, dark) : `<div class="${cx("inline-flex shrink-0 items-center justify-center rounded-theme", gradientClass(p.gradient), "h-12 w-12 text-white")}">${icon(it.icon, "h-6 w-6")}</div>`;
          return (
            `<div class="relative flex flex-col gap-4 rounded-theme border ${dark ? "border-white/15 bg-white/5 p-6 backdrop-blur" : "border-line bg-surface p-6"} transition hover:-translate-y-1 hover:shadow-xl">` +
            tile +
            `<div><h3 class="text-lg font-semibold" ${ctx.e(`items.${i}.title`)}>${esc(it.title)}</h3>` +
            `<p class="${cx("mt-2", muted(dark))}" ${ctx.e(`items.${i}.text`)}>${esc(it.text)}</p></div></div>`
          );
        })
        .join("");
      return section(p, `${header(p, ctx, dark)}<div class="grid grid-cols-1 gap-6 ${cols}">${items}</div>`);
    },
  }),

  defineComponent({
    type: "gradient-cta",
    label: "Gradient call to action",
    category: "effects",
    level: "section",
    description: "Big conversion banner on a gradient with mesh blobs and a shiny primary button.",
    aiHint: "Place near the bottom, before the footer. Keep it to one heading, one sentence and two buttons.",
    props: {
      gradient: f.select("Gradient", GRAD_OPTIONS, "sunset"),
      mesh: f.select("Decorative mesh", MESH_OPTIONS, "two", { optional: true }),
      heading: f.text("Heading", "Ready to shine?", { max: 100 }),
      text: f.area("Text", "Join thousands of makers shipping beautiful sites every day.", { max: 240, optional: true }),
      primaryLabel: f.text("Primary button", "Get started", { max: 30, optional: true }),
      primaryHref: f.url("Primary link", "#contact", { optional: true }),
      secondaryLabel: f.text("Secondary button", "Contact us", { max: 30, optional: true }),
      secondaryHref: f.url("Secondary link", "#contact", { optional: true }),
      anchor: f.text("Anchor id", "", { optional: true, max: 40, format: "slug" }),
    },
    render: (p, ctx) => {
      const buttons =
        (p.primaryLabel
          ? `<a href="${esc(ctx.href(p.primaryHref))}" class="relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-btn bg-white px-7 py-3.5 text-base font-semibold text-slate-900 shadow-xl transition hover:shadow-2xl ${shineCard()}"><span class="relative z-10" ${ctx.e("primaryLabel")}>${esc(p.primaryLabel)}</span></a>`
          : "") +
        (p.secondaryLabel
          ? `<a href="${esc(ctx.href(p.secondaryHref))}" class="inline-flex items-center justify-center rounded-btn border border-white/40 px-7 py-3.5 text-base font-semibold text-white transition hover:bg-white/10" ${ctx.e("secondaryLabel")}>${esc(p.secondaryLabel)}</a>`
          : "");
      return (
        `<section${p.anchor ? ` id="${esc(p.anchor)}"` : ""} class="relative isolate overflow-hidden ${gradientClass(p.gradient)} py-20 md:py-28">` +
        mesh(p.mesh, true) +
        `<div class="relative mx-auto max-w-3xl px-4 text-center sm:px-6">` +
        `<h2 class="font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl" ${ctx.e("heading")}>${esc(p.heading)}</h2>` +
        (p.text ? `<p class="mt-4 text-lg text-white/85" ${ctx.e("text")}>${esc(p.text)}</p>` : "") +
        (buttons ? `<div class="mt-8 flex flex-wrap justify-center gap-3">${buttons}</div>` : "") +
        `</div></section>`
      );
    },
  }),

  defineComponent({
    type: "gradient-banner",
    label: "Gradient strip",
    category: "effects",
    level: "section",
    description: "Slim promotional strip on a gradient: message, optional coupon code and button.",
    aiHint: "Use above the footer or between sections as a punchy announcement.",
    props: {
      gradient: f.select("Gradient", GRAD_OPTIONS, "candy"),
      heading: f.text("Message", "Summer drop — 30% off everything", { max: 100 }),
      code: f.text("Coupon code", "", { max: 20, optional: true }),
      ctaLabel: f.text("Button label", "Shop now", { max: 30, optional: true }),
      ctaHref: f.url("Button link", "#", { optional: true }),
    },
    render: (p, ctx) =>
      `<div class="relative isolate overflow-hidden ${gradientClass(p.gradient)} px-4 py-6 sm:px-6">` +
      `<div class="relative mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">` +
      `<p class="font-heading text-xl font-bold text-white sm:text-2xl" ${ctx.e("heading")}>${esc(p.heading)}</p>` +
      `<div class="flex flex-wrap items-center justify-center gap-3">` +
      (p.code ? `<span class="rounded-theme border-2 border-dashed border-white/70 px-4 py-2 font-mono text-sm font-bold tracking-widest text-white" ${ctx.e("code")}>${esc(p.code)}</span>` : "") +
      (p.ctaLabel ? `<a href="${esc(ctx.href(p.ctaHref))}" class="relative inline-flex items-center justify-center overflow-hidden rounded-btn bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 shadow transition hover:shadow-lg ${shineCard()}"><span class="relative z-10" ${ctx.e("ctaLabel")}>${esc(p.ctaLabel)}</span></a>` : "") +
      `</div></div></div>`,
  }),

  defineComponent({
    type: "glow-stats",
    label: "Glowing stats",
    category: "effects",
    level: "section",
    description: "Key numbers on glassy cards with a soft glow, best on a dark background.",
    aiHint: "2-4 items. Works great right after a gradient hero.",
    props: {
      ...sectionProps("dark", "lg"),
      ...headerProps({ eyebrow: "", heading: "", sub: "", optionalHeading: true }),
      gradient: f.select("Glow gradient", GRAD_OPTIONS, "primary-accent"),
      items: f.list(
        "Stats",
        { value: f.text("Value", "10k+", { max: 14 }), label: f.text("Label", "Happy customers", { max: 50 }) },
        [
          { value: "12k+", label: "Active teams" },
          { value: "99.9%", label: "Uptime" },
          { value: "4.9/5", label: "Average rating" },
          { value: "30s", label: "Setup time" },
        ],
        { min: 1, max: 4 },
      ),
    },
    render: (p, ctx) => {
      const cols = pick({ 1: "grid-cols-1", 2: "grid-cols-2", 3: "grid-cols-1 sm:grid-cols-3", 4: "grid-cols-2 lg:grid-cols-4" }, Math.max(1, Math.min(4, arr(p.items).length)));
      const cells = arr<any>(p.items)
        .map(
          (it, i) =>
            `<div class="relative overflow-hidden rounded-theme border border-white/15 bg-white/5 p-6 text-center backdrop-blur ${glow(true)}">` +
            `<div class="pointer-events-none absolute inset-x-0 top-0 h-1 ${gradientClass(p.gradient)}" aria-hidden="true"></div>` +
            `<p class="font-heading text-4xl font-bold tracking-tight text-white sm:text-5xl" ${ctx.e(`items.${i}.value`)}>${esc(it.value)}</p>` +
            `<p class="mt-2 text-sm font-medium text-white/70" ${ctx.e(`items.${i}.label`)}>${esc(it.label)}</p></div>`,
        )
        .join("");
      return section(p, `${header(p, ctx, true)}<div class="grid gap-6 ${cols}">${cells}</div>`);
    },
  }),

  defineComponent({
    type: "marquee",
    label: "Scrolling marquee",
    category: "effects",
    level: "section",
    description: "Infinitely scrolling row of words, logos or names. Pauses on hover.",
    aiHint: "Use for partner names, tech stacks or keywords. 4-10 short items work best.",
    props: {
      ...sectionProps("surface", "md"),
      heading: f.text("Heading", "", { max: 80, optional: true }),
      speed: f.select("Speed", ["slow", "normal", "fast"], "normal"),
      items: f.strs("Items", ["Northwind", "Lumo", "Bloom", "Vertex", "Helio", "Orbit"], { max: 10, maxItem: 40 }),
    },
    render: (p, ctx) => {
      const items = arr<string>(p.items);
      const speed = pick({ slow: "60s", normal: "32s", fast: "18s" }, p.speed);
      const run = items
        .map((t, i) => `<span class="mx-8 font-heading text-2xl font-bold opacity-40 sm:text-3xl" ${ctx.e(`items.${i}`)}>${esc(t)}</span>`)
        .join("");
      return section(
        p,
        (p.heading ? `<p class="mb-6 text-center text-sm font-medium text-muted" ${ctx.e("heading")}>${esc(p.heading)}</p>` : "") +
          `<div class="cms-marquee overflow-hidden" aria-hidden="false"><div class="cms-marquee-track" style="animation-duration:${speed}">${run}${run}</div></div>`,
      );
    },
  }),

  defineComponent({
    type: "gradient-split",
    label: "Gradient feature split",
    category: "effects",
    level: "section",
    description: "Text beside an image that sits on a glowing gradient panel.",
    aiHint: "Alternate with a plain feature-split for rhythm. Image optional; without one a gradient panel is shown.",
    props: {
      ...sectionProps(),
      reverse: f.bool("Image on left", false),
      gradient: f.select("Panel gradient", GRAD_OPTIONS, "primary-accent"),
      eyebrow: f.text("Eyebrow", "Highlight", { max: 60, optional: true }),
      heading: f.text("Heading", "A feature worth showing off", { max: 120 }),
      text: f.area("Text", "Explain what makes this special in two or three benefit-focused sentences.", { max: 600 }),
      ctaLabel: f.text("Button label", "", { max: 30, optional: true }),
      ctaHref: f.url("Button link", "#", { optional: true }),
      image: f.image("Image", "placeholder:Product highlight", { optional: true }),
      imageAlt: f.text("Image alt text", "Feature image", { max: 120, optional: true }),
    },
    render: (p, ctx) => {
      const dark = isDark(p);
      const text =
        (p.eyebrow ? `<p class="mb-3 text-sm font-semibold uppercase tracking-wider ${dark ? "opacity-80" : "text-primary"}" ${ctx.e("eyebrow")}>${esc(p.eyebrow)}</p>` : "") +
        `<h2 class="font-heading text-3xl font-bold tracking-tight sm:text-4xl" ${ctx.e("heading")}>${esc(p.heading)}</h2>` +
        `<p class="${cx("mt-4 text-lg leading-relaxed", muted(dark))}" ${ctx.e("text")}>${esc(p.text)}</p>` +
        (p.ctaLabel ? `<div class="mt-8">${btn(ctx, p.ctaLabel, p.ctaHref, "primary", dark, "ctaLabel", "md")}</div>` : "");
      const panel = p.image
        ? `<img src="${esc(imgSrc(p.image, 1000, 750))}" alt="${esc(p.imageAlt)}" loading="lazy" class="relative w-full rounded-theme object-cover">`
        : `<div class="flex aspect-[4/3] w-full items-center justify-center">${icon("sparkles", "h-16 w-16 text-white/70")}</div>`;
      return section(
        p,
        `<div class="grid items-center gap-12 md:grid-cols-2 lg:gap-16"><div class="${cx(p.reverse && "md:order-2")}">${text}</div>` +
          `<div class="${cx("relative", p.reverse && "md:order-1")}"><div class="absolute -inset-4 rounded-3xl ${gradientClass(p.gradient)} opacity-30 blur-2xl" aria-hidden="true"></div><div class="relative overflow-hidden rounded-theme ${gradientClass(p.gradient)} p-1.5 shadow-2xl">${panel}</div></div></div>`,
      );
    },
  }),

  defineComponent({
    type: "gradient-testimonials",
    label: "Gradient testimonials",
    category: "effects",
    level: "section",
    description: "Customer quotes on glassy cards with a gradient top edge and glow, on a dark or gradient background.",
    aiHint: "2-3 quotes. Best on bg dark or right after a gradient section.",
    props: {
      ...sectionProps("dark", "lg"),
      ...headerProps({ eyebrow: "Testimonials", heading: "People are talking", sub: "" }),
      gradient: f.select("Card accent", GRAD_OPTIONS, "violet-pink"),
      items: f.list(
        "Testimonials",
        {
          quote: f.area("Quote", "Absolutely stunning results. Worth every penny.", { max: 300 }),
          name: f.text("Name", "Jane Doe", { max: 50 }),
          role: f.text("Role", "CEO, Company", { max: 60, optional: true }),
        },
        [
          { quote: "The redesign paid for itself in a month. Conversions are up and the site finally feels like us.", name: "Sara Lindqvist", role: "Founder, Northwind" },
          { quote: "Fast, beautiful and effortless to edit. I shipped our whole marketing site in a weekend.", name: "Mikko Aalto", role: "Product lead, Lumo" },
        ],
        { min: 1, max: 6 },
      ),
    },
    render: (p, ctx) => {
      const cards = arr<any>(p.items)
        .map(
          (it, i) =>
            `<figure class="relative overflow-hidden rounded-theme border border-white/15 bg-white/5 p-6 backdrop-blur ${glow(true)}">` +
            `<div class="pointer-events-none absolute inset-x-0 top-0 h-1 ${gradientClass(p.gradient)}" aria-hidden="true"></div>` +
            `<blockquote class="leading-relaxed text-white/90" ${ctx.e(`items.${i}.quote`)}>“${esc(it.quote)}”</blockquote>` +
            `<figcaption class="mt-5 flex items-center gap-3"><span class="flex h-10 w-10 items-center justify-center rounded-full ${gradientClass(p.gradient)} text-sm font-bold text-white">${esc(String(it.name || "?").trim().charAt(0).toUpperCase())}</span>` +
            `<span class="text-left"><span class="block text-sm font-semibold text-white" ${ctx.e(`items.${i}.name`)}>${esc(it.name)}</span>${it.role ? `<span class="block text-sm text-white/60" ${ctx.e(`items.${i}.role`)}>${esc(it.role)}</span>` : ""}</span></figcaption></figure>`,
        )
        .join("");
      const cols = arr(p.items).length >= 3 ? "md:grid-cols-3" : arr(p.items).length === 2 ? "md:grid-cols-2" : "";
      return section(p, `${header(p, ctx, true)}<div class="grid grid-cols-1 gap-6 ${cols}">${cards}</div>`);
    },
  }),

  defineComponent({
    type: "gradient-pricing",
    label: "Gradient pricing",
    category: "effects",
    level: "section",
    description: "Pricing plans where the highlighted plan gets a gradient border glow and gradient button.",
    aiHint: "1-3 plans. Mark exactly one as highlighted for the gradient treatment.",
    props: {
      ...sectionProps(),
      ...headerProps({ eyebrow: "Pricing", heading: "Plans that scale with you", sub: "" }),
      gradient: f.select("Highlight gradient", GRAD_OPTIONS, "primary-accent"),
      plans: f.list(
        "Plans",
        {
          name: f.text("Name", "Starter", { max: 30 }),
          price: f.text("Price", "$19", { max: 20 }),
          period: f.text("Period", "/month", { max: 20, optional: true }),
          description: f.text("Description", "For individuals.", { max: 100, optional: true }),
          features: f.strs("Features", ["Feature one", "Feature two"], { max: 8, maxItem: 80 }),
          ctaLabel: f.text("Button label", "Choose plan", { max: 30 }),
          ctaHref: f.url("Button link", "#contact"),
          highlighted: f.bool("Highlighted", false),
          badge: f.text("Badge", "", { max: 20, optional: true }),
        },
        [
          { name: "Starter", price: "$0", period: "/month", description: "For trying things out.", features: ["1 project", "Community support"], ctaLabel: "Start free", ctaHref: "#contact", highlighted: false, badge: "" },
          { name: "Pro", price: "$29", period: "/month", description: "For growing teams.", features: ["Unlimited projects", "Priority support", "Custom domain"], ctaLabel: "Get Pro", ctaHref: "#contact", highlighted: true, badge: "Most popular" },
        ],
        { min: 1, max: 3 },
      ),
    },
    render: (p, ctx) => {
      const plans = arr<any>(p.plans);
      const cards = plans
        .map((pl, i) => {
          const hl = !!pl.highlighted;
          const body =
            (pl.badge ? `<span class="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full ${gradientClass(p.gradient)} px-3 py-1 text-xs font-semibold text-white" ${ctx.e(`plans.${i}.badge`)}>${esc(pl.badge)}</span>` : "") +
            `<h3 class="text-lg font-semibold" ${ctx.e(`plans.${i}.name`)}>${esc(pl.name)}</h3>` +
            (pl.description ? `<p class="mt-1 text-sm text-muted" ${ctx.e(`plans.${i}.description`)}>${esc(pl.description)}</p>` : "") +
            `<p class="mt-6 flex items-baseline gap-1"><span class="font-heading text-4xl font-bold" ${ctx.e(`plans.${i}.price`)}>${esc(pl.price)}</span>${pl.period ? `<span class="text-sm text-muted" ${ctx.e(`plans.${i}.period`)}>${esc(pl.period)}</span>` : ""}</p>` +
            `<ul class="mt-6 flex-1 space-y-3 text-sm">${arr<string>(pl.features).map((ft, j) => `<li class="flex items-start gap-3"><span class="mt-0.5 shrink-0 text-primary">${icon("check", "h-4 w-4")}</span><span ${ctx.e(`plans.${i}.features.${j}`)}>${esc(ft)}</span></li>`).join("")}</ul>` +
            `<div class="mt-8">${hl ? gradBtn(ctx, pl.ctaLabel, pl.ctaHref, p.gradient, `plans.${i}.ctaLabel`, { full: true }) : btn(ctx, pl.ctaLabel, pl.ctaHref, "outline", false, `plans.${i}.ctaLabel`, "md", { full: true })}</div>`;
          return hl
            ? `<div class="relative rounded-theme ${gradientClass(p.gradient)} p-[2px] ${glow(false)}"><div class="relative flex h-full flex-col rounded-theme bg-bg p-8">${body}</div></div>`
            : `<div class="relative flex flex-col rounded-theme border border-line bg-bg p-8 shadow-sm">${body}</div>`;
        })
        .join("");
      const cols = plans.length === 1 ? "max-w-md mx-auto" : plans.length === 2 ? "md:grid-cols-2 max-w-4xl mx-auto" : "lg:grid-cols-3";
      return section(p, `${header(p, ctx, isDark(p))}<div class="grid grid-cols-1 items-stretch gap-8 ${cols}">${cards}</div>`);
    },
  }),

  defineComponent({
    type: "gradient-steps",
    label: "Gradient steps",
    category: "effects",
    level: "section",
    description: "Numbered process steps with glowing gradient number badges connected by a line.",
    aiHint: "2-4 steps. Great under a hero for how-it-works.",
    props: {
      ...sectionProps(),
      ...headerProps({ eyebrow: "How it works", heading: "Three steps to launch", sub: "" }),
      gradient: f.select("Badge gradient", GRAD_OPTIONS, "cyan-blue"),
      items: f.list(
        "Steps",
        { title: f.text("Title", "Step", { max: 60 }), text: f.area("Text", "Describe this step.", { max: 200 }) },
        [
          { title: "Pick a style", text: "Choose the look that fits your brand." },
          { title: "Add your content", text: "Drag components in and write your copy." },
          { title: "Publish", text: "Go live on your own domain in one click." },
        ],
        { min: 2, max: 4 },
      ),
    },
    render: (p, ctx) => {
      const steps = arr<any>(p.items);
      const items = steps
        .map(
          (it, i) =>
            `<li class="relative flex flex-col items-center gap-4 text-center">` +
            (i < steps.length - 1 ? `<span class="absolute left-1/2 top-6 hidden h-0.5 w-full ${gradH(p.gradient)} opacity-40 md:block" aria-hidden="true"></span>` : "") +
            `<span class="relative z-10 flex h-12 w-12 items-center justify-center rounded-full ${gradientClass(p.gradient)} text-lg font-bold text-white ${glow(false)}">${i + 1}</span>` +
            `<div><h3 class="text-lg font-semibold" ${ctx.e(`items.${i}.title`)}>${esc(it.title)}</h3><p class="mt-2 text-muted" ${ctx.e(`items.${i}.text`)}>${esc(it.text)}</p></div></li>`,
        )
        .join("");
      const cols = steps.length >= 4 ? "md:grid-cols-4" : steps.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2";
      return section(p, `${header(p, ctx, isDark(p))}<ol class="grid grid-cols-1 gap-10 ${cols}">${items}</ol>`);
    },
  }),

  defineComponent({
    type: "gradient-team",
    label: "Gradient team",
    category: "effects",
    level: "section",
    description: "Team cards with a gradient ring around each photo and role text on a gradient.",
    aiHint: "2-4 members. Photos optional; initials are used when missing.",
    props: {
      ...sectionProps("surface", "lg"),
      ...headerProps({ eyebrow: "Our team", heading: "The humans behind the magic", sub: "" }),
      gradient: f.select("Ring gradient", GRAD_OPTIONS, "sunset"),
      members: f.list(
        "Members",
        {
          name: f.text("Name", "Alex Morgan", { max: 50 }),
          role: f.text("Role", "Founder", { max: 50 }),
          image: f.image("Photo", "", { optional: true }),
        },
        [
          { name: "Alex Morgan", role: "Founder & CEO", image: "placeholder:Alex" },
          { name: "Priya Nair", role: "Head of Design", image: "placeholder:Priya" },
          { name: "Jonas Weber", role: "Lead Engineer", image: "placeholder:Jonas" },
        ],
        { min: 1, max: 8 },
      ),
    },
    render: (p, ctx) => {
      const members = arr<any>(p.members)
        .map(
          (m, i) =>
            `<div class="text-center"><div class="mx-auto mb-4 w-fit rounded-full ${gradientClass(p.gradient)} p-1 ${glow(false)}">` +
            (m.image
              ? `<img src="${esc(imgSrc(m.image, 320, 320))}" alt="${esc(m.name)}" loading="lazy" class="h-32 w-32 rounded-full object-cover">`
              : `<span class="flex h-32 w-32 items-center justify-center rounded-full bg-bg text-3xl font-bold text-fg">${esc(String(m.name || "?").trim().charAt(0).toUpperCase())}</span>`) +
            `</div><h3 class="text-lg font-semibold" ${ctx.e(`members.${i}.name`)}>${esc(m.name)}</h3><p class="text-sm font-medium ${gradientText(p.gradient)}" ${ctx.e(`members.${i}.role`)}>${esc(m.role)}</p></div>`,
        )
        .join("");
      const cols = arr(p.members).length >= 4 ? "sm:grid-cols-2 lg:grid-cols-4" : arr(p.members).length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2 max-w-2xl mx-auto";
      return section(p, `${header(p, ctx, isDark(p))}<div class="grid grid-cols-1 gap-10 ${cols}">${members}</div>`);
    },
  }),

  defineComponent({
    type: "gradient-faq",
    label: "Gradient FAQ",
    category: "effects",
    level: "section",
    description: "Accordion FAQ where each open question gets a gradient left border and tinted background.",
    aiHint: "3-6 questions. Pure CSS accordion, no JavaScript.",
    props: {
      ...sectionProps(),
      ...headerProps({ eyebrow: "FAQ", heading: "Questions, answered", sub: "" }),
      gradient: f.select("Accent gradient", GRAD_OPTIONS, "emerald-teal"),
      items: f.list(
        "Questions",
        { question: f.text("Question", "Question?", { max: 140 }), answer: f.area("Answer", "Answer.", { max: 600 }) },
        [
          { question: "Is this really no-code?", answer: "Yes. Everything is drag and drop — no code required at any point." },
          { question: "Can I export my site?", answer: "Any time. Export produces clean, standalone HTML you can host anywhere." },
          { question: "What happens when I cancel?", answer: "Your site stays online for 30 days and you can export it before then." },
        ],
        { min: 1, max: 10 },
      ),
    },
    render: (p, ctx) => {
      const open = ctx.mode === "edit" ? " open" : "";
      const items = arr<any>(p.items)
        .map(
          (it, i) =>
            `<details${open} class="group rounded-theme border border-line bg-surface p-5 transition open:border-primary/40 open:shadow-lg open:ring-1 open:ring-primary/20">` +
            `<summary class="flex cursor-pointer list-none items-center justify-between gap-4 text-left font-semibold"><span class="flex items-center gap-3"><span class="h-8 w-1 shrink-0 rounded-full ${gradientClass(p.gradient)}" aria-hidden="true"></span><span ${ctx.e(`items.${i}.question`)}>${esc(it.question)}</span></span><span class="shrink-0 transition group-open:rotate-180">${icon("chevron-down", "h-5 w-5")}</span></summary>` +
            `<p class="mt-3 leading-relaxed text-muted" ${ctx.e(`items.${i}.answer`)}>${esc(it.answer)}</p></details>`,
        )
        .join("");
      return section(p, `${header(p, ctx, isDark(p))}<div class="mx-auto max-w-3xl space-y-4">${items}</div>`);
    },
  }),

  defineComponent({
    type: "glass-card",
    label: "Glass card",
    category: "effects",
    level: "block",
    accepts: "blocks",
    description: "Frosted-glass card (blur + translucent bg). Put blocks inside; looks best on colorful or dark backgrounds.",
    aiHint: "Wrap a heading, text and a button inside for a glassy panel. Place on gradient or image backgrounds.",
    props: {
      tint: f.select("Tint", ["light", "dark", "color"], "light"),
      blur: f.select("Blur", ["soft", "medium", "strong"], "medium"),
      border: f.bool("Border", true),
      glow: f.bool("Glow", false),
    },
    resize: { width: true, height: true, heightMode: "min" },
    render: (p, ctx) => {
      const blur = pick({ soft: "backdrop-blur-sm", medium: "backdrop-blur-md", strong: "backdrop-blur-xl" }, p.blur);
      const tint = p.tint === "dark" ? "bg-black/30 text-white" : p.tint === "color" ? "bg-primary/20 text-fg" : "bg-white/60 text-fg";
      return `<div class="${cx("rounded-theme p-6", blur, tint, p.border && "border border-white/30", p.glow && glow(false))}">${ctx.children}</div>`;
    },
  }),

  defineComponent({
    type: "neon-card",
    label: "Neon card",
    category: "effects",
    level: "block",
    accepts: "blocks",
    description: "Dark card with a glowing neon border and hover lift. Put blocks inside.",
    aiHint: "Best on dark backgrounds. Great for pricing highlights or feature spotlights.",
    props: {
      color: f.select("Neon color", ["indigo", "cyan", "pink", "lime", "amber"], "indigo"),
      lift: f.bool("Hover lift", true),
    },
    resize: { width: true, height: true, heightMode: "min" },
    render: (p, ctx) => {
      const neon: Record<string, string> = {
        indigo: "border-indigo-400/60 shadow-[0_0_25px_-5px_rgba(99,102,241,0.5)] hover:shadow-[0_0_40px_-5px_rgba(99,102,241,0.7)]",
        cyan: "border-cyan-400/60 shadow-[0_0_25px_-5px_rgba(34,211,238,0.5)] hover:shadow-[0_0_40px_-5px_rgba(34,211,238,0.7)]",
        pink: "border-pink-400/60 shadow-[0_0_25px_-5px_rgba(236,72,153,0.5)] hover:shadow-[0_0_40px_-5px_rgba(236,72,153,0.7)]",
        lime: "border-lime-400/60 shadow-[0_0_25px_-5px_rgba(163,230,53,0.5)] hover:shadow-[0_0_40px_-5px_rgba(163,230,53,0.7)]",
        amber: "border-amber-400/60 shadow-[0_0_25px_-5px_rgba(251,191,36,0.5)] hover:shadow-[0_0_40px_-5px_rgba(251,191,36,0.7)]",
      };
      return `<div class="${cx("rounded-theme border-2 bg-slate-900/90 p-6 text-white transition", pick(neon, p.color), p.lift && "hover:-translate-y-1")}">${ctx.children}</div>`;
    },
  }),

  defineComponent({
    type: "gradient-border-card",
    label: "Gradient border card",
    category: "effects",
    level: "block",
    accepts: "blocks",
    description: "Card whose border is painted with a gradient. Put blocks inside.",
    aiHint: "Use for standout panels: testimonials, pricing callouts, announcements.",
    props: {
      gradient: f.select("Border gradient", GRAD_OPTIONS, "primary-accent"),
      padding: f.select("Padding", ["sm", "md", "lg"], "md"),
    },
    resize: { width: true, height: true, heightMode: "min" },
    render: (p, ctx) => gradCard(p.gradient, pick({ sm: "p-4", md: "p-6", lg: "p-8" }, p.padding), ctx.children),
  }),

  defineComponent({
    type: "shine-button",
    label: "Shine button",
    category: "effects",
    level: "block",
    description: "Button with an animated sheen sweeping across it. Use for primary CTAs.",
    aiHint: "One per section is enough; it draws the eye.",
    props: {
      label: f.text("Label", "Get started", { max: 40 }),
      href: f.url("Link", "#contact"),
      gradient: f.select("Gradient", GRAD_OPTIONS, "primary-accent"),
      size: f.select("Size", ["sm", "md", "lg"], "md"),
      align: f.select("Alignment", ["left", "center", "right"], "left"),
    },
    render: (p, ctx) => {
      const size = pick({ sm: "px-4 py-2 text-sm", md: "px-6 py-3 text-base", lg: "px-8 py-4 text-lg" }, p.size);
      const align = pick({ left: "justify-start", center: "justify-center", right: "justify-end" }, p.align);
      if (!p.label) return "";
      return `<div class="flex ${align}"><a href="${esc(ctx.href(p.href))}" class="relative inline-flex items-center justify-center overflow-hidden rounded-btn ${gradientClass(p.gradient)} ${size} font-semibold text-white shadow-lg transition hover:shadow-xl ${shineCard(false)}"><span class="relative z-10" ${ctx.e("label")}>${esc(p.label)}</span></a></div>`;
    },
  }),

  defineComponent({
    type: "sparkle-badge",
    label: "Sparkle badge",
    category: "effects",
    level: "block",
    description: "Pill badge with a gradient fill and optional pulsing glow. Good for announcements.",
    props: {
      label: f.text("Label", "New", { max: 40 }),
      gradient: f.select("Gradient", GRAD_OPTIONS, "violet-pink"),
      pulse: f.bool("Pulsing glow", true),
      align: f.select("Alignment", ["left", "center", "right"], "left"),
    },
    render: (p, ctx) => {
      const align = pick({ left: "justify-start", center: "justify-center", right: "justify-end" }, p.align);
      if (!p.label) return "";
      return `<div class="flex ${align}"><span class="relative inline-flex items-center gap-1.5 rounded-full ${gradientClass(p.gradient)} px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-white ${p.pulse ? `cms-pulse-glow ${glow(false)}` : ""}">${icon("sparkles", "h-3.5 w-3.5")}<span ${ctx.e("label")}>${esc(p.label)}</span></span></div>`;
    },
  }),

  defineComponent({
    type: "gradient-divider",
    label: "Gradient divider",
    category: "effects",
    level: "block",
    description: "Decorative divider: gradient line, faded edges, or a sparkle in the middle.",
    props: {
      variant: f.select("Style", ["line", "fade", "sparkle"], "line"),
      gradient: f.select("Gradient", GRAD_OPTIONS, "primary-accent"),
      spacing: f.select("Spacing", ["sm", "md", "lg"], "md"),
    },
    render: (p) => {
      const sp = pick({ sm: "my-4", md: "my-8", lg: "my-14" }, p.spacing);
      if (p.variant === "sparkle")
        return `<div class="${cx("flex items-center gap-4", sp)}" aria-hidden="true"><span class="h-px flex-1 ${gradH(p.gradient)} opacity-40"></span><span class="text-primary">${icon("sparkles", "h-5 w-5")}</span><span class="h-px flex-1 ${gradH(p.gradient)} opacity-40"></span></div>`;
      if (p.variant === "fade")
        return `<div class="${cx("h-px w-full bg-gradient-to-r from-transparent via-current to-transparent opacity-30", sp)}" aria-hidden="true"></div>`;
      return `<div class="${cx("h-1 w-full rounded-full", gradientClass(p.gradient), sp)}" aria-hidden="true"></div>`;
    },
  }),

  defineComponent({
    type: "floating-shapes",
    label: "Floating shapes",
    category: "effects",
    level: "block",
    description: "Animated floating geometric shapes as a decorative accent. No content, purely visual.",
    aiHint: "Place inside a section with extra spacing, or as the first block of a hero column. Purely decorative.",
    props: {
      variant: f.select("Shapes", ["orbs", "squares", "rings"], "orbs"),
      color: f.select("Color source", ["primary", "accent", "mixed"], "mixed"),
    },
    resize: { height: true, heightMode: "fixed" },
    render: (p) => {
      const from = p.color === "accent" ? "bg-accent/30" : p.color === "primary" ? "bg-primary/30" : "bg-primary/25";
      const to = p.color === "accent" ? "bg-accent/20" : p.color === "primary" ? "bg-primary/20" : "bg-accent/25";
      if (p.variant === "squares")
        return `<div class="relative h-40 w-full" aria-hidden="true"><div class="cms-float absolute left-[10%] top-[20%] h-14 w-14 rotate-12 rounded-xl ${from}"></div><div class="cms-float-slow absolute right-[15%] top-[10%] h-10 w-10 -rotate-6 rounded-lg ${to}" style="animation-delay:1s"></div><div class="cms-float absolute bottom-[15%] left-[45%] h-8 w-8 rotate-45 rounded-md ${from}" style="animation-delay:2s"></div></div>`;
      if (p.variant === "rings")
        return `<div class="relative h-40 w-full" aria-hidden="true"><div class="cms-spin-slow absolute left-[20%] top-[10%] h-24 w-24 rounded-full border-2 border-dashed ${from}"></div><div class="cms-spin-reverse absolute right-[20%] bottom-[10%] h-32 w-32 rounded-full border ${to}"></div></div>`;
      return `<div class="relative h-40 w-full" aria-hidden="true"><div class="cms-float absolute left-[15%] top-[25%] h-16 w-16 rounded-full ${from} blur-sm"></div><div class="cms-float-slow absolute right-[20%] top-[15%] h-10 w-10 rounded-full ${to}" style="animation-delay:1.4s"></div><div class="cms-float absolute bottom-[20%] left-[50%] h-12 w-12 rounded-full ${from}" style="animation-delay:2.4s"></div></div>`;
    },
  }),
];