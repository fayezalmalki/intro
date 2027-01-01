"use client";

import { useEffect } from "react";
import { track, type FunnelStep } from "./track";

/** Counts clicks on any link carrying data-track="<step>", so server-rendered sections need no handlers of their own. */
export function TrackClicks() {
  useEffect(() => {
    const on = (e: MouseEvent) => {
      const step = (e.target as Element | null)?.closest?.("[data-track]")?.getAttribute("data-track");
      if (step) track(step as FunnelStep);
    };
    document.addEventListener("click", on);
    return () => document.removeEventListener("click", on);
  }, []);
  return null;
}
