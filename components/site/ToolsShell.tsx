import type { ReactNode } from "react";
import { Geist, Geist_Mono, Inter_Tight } from "next/font/google";
import { TOOLS_PAGE, type ToolLang } from "@/lib/site/tools";
import { Wordmark, cx } from "./ui";
import "../../app/site.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });
const interTight = Inter_Tight({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-inter-tight", display: "swap" });

/**
 * The frame of the tools pages (/, /ar and shared results at /r/<id>): the
 * ffm.sa look — warm paper ground, a quiet header with Tools, About, the
 * language switch and sign-in, and a one-line footer.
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
  const home = rtl ? "/ar" : "/";
  const about = rtl ? "/ar/about" : "/about";
  return (
    <div lang={lang} dir={rtl ? "rtl" : "ltr"} data-dir={rtl ? "rtl" : "ltr"} className={`site ${geist.variable} ${geistMono.variable} ${interTight.variable} min-h-dvh`} style={{ background: "#f4f3ee" }}>
      <header className="sticky top-0 z-30 backdrop-blur" style={{ background: "rgba(244,243,238,0.9)", borderBottom: "1px solid #e4e1d8" }}>
        <div className="mx-auto flex h-16 w-full max-w-[1120px] items-center gap-5 px-5 sm:px-8">
          <a href={home} aria-label={rtl ? "انترو" : "Intro"}><Wordmark lang={lang} className={rtl ? "h-[30px]" : "h-[22px]"} /></a>
          <nav aria-label={rtl ? "الموقع" : "Site"} className="flex items-center gap-4 text-[14px]">
            <a href={home} aria-current={current === "tools" ? "page" : undefined} className={current === "tools" ? "font-medium text-ink" : "text-muted hover:text-ink"}>{t.nav.tools}</a>
            <a href={about} className="text-muted hover:text-ink">{t.nav.about}</a>
          </nav>
          <span className="flex-1" />
          <a href={otherHref ?? t.nav.other.href} lang={rtl ? "en" : "ar"} className={cx("text-[13.5px] text-muted hover:text-ink", rtl ? "font-latin" : "font-ar")}>{t.nav.other.label}</a>
          <a href={signedIn ? `/home?lang=${lang}` : `/login?lang=${lang}`} data-testid="tools-signin" className="rounded-full px-4 py-2 text-[14px] font-medium text-ink" style={{ outline: "1px solid #d6d2c6" }}>
            {signedIn ? t.nav.open : t.nav.signIn}
          </a>
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-[1120px] px-5 pt-14 pb-20 sm:px-8 sm:pt-20">{children}</main>

      <footer className="mx-auto w-full max-w-[1120px] px-5 pb-10 sm:px-8">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-6 text-[13.5px]" style={{ color: "#6e6b63", borderTop: "1px solid #e4e1d8" }}>
          <a href={about} className="hover:text-ink">{t.foot.about}</a>
          <a href={`/privacy?lang=${lang}`} className="hover:text-ink">{t.foot.privacy}</a>
          <a href={`/terms?lang=${lang}`} className="hover:text-ink">{t.foot.terms}</a>
          <span className="flex-1" />
          <span className="font-latin">intro.sa</span>
        </div>
      </footer>
    </div>
  );
}
