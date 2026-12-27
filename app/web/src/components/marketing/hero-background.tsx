"use client";

import { useEffect, useRef } from "react";

export function HeroBackground() {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const el = ref.current;
        const hero = el?.closest("section");
        if (!el || !hero) return;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

        let frame = 0;

        const update = () => {
            frame = 0;
            const { top, height } = hero.getBoundingClientRect();
            // 0 at the top, 1 after scrolling 60% of the hero
            const progress = Math.min(Math.max(-top / (height * 0.6), 0), 1);
            const maxSink = 35; // % of hero height
            el.style.transform = `translate3d(0, ${progress * maxSink}%, 0)`;
        };

        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };

        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);

        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("resize", onScroll);
        };
    }, []);

    return (
        <div aria-hidden="true" className="ovelora-hero absolute inset-0 -z-10">
            <div ref={ref} className="ovelora-scroll">
                <div className="ovelora-rise">
                    <span className="ovelora-mountain ovelora-mountain-left" />
                    <span className="ovelora-mountain ovelora-mountain-right" />
                    <span className="ovelora-valley" />
                </div>
            </div>
        </div>
    );
}