import type { ReactNode } from "react";
import { Geist, Geist_Mono, Inter_Tight } from "next/font/google";
import { TOOLS_PAGE, type ToolLang } from "@/lib/site/tools";
import { SiteFooter, SiteHeader } from "./SiteChrome";
import "../../app/site.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });
const interTight = Inter_Tight({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-inter-tight", display: "swap" });

/**
 * The frame of the tools pages (/, /ar and shared results at /r/<id>): warm
 * paper ground, the site header (brand badge, grouped menus, sign-in) and the
 * site footer, both from SiteChrome.
 */
export function ToolsShell({ lang, signedIn, current, otherHref, children }: {
  lang: ToolLang; signedIn: boolean;
  /** Which nav item is this page; none for a shared result. */
  current?: "tools";
  /** The same page in the other language; defaults to the other tools page. */
  otherHref?: string;
  children: ReactNode;
}) {
  const t = TOOLS_PAGE[lang];
  const rtl = lang === "ar";
  return (
    <div lang={lang} dir={rtl ? "rtl" : "ltr"} data-dir={rtl ? "rtl" : "ltr"} className={`site ${geist.variable} ${geistMono.variable} ${interTight.variable} min-h-dvh`} style={{ background: "#f4f3ee" }}>
      <SiteHeader lang={lang} signedIn={signedIn} active={current} otherHref={otherHref ?? t.nav.other.href} surface="paper" />

      <main id="main" className="mx-auto w-full max-w-[1120px] px-5 pt-14 pb-20 sm:px-8 sm:pt-20">{children}</main>

      <SiteFooter lang={lang} otherHref={otherHref ?? t.nav.other.href} />
    </div>
  );
}
