import { creditsAr } from "@/lib/app-copy";
import type { ReactNode } from "react";
import { Geist, Inter_Tight } from "next/font/google";
import { BrandBadge, Icon, cx } from "@/components/site/ui";
import { ProductMark } from "@/components/site/ProductMark";
import { NAV_ACCOUNT, NAV_PRODUCTS, productOf, withLang, type NavId, type SearchScreen } from "@/lib/nav";
import type { Account } from "@/lib/types";
import "../../app/site.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const interTight = Inter_Tight({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-inter-tight", display: "swap" });

export type Lang = "ar" | "en";

/**
 * The frame for every signed-in screen.
 *
 * Desktop: a sidebar with Home, the five products (the open one lists its
 * screens) and the account (credits, settings, language, sign out) at its
 * foot. Phones: a slim top bar and a bottom tab bar whose last tab, More,
 * opens everything else. All of it comes from lib/nav.ts.
 */
export function AppShell({
  account, lang, on, mode, credits, children,
}: { account: Account; lang: Lang; on: NavId; credits: number; /** Which search screen, when `on` is "search". */ mode?: SearchScreen; children: ReactNode }) {
  const rtl = lang === "ar";
  const other = rtl ? "en" : "ar";
  const L = (en: string, ar: string) => (rtl ? ar : en);
  const q = `lang=${lang}`;
  const { product: open, screen } = productOf(on, mode);
  const tabs = NAV_PRODUCTS.filter((p) => p.tab);
  const more = NAV_PRODUCTS.filter((p) => !p.tab);
  const inMore = on !== "home" && !tabs.some((p) => p.id === open);
  const tab = "flex flex-col items-center gap-1 py-2.5 text-[11.5px] font-medium";

  return (
    <div lang={lang} dir={rtl ? "rtl" : "ltr"} data-dir={rtl ? "rtl" : "ltr"} className={`site ${geist.variable} ${interTight.variable} min-h-dvh bg-surface-3`}>
      {/* ── Sidebar (desktop) ── */}
      <aside className="fixed inset-y-0 start-0 z-30 hidden w-[256px] flex-col border-e border-line bg-white lg:flex print:hidden!" aria-label={L("App", "التطبيق")}>
        <div className="flex h-16 items-center px-5">
          <a href={`/home?${q}`} aria-label={L("Home", "الرئيسية")}><BrandBadge lang={lang} /></a>
        </div>
        <div className="flex gap-2 px-4 pb-4">
          <a href={`/search?${q}`} className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-brand text-[13.5px] font-medium text-white hover:bg-brand-2">
            <Icon name="search" size={14} />{L("Search", "ابحث")}
          </a>
        </div>
        <nav className="flex flex-1 flex-col overflow-y-auto px-3 pb-4" aria-label={L("Primary", "التنقل")}>
          <a href={`/home?${q}`} aria-current={on === "home" ? "page" : undefined}
            className={cx("flex items-center gap-3 rounded-[10px] px-3 py-2 text-[14px] font-medium transition-colors", on === "home" ? "bg-mint text-brand" : "text-ink-2 hover:bg-surface hover:text-ink")}>
            <span className="flex size-6 items-center justify-center"><Icon name="home" size={16} /></span>{L("Home", "الرئيسية")}
          </a>
          <span id="nav-products" className="px-3 pt-4 pb-1 text-[12px] font-medium text-subtle">{L("Products", "المنتجات")}</span>
          <ul aria-labelledby="nav-products" className="flex flex-col gap-0.5">
            {NAV_PRODUCTS.map((p) => (
              <li key={p.id}>
                <a href={withLang(p.href, lang)} data-testid={`nav-${p.id}`} aria-current={open === p.id ? (p.screens.length ? "true" : "page") : undefined}
                  className={cx("flex items-center gap-3 rounded-[10px] px-3 py-2 text-[14px] font-medium transition-colors", open === p.id ? "bg-mint text-brand" : "text-ink-2 hover:bg-surface hover:text-ink")}>
                  <ProductMark id={p.id} size={24} />{L(p.en, p.ar)}
                </a>
                {open === p.id && p.screens.length > 0 && (
                  <ul className="my-1 ms-6 flex flex-col border-s border-line ps-3.5">
                    {p.screens.map((s) => (
                      <li key={s.id}><a href={withLang(s.href, lang)} aria-current={screen === s.id ? "page" : undefined}
                        className={cx("block rounded-[8px] px-2.5 py-1.5 text-[13.5px]", screen === s.id ? "font-medium text-brand" : "text-muted hover:bg-surface hover:text-ink")}>{L(s.en, s.ar)}</a></li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-col gap-1 border-t border-line p-3">
          {NAV_ACCOUNT.map((n) => (
            <a key={n.id} href={`${n.href}?${q}`} aria-current={on === n.id ? "page" : undefined}
              className={cx("flex items-center gap-2.5 rounded-[10px] px-3 py-1.5 text-[13.5px] font-medium transition-colors", on === n.id ? "bg-mint text-brand" : "text-muted hover:bg-surface hover:text-ink")}>
              <Icon name={n.icon} size={14} />
              <span className="flex-1">{L(n.en, n.ar)}</span>
              {n.id === "billing" && <span className="rounded-full bg-surface px-2 py-0.5 text-[12px] font-semibold text-ink-2" data-credits>{credits}</span>}
            </a>
          ))}
          <div className="flex items-center gap-2.5 px-2 py-1">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-avatar text-[13px] font-semibold text-ink">{account.initial}</span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-[13px] font-medium text-ink">{account.displayName}</span>
              {account.team
                ? <span className="truncate text-[11.5px] text-brand" dir="auto" data-testid="workspace">{L("Team", "فريق")} {account.team.name}</span>
                : <span className="truncate font-latin text-[11.5px] text-subtle" dir="ltr">{account.email}</span>}
            </span>
            <a href={`?lang=${other}`} lang={other} className={cx("rounded-full px-2 py-1 text-[12.5px] font-medium text-muted hover:bg-surface hover:text-ink", rtl ? "font-latin" : "font-ar")} title={L("العربية", "English")}>{rtl ? "EN" : "ع"}</a>
            {/* A form, not a link: signing out is POST only (app/signout/route.ts). */}
            <form action="/signout" method="post" className="flex">
              <button type="submit" data-testid="sign-out" className="cursor-pointer rounded-full p-1.5 text-muted hover:bg-surface hover:text-ink" title={L("Sign out", "تسجيل الخروج")} aria-label={L("Sign out", "تسجيل الخروج")}>
                <Icon name="arrow-right" size={14} flip={rtl} />
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* ── Top bar (phones, tablets) ── */}
      <header className="sticky top-0 z-20 border-b border-line bg-white/90 backdrop-blur lg:hidden print:hidden!">
        <div className="flex h-14 items-center gap-3 px-4">
          <a href={`/home?${q}`} aria-label={L("Home", "الرئيسية")}><BrandBadge lang={lang} size="sm" /></a>
          <span className="flex-1" />
          <a href={`/billing?${q}`} className="flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-[13px] font-medium text-ink-2" title={L("Credits · top up", "الرصيد · اشحن")}>
            <Icon name="sparkles" size={13} className="text-accent" /><span data-credits>{credits}</span>
          </a>
          <a href={`?lang=${other}`} lang={other} className={cx("text-[13px] font-medium text-muted", rtl ? "font-latin" : "font-ar")}>{rtl ? "EN" : "ع"}</a>
          <a href={`/settings?${q}`} className="flex size-8 shrink-0 items-center justify-center rounded-full bg-avatar text-[13px] font-semibold text-ink" title={L("Settings", "الإعدادات")} aria-label={L("Settings", "الإعدادات")}>{account.initial}</a>
        </div>
      </header>

      <div className="lg:ps-[256px] print:ps-0!">
        <main className="mx-auto w-full max-w-[1120px] px-4 pt-6 pb-28 sm:px-6 lg:pt-10 lg:pb-20">
          {credits <= 5 && on !== "billing" && on !== "settings" && on !== "team" && (
            // Running low: say what credits buy, never block — previews stay free.
            <a href={`/billing?lang=${lang}`} data-testid="low-credits" className="mb-5 flex flex-wrap items-center gap-2 rounded-[14px] bg-sand/70 px-4 py-2.5 text-[13.5px] text-ink-2 outline outline-1 -outline-offset-1 outline-line hover:bg-sand">
              <Icon name="sparkles" size={14} className="text-accent" />
              <span className="flex-1">{credits <= 0
                ? L("You're out of credits. Previews stay free; top up to unlock people and see why now.", "انتهى رصيدك. المعاينة تبقى مجانية، واشحن لتكشف الأشخاص وترى سبب التواصل الآن.")
                : L(`${credits} credit${credits === 1 ? "" : "s"} left, enough for about ${credits} unlock${credits === 1 ? "" : "s"}. Previews stay free.`, `المتبقي ${creditsAr(credits)}، أي نحو ${credits} كشف. والمعاينة تبقى مجانية.`)}</span>
              <span className="font-medium text-brand">{L("Top up", "اشحن")}</span>
            </a>
          )}
          {children}
        </main>
      </div>

      {/* ── Tab bar (phones, tablets) ── */}
      <nav aria-label={L("Primary", "التنقل")} className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden print:hidden!">
        <div className="mx-auto grid max-w-[560px] grid-cols-5">
          {[{ id: "home", href: "/home", icon: "home" as const, en: "Home", ar: "الرئيسية" }, ...tabs].map((n) => {
            const here = n.id === "home" ? on === "home" : open === n.id;
            return (
              <a key={n.id} href={withLang(n.href, lang)} aria-current={here ? "page" : undefined} className={cx(tab, here ? "text-brand" : "text-muted")}>
                <span className={cx("flex h-7 w-12 items-center justify-center rounded-full", here && "bg-mint")}><Icon name={n.icon} size={17} /></span>
                <span className="whitespace-nowrap">{L(n.en, n.ar)}</span>
              </a>
            );
          })}
          <details className="group" data-testid="nav-more">
            <summary className={cx(tab, "cursor-pointer list-none [&::-webkit-details-marker]:hidden", inMore ? "text-brand" : "text-muted")}>
              <span className={cx("flex h-7 w-12 items-center justify-center rounded-full group-open:bg-mint", inMore && "bg-mint")}><Icon name="menu" size={17} /></span>
              {L("More", "المزيد")}
            </summary>
            <div className="absolute inset-x-3 bottom-full mb-2 flex max-h-[70dvh] flex-col overflow-y-auto rounded-[20px] bg-white p-2 shadow-[0_18px_48px_-18px_#14161359] outline outline-1 -outline-offset-1 outline-line">
              {more.map((p) => (
                <a key={p.id} href={withLang(p.href, lang)} className="flex min-h-12 items-center gap-3 rounded-[12px] px-3 text-[15px] font-medium text-ink hover:bg-surface"><ProductMark id={p.id} size={28} />{L(p.en, p.ar)}</a>
              ))}
              {[...NAV_PRODUCTS.flatMap((p) => p.screens).filter((s) => s.id === "companies" || s.id === "requests"), ...NAV_ACCOUNT].map((s) => (
                <a key={s.id} href={withLang(s.href, lang)} className="flex min-h-11 items-center rounded-[12px] px-3 text-[15px] text-ink-2 hover:bg-surface">{L(s.en, s.ar)}</a>
              ))}
            </div>
          </details>
        </div>
      </nav>
    </div>
  );
}
