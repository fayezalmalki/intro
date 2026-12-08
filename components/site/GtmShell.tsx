import type { ReactNode } from "react";
import { Geist, Inter_Tight } from "next/font/google";
import { Wordmark, cx } from "./ui";
import "../../app/site.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const interTight = Inter_Tight({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-inter-tight", display: "swap" });

type Lang = "ar" | "en";

/** The public product pages' frame: wordmark, product switcher, sign-in and the language switch. */
export function GtmShell({ lang, switchHref, children }: { lang: Lang; switchHref: string; children: ReactNode }) {
  const rtl = lang === "ar";
  const products = rtl
    ? [["خطة السوق", `/gtm?lang=ar`, true], ["الأشخاص", "/ar#people", false], ["الشركات", "/ar#company", false]] as const
    : [["GTM plan", `/gtm?lang=en`, true], ["People", "/#people", false], ["Companies", "/#company", false]] as const;
  return (
    <div lang={lang} dir={rtl ? "rtl" : "ltr"} data-dir={rtl ? "rtl" : "ltr"} className={`site ${geist.variable} ${interTight.variable} min-h-dvh bg-surface-3`}>
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex h-16 w-full max-w-[1152px] items-center gap-3 px-4 sm:px-6">
          <a href={rtl ? "/ar" : "/"} aria-label="Intro" className="shrink-0"><Wordmark lang={lang} /></a>
          <nav aria-label={rtl ? "المنتجات" : "Products"} className="ms-2 hidden gap-1 sm:flex">
            {products.map(([label, href, on]) => (
              <a key={label} href={href} aria-current={on ? "page" : undefined} className={cx("rounded-[10px] px-3 py-2 text-[14px]", on ? "bg-ink font-semibold text-white" : "font-medium text-ink hover:bg-surface")}>{label}</a>
            ))}
          </nav>
          <span className="flex-1" />
          <a href={switchHref} lang={rtl ? "en" : "ar"} className={cx("text-[14px] font-medium text-muted hover:text-ink", rtl ? "font-latin" : "font-ar")}>{rtl ? "English" : "العربية"}</a>
          <a href={`/login?lang=${lang}`} className="hidden text-[14px] font-medium text-ink sm:block">{rtl ? "دخول" : "Sign in"}</a>
          <a href={`/login?lang=${lang}`} className="flex h-10 items-center rounded-full bg-brand px-4 text-[14px] font-medium text-white">{rtl ? "ابدأ مجانًا" : "Start free"}</a>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1152px] px-4 pt-10 pb-20 sm:px-6 sm:pt-14">{children}</main>
    </div>
  );
}
