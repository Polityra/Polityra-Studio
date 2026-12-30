import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getLocale } from "@/lib/i18n/server";
import { localizedHref } from "@/lib/i18n/routes";
import { getDictionary } from "@/lib/i18n/texts";

export default async function NotFound() {
  const locale = await getLocale();
  const { errors, common } = getDictionary(locale);

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-canvas px-6 py-24">

      {/* Animated mountain atmosphere */}
      <div className="ovelora-hero absolute inset-0">
        <div className="ovelora-mountain ovelora-mountain-left" />
        <div className="ovelora-mountain ovelora-mountain-right" />
        <div className="ovelora-valley" />
      </div>

      {/* Soft white overlay for readability */}
      <div className="pointer-events-none absolute inset-0 bg-white/25" />

      {/* Main content */}
      <div className="relative z-10 mx-auto w-full max-w-2xl">

        <div className="rounded-[32px] border border-white/70 bg-white/65 px-7 py-12 text-center shadow-[0_24px_80px_rgba(43,34,168,0.10)] backdrop-blur-2xl sm:px-14 sm:py-16">

          {/* Brand symbol */}
          <div className="mb-9 flex justify-center">
            <div className="flex h-[76px] w-[76px] items-center justify-center rounded-[24px] border border-cobalt-100/80 bg-white/80 shadow-[0_8px_30px_rgba(91,80,255,0.10)]">
              <Image
                src="/img/symbol.png"
                alt="Polityra"
                width={48}
                height={48}
                className="h-11 w-11 object-contain"
                priority
              />
            </div>
          </div>

          {/* Error badge */}
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cobalt-200/70 bg-cobalt-50/80 px-4 py-2">
            <span className="h-1.5 w-1.5 rounded-full bg-cobalt" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-cobalt-700">
              {errors.notFound.badge}
            </span>
          </div>

          {/* Heading */}
          <h1 className="mx-auto max-w-xl text-5xl font-semibold leading-[1.05] tracking-[-0.055em] text-ink sm:text-7xl">
            {errors.notFound.title}
          </h1>

          {/* Description */}
          <p className="mx-auto mt-6 max-w-md text-base leading-8 text-muted sm:text-lg">
            {errors.notFound.description}
          </p>

          {/* Buttons */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <Button
              asChild
              size="lg"
              className="rounded-full bg-cobalt px-7 text-white shadow-[0_8px_24px_rgba(91,80,255,0.22)] hover:bg-cobalt-700"
            >
              <Link href={localizedHref("/", locale)}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                {errors.notFound.backHome}
              </Link>
            </Button>

            <Button
              asChild
              size="lg"
              variant="outline"
              className="rounded-full border-cobalt-100 bg-white/60 px-7 text-ink backdrop-blur-xl hover:border-cobalt-200 hover:bg-white"
            >
              <Link href={localizedHref("/contact", locale)}>
                {errors.notFound.contact}
                <ArrowUpRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>

          {/* Brand footer */}
          <div className="mt-14 flex items-center justify-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-lime" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink/45">
              OVELORA
            </span>
            <span className="text-ink/20">/</span>
            <span className="text-[10px] font-medium tracking-wide text-ink/40">
              {common.backToCreating}
            </span>
          </div>
        </div>
      </div>
    </main>
  );
}