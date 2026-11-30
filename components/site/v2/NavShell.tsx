"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * Holds the floating nav: it drops in once on load, and once the page has
 * scrolled it turns more solid, with a blur and a shadow. Motion is off under
 * prefers-reduced-motion (see app/v2.css).
 */
export function NavShell({ children, label }: { children: ReactNode; label: string }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <div className="v2-nav-wrap pointer-events-none fixed inset-x-0 top-3 z-40 flex justify-center px-3 sm:top-4">
      <nav aria-label={label} data-scrolled={scrolled ? "" : undefined} className="v2-nav pointer-events-auto">
        {children}
      </nav>
    </div>
  );
}
