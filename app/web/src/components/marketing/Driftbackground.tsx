"use client";

import { useEffect, useRef } from "react";

const ORB_COUNT = 6;

const random = (min: number, max: number) => min + Math.random() * (max - min);

export function DriftBackground() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const orbs = Array.from(root.querySelectorAll<HTMLElement>(".drift-orb")).map((el) => ({
      el,
      x: el.offsetLeft,
      y: el.offsetTop,
      angle: random(0, Math.PI * 2),
      speed: random(30, 70), // pixels per second
    }));

    let frame = 0;
    let last = 0;
    let visible = true;

    const tick = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      const width = root.clientWidth;
      const height = root.clientHeight;

      for (const orb of orbs) {
        // Small random turns make each path wander instead of moving in a straight line
        orb.angle += random(-1.5, 1.5) * dt;

        let vx = Math.cos(orb.angle);
        let vy = Math.sin(orb.angle);

        // Turn back at the edges
        if ((orb.x < 0 && vx < 0) || (orb.x > width && vx > 0)) vx = -vx;
        if ((orb.y < 0 && vy < 0) || (orb.y > height && vy > 0)) vy = -vy;
        orb.angle = Math.atan2(vy, vx);

        orb.x += vx * orb.speed * dt;
        orb.y += vy * orb.speed * dt;

        orb.el.style.translate = `${orb.x - orb.el.offsetLeft}px ${orb.y - orb.el.offsetTop}px`;
      }

      frame = requestAnimationFrame(tick);
    };

    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
    };

    const sync = () => {
      stop();
      if (visible && !reducedMotion.matches) frame = requestAnimationFrame(tick);
    };

    // Pause while the hero is scrolled out of view
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(root);
    reducedMotion.addEventListener("change", sync);

    return () => {
      stop();
      observer.disconnect();
      reducedMotion.removeEventListener("change", sync);
    };
  }, []);

  return (
    <div ref={rootRef} aria-hidden="true" className="drift-bg">
      {Array.from({ length: ORB_COUNT }, (_, i) => (
        <span key={i} className="drift-orb" />
      ))}
    </div>
  );
}