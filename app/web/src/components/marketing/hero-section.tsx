"use client";

import { useEffect, useRef } from "react";

export function HeroSection({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    // Desktop keeps the normal responsive height
    if (!el || !window.matchMedia("(pointer: coarse)").matches) return;

    let width = window.innerWidth;

    const lock = () => {
      el.style.height = ""; // back to h-svh
      el.style.height = `${el.offsetHeight}px`;
    };

    const onResize = () => {
      // Toolbar show/hide only changes the height, so ignore it
      if (window.innerWidth === width) return;
      width = window.innerWidth;
      lock();
    };

    lock();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  return (
    <section
      ref={ref}
      className="relative isolate h-svh min-h-[640px] overflow-hidden bg-white"
    >
      {children}
    </section>
  );
}