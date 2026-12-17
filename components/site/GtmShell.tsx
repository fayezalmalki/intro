import type { ReactNode } from "react";
import { Geist, Inter_Tight } from "next/font/google";
import { SiteFooter, SiteHeader } from "./SiteChrome";
import "../../app/site.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const interTight = Inter_Tight({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-inter-tight", display: "swap" });

type Lang = "ar" | "en";

/** The public product pages' frame: the site header (GTM plan lit under Free tools) and footer. */
export function GtmShell({ lang, switchHref, children }: { lang: Lang; switchHref: string; children: ReactNode }) {
  const rtl = lang === "ar";
  return (
    <div lang={lang} dir={rtl ? "rtl" : "ltr"} data-dir={rtl ? "rtl" : "ltr"} className={`site ${geist.variable} ${interTight.variable} min-h-dvh bg-surface-3`}>
      <SiteHeader lang={lang} signedIn={false} active="gtm" otherHref={switchHref} />
      <main className="mx-auto w-full max-w-[1152px] px-4 pt-10 pb-20 sm:px-6 sm:pt-14">{children}</main>
      <SiteFooter lang={lang} otherHref={switchHref} />
    </div>
  );
}
