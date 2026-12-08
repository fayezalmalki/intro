import { Geist, Geist_Mono, Inter_Tight } from "next/font/google";
import { TOOLS, TOOLS_PAGE, type ToolLang } from "@/lib/site/tools";
import { ToolBox } from "./ToolBox";
import { Wordmark, cx } from "./ui";
import "../../app/site.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });
const interTight = Inter_Tight({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-inter-tight", display: "swap" });

/**
 * The front door (/ and /ar): the tools, not a pitch. Each box runs signed
 * out; the pitch lives at /about, and signing in is one link away for whoever
 * wants the app. The look follows ffm.sa: warm paper ground, dark boxes with a
 * soft glow, small mono labels.
 */
export function Tools({ lang, signedIn }: { lang: ToolLang; signedIn: boolean }) {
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
            <a href={home} aria-current="page" className="font-medium text-ink">{t.nav.tools}</a>
            <a href={about} className="text-muted hover:text-ink">{t.nav.about}</a>
          </nav>
          <span className="flex-1" />
          <a href={t.nav.other.href} lang={rtl ? "en" : "ar"} className={cx("text-[13.5px] text-muted hover:text-ink", rtl ? "font-latin" : "font-ar")}>{t.nav.other.label}</a>
          <a href={signedIn ? `/home?lang=${lang}` : `/login?lang=${lang}`} data-testid="tools-signin" className="rounded-full px-4 py-2 text-[14px] font-medium text-ink" style={{ outline: "1px solid #d6d2c6" }}>
            {signedIn ? t.nav.open : t.nav.signIn}
          </a>
        </div>
      </header>

      <main id="main" className="mx-auto w-full max-w-[1120px] px-5 pt-14 pb-20 sm:px-8 sm:pt-20">
        <section className="mb-10 flex max-w-[720px] flex-col gap-4 sm:mb-14">
          <span className="font-mono text-[11px] tracking-[0.18em] uppercase" style={{ color: "#5f5c54" }}>{t.eyebrow}</span>
          <h1 className="display font-display text-[36px] leading-[1.08] font-medium tracking-[-1.4px] text-ink sm:text-[52px] sm:tracking-[-2px]">{t.heading}</h1>
          <p className="text-[16.5px] leading-[1.65] sm:text-[18px] rtl:leading-[1.85]" style={{ color: "#5f5c54" }}>{t.sub}</p>
        </section>

        <div className="grid grid-flow-row-dense gap-4 sm:grid-cols-2" data-testid="tools-grid">
          {TOOLS.map((tool) => <ToolBox key={tool.slug} tool={tool} lang={lang} signedIn={signedIn} />)}
        </div>
      </main>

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
