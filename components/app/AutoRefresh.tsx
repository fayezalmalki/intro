"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Re-reads the page's server data every few seconds while a list is being
 * built, without reloading the document: no white flash, no layout jump, no
 * lost scroll. Stops after `max` tries (the stalled state takes over).
 * Without JavaScript, the <noscript> meta refresh keeps the old behaviour.
 */
export function AutoRefresh({ every = 5000, max = 60 }: { every?: number; max?: number }) {
  const router = useRouter();
  useEffect(() => {
    let n = 0;
    const id = setInterval(() => {
      if (document.visibilityState !== "visible") return;
      if (++n > max) { clearInterval(id); return; }
      router.refresh();
    }, every);
    return () => clearInterval(id);
  }, [router, every, max]);
  return <noscript><meta httpEquiv="refresh" content={String(Math.round(every / 1000))} /></noscript>;
}
