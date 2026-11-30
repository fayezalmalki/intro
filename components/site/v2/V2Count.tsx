"use client";

import { useEffect, useRef, useState } from "react";

/** A guardrail number that counts up once when it scrolls into view (static under reduced motion). */
export function V2Count({ n }: { n: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [v, setV] = useState(n);
  useEffect(() => {
    const el = ref.current;
    if (!el || n < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // The final value is in the HTML; the count only runs once it is in view.
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      let t0: number | null = null;
      const tick = (t: number) => {
        t0 ??= t;
        const k = Math.min(1, Math.max(0, (t - t0) / 900));
        setV(Math.round(n * (1 - (1 - k) ** 3)));
        if (k < 1) requestAnimationFrame(tick);
      };
      setV(0);
      requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => io.disconnect();
  }, [n]);
  return <span ref={ref}>{v}</span>;
}
