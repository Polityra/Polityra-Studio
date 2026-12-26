"use client";

import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useTexts } from "@/lib/i18n/provider";
import { saveDraft } from "@/lib/project-draft";

const FRAMEWORKS: Record<string, string> = {
  "next.js": "nextjs",
  nextjs: "nextjs",
  next: "nextjs",
  static: "static",
  html: "static",
  react: "react",
};

/** Saves the template prompt as a draft and sends the visitor to the composer. */
export function TemplateUseButton({
  prompt,
  mode,
}: {
  prompt: string;
  mode: string;
}) {
  const router = useRouter();
  const t = useTexts();

  function handleUse() {
    saveDraft({
      prompt,
      framework: FRAMEWORKS[mode.toLowerCase()] ?? "nextjs",
    });
    router.push("/");
  }

  return (
    <button
      type="button"
      onClick={handleUse}
      className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-lime px-4 py-2 text-[13px] font-semibold text-ink transition-colors hover:bg-lime/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt"
    >
      {t.templates.useCta}
      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
    </button>
  );
}
