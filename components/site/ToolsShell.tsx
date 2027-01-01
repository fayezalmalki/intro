import type { ReactNode } from "react";
import { Geist, Inter_Tight } from "next/font/google";
import { TOOLS_PAGE, type ToolLang } from "@/lib/site/tools";
import { SiteFooter, SiteHeader } from "./SiteChrome";
import { TrackClicks } from "./TrackClicks";
import { cx } from "./ui";
import "../../app/site.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const interTight = Inter_Tight({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-inter-tight", display: "swap" });

/**
 * The frame of the front door, the examples, the places directory and shared
 * results (/r/<id>): paper
 * ground, the site header (brand badge, grouped menus, sign-in) and the
 * site footer, both from SiteChrome.
 */
export function ToolsShell({ lang, signedIn, current, otherHref, bleed, children }: {
  lang: ToolLang; signedIn: boolean;
  /** Which nav item is this page; none for a shared result. */
  current?: "tools";
  /** The same page in the other language; defaults to the other tools page. */
  otherHref?: string;
  /** The page lays out its own full-width sections (the front door). */
  bleed?: boolean;
  children: ReactNode;
}) {
  const t = TOOLS_PAGE[lang];
  const rtl = lang === "ar";
  return (
    <div lang={lang} dir={rtl ? "rtl" : "ltr"} data-dir={rtl ? "rtl" : "ltr"} className={`site ${geist.variable} ${interTight.variable} min-h-dvh bg-paper`}>
      <SiteHeader lang={lang} signedIn={signedIn} active={current} otherHref={otherHref ?? t.nav.other.href} surface="paper" />

      <main id="main" className={cx(!bleed && "mx-auto w-full max-w-[1152px] px-4 pt-14 pb-20 sm:px-6 sm:pt-20")}>{children}</main>

      <SiteFooter lang={lang} otherHref={otherHref ?? t.nav.other.href} cta={!bleed} />
      <TrackClicks />
    </div>
  );
}
