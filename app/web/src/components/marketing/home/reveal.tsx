"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export function Reveal({
  from,
  className,
  children,
}: {
  from: "left" | "right";
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          observer.disconnect(); // animate only once
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // The outer div stays in place for the observer; only the inner div moves
  return (
    <div ref={ref} className={className}>
      <div
        className={cn(
          "h-full motion-safe:transition-[opacity,translate] motion-safe:duration-700 motion-safe:ease-out",
          !shown && "motion-safe:opacity-0",
          !shown && (from === "left" ? "motion-safe:-translate-x-16" : "motion-safe:translate-x-16"),
        )}
      >
        {children}
      </div>
    </div>
  );
}