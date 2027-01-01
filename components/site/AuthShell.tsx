import type { ReactNode } from "react";
import { Geist, Inter_Tight } from "next/font/google";
import { BrandBadge, cx } from "./ui";
import "../../app/site.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const interTight = Inter_Tight({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-inter-tight", display: "swap" });

export type Lang = "ar" | "en";

/**
 * The language of an auth screen: ?lang=, else the lang= the landing put on
 * the link that started the journey (carried inside `next`), else Arabic —
 * the app's language.
 */
export function pickLang(lang?: string, next?: string, fallback: Lang = "ar"): Lang {
  if (lang === "en" || lang === "ar") return lang;
  const carried = /[?&]lang=(en|ar)\b/.exec(next ?? "")?.[1];
  return (carried as Lang | undefined) ?? fallback;
}

/** The same URL with ?lang= set to `to` (for the language switch). */
export function withLang(path: string, params: Record<string, string | undefined>, to: Lang): string {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v && k !== "lang") q.set(k, v);
  q.set("lang", to);
  return `${path}?${q.toString()}`;
}

/**
 * The frame for sign-in, onboarding and activation: the marketing site's
 * look (site.css), a narrow card, and a language switch that keeps the
 * current query string.
 */
export function AuthShell({
  lang, switchHref, step, children, wide,
}: { lang: Lang; switchHref: string; step?: { at: number; of: number; label: string }; children: ReactNode; wide?: boolean }) {
  const rtl = lang === "ar";
  return (
    <div lang={lang} dir={rtl ? "rtl" : "ltr"} data-dir={rtl ? "rtl" : "ltr"} className={`site ${geist.variable} ${interTight.variable} min-h-dvh bg-surface-3`}>
      <header className="mx-auto flex h-[72px] w-full max-w-[1152px] items-center justify-between px-4 sm:px-6">
        <a href={rtl ? "/ar" : "/"} aria-label="Intro"><BrandBadge lang={lang} /></a>
        <a href={switchHref} lang={rtl ? "en" : "ar"} className={cx("text-[14px] font-medium text-muted hover:text-ink", rtl ? "font-latin" : "font-ar")}>
          {rtl ? "English" : "العربية"}
        </a>
      </header>
      <main className={cx("mx-auto w-full px-4 pt-6 pb-16 sm:pt-12", wide ? "max-w-[620px]" : "max-w-[440px]")}>
        {step && (
          <div className="mb-5 flex items-center gap-3">
            <div className="flex flex-1 gap-1.5">
              {Array.from({ length: step.of }, (_, i) => (
                <span key={i} className={cx("h-1 flex-1 rounded-full", i < step.at ? "bg-brand" : "bg-line")} />
              ))}
            </div>
            <span className="text-[12.5px] text-subtle">{step.label}</span>
          </div>
        )}
        <div className="rounded-[22px] bg-white p-6 shadow-[0_18px_48px_-24px_#1416132e] outline outline-1 -outline-offset-1 outline-line sm:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}

export const field = "flex flex-col gap-1.5";
export const labelCls = "text-[13px] font-medium text-ink-2";
export const inputCls =
  "h-11 w-full rounded-xl bg-white px-3.5 text-[15px] text-ink outline outline-1 -outline-offset-1 outline-line placeholder:text-faint focus:outline-2 focus:outline-brand";
export const primaryBtn =
  "flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-brand px-5 text-[15px] font-medium text-white transition-colors hover:bg-brand-2 disabled:cursor-not-allowed disabled:opacity-50";

const SPLIT = {
  en: {
    headline: ["The right people.", "A reason to reach them."],
    example: "Example",
    people: [
      { i: "F", name: "Faisal Al-***i", role: "CFO, Lean Technologies", tag: "Decides" },
      { i: "S", name: "Sara Al-***r", role: "Head of Sales, Foodics", tag: "Hiring now" },
    ],
    foot: "Free preview without an account. 20 credits when you sign up.",
  },
  ar: {
    headline: ["الشخص المناسب،", "وسبب للتواصل معه"],
    example: "مثال",
    people: [
      { i: "ف", name: "فيصل ال***ي", role: "المدير المالي، لين", tag: "صاحب قرار" },
      { i: "س", name: "سارة ال***ر", role: "رئيسة المبيعات، فودكس", tag: "يوظّفون الآن" },
    ],
    foot: "معاينة مجانية بلا حساب، و20 رصيد هدية عند التسجيل.",
  },
};

/**
 * Sign-in's split frame (pen board "Sign-in page"): the brand panel with an
 * example result on one side, the form on the other. Below lg the panel
 * folds away and the form keeps the full width.
 */
export function AuthSplit({ lang, switchHref, children }: { lang: Lang; switchHref: string; children: ReactNode }) {
  const rtl = lang === "ar";
  const s = SPLIT[lang];
  return (
    <div lang={lang} dir={rtl ? "rtl" : "ltr"} data-dir={rtl ? "rtl" : "ltr"} className={`site ${geist.variable} ${interTight.variable} grid min-h-dvh bg-surface-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]`}>
      <aside className="relative hidden flex-col justify-end gap-8 overflow-hidden bg-brand p-12 text-white lg:flex xl:p-16">
        <a href={rtl ? "/ar" : "/"} aria-label="Intro" className="absolute top-10 start-12 xl:start-16"><BrandBadge lang={lang} tone="dark" /></a>
        <h2 className="display font-display text-[44px] leading-[1.08] font-medium tracking-[-1.2px] text-white xl:text-[52px]">
          {s.headline[0]}<br />{s.headline[1]}
        </h2>
        <div className="flex max-w-[460px] flex-col gap-2 rounded-[18px] bg-white/[0.06] p-3 outline outline-1 -outline-offset-1 outline-white/15">
          <span className="w-fit rounded-full bg-white/10 px-2 py-0.5 text-[11.5px] font-medium text-white/70">{s.example}</span>
          {s.people.map((p) => (
            <div key={p.name} className="flex items-center gap-3 rounded-[12px] bg-white/[0.07] px-3 py-2.5">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-[14px] font-semibold">{p.i}</span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-[14.5px] font-semibold">{p.name}</span>
                <span className="truncate text-[12.5px] text-white/65">{p.role}</span>
              </span>
              <span className="shrink-0 rounded-full bg-mint px-2.5 py-1 text-[12px] font-semibold text-brand">{p.tag}</span>
            </div>
          ))}
        </div>
        <p className="text-[13.5px] text-white/65">{s.foot}</p>
      </aside>
      <div className="flex min-h-dvh flex-col">
        <header className="flex h-[72px] items-center justify-between px-4 sm:px-8">
          <a href={rtl ? "/ar" : "/"} aria-label="Intro" className="lg:invisible"><BrandBadge lang={lang} /></a>
          <a href={switchHref} lang={rtl ? "en" : "ar"} className={cx("text-[14px] font-medium text-muted hover:text-ink", rtl ? "font-latin" : "font-ar")}>
            {rtl ? "English" : "العربية"}
          </a>
        </header>
        <main className="flex flex-1 items-center justify-center px-4 pb-16">
          <div className="w-full max-w-[400px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
