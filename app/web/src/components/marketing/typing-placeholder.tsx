"use client";

import { useEffect } from "react";
import { useTexts } from "@/lib/i18n/provider";

export function TypingPlaceholder({
  targetId,
  prefix,
  prompts,
}: {
  targetId: string;
  /** Defaults to the selected language's hero.typingPrefix. */
  prefix?: string;
  /** Defaults to the selected language's hero.typingPrompts. */
  prompts?: readonly string[];
}) {
  const t = useTexts();
  const activePrefix = prefix ?? t.hero.typingPrefix;
  const activePrompts = prompts ?? t.hero.typingPrompts;

  useEffect(() => {
    const root = document.getElementById(targetId);
    const field = root?.matches("textarea, input")
      ? (root as HTMLTextAreaElement)
      : root?.querySelector<HTMLTextAreaElement>("textarea, input");

    if (!field || activePrompts.length === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const original = field.placeholder;
    let prompt = 0;
    let length = 0;
    let deleting = false;
    let timer: number;

    const tick = () => {
      const text = activePrompts[prompt];
      length += deleting ? -1 : 1;
      field.placeholder = activePrefix + text.slice(0, length);

      let delay = deleting ? 25 : 55;
      if (!deleting && length === text.length) {
        deleting = true;
        delay = 1800;
      } else if (deleting && length === 0) {
        deleting = false;
        prompt = (prompt + 1) % activePrompts.length;
        delay = 400;
      }
      timer = window.setTimeout(tick, delay);
    };

    tick();

    return () => {
      window.clearTimeout(timer);
      field.placeholder = original;
    };
  }, [targetId, activePrefix, activePrompts]);

  return null;
}