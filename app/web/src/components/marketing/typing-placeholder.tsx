"use client";

import { useEffect } from "react";

const prefix = "Ask Polityra to create ";
const prompts = [
  "a portfolio for a photographer...",
  "a booking site for a barbershop...",
  "an online store for handmade candles...",
  "a dashboard to track my sales...",
];

export function TypingPlaceholder({ targetId }: { targetId: string }) {
  useEffect(() => {
    const root = document.getElementById(targetId);
    const field = root?.matches("textarea, input")
      ? (root as HTMLTextAreaElement)
      : root?.querySelector<HTMLTextAreaElement>("textarea, input");

    if (!field) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const original = field.placeholder;
    let prompt = 0;
    let length = 0;
    let deleting = false;
    let timer: number;

    const tick = () => {
      const text = prompts[prompt];
      length += deleting ? -1 : 1;
      field.placeholder = prefix + text.slice(0, length);

      let delay = deleting ? 25 : 55;
      if (!deleting && length === text.length) {
        deleting = true;
        delay = 1800; // pause on the full sentence
      } else if (deleting && length === 0) {
        deleting = false;
        prompt = (prompt + 1) % prompts.length;
        delay = 400;
      }
      timer = window.setTimeout(tick, delay);
    };

    tick();

    return () => {
      window.clearTimeout(timer);
      field.placeholder = original;
    };
  }, [targetId]);

  return null;
}