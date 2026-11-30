import type { V2Copy } from "@/lib/site/v2";
import { Icon, Wordmark, cx } from "../ui";
import { NavShell } from "./NavShell";

export const wrap = "mx-auto w-full max-w-[1152px] px-4 sm:px-6";

/** Where v2 lives while it is a preview; becomes "" / "/ar" when it replaces the landing. */
export const v2Base = (locale: V2Copy["locale"]) => (locale === "ar" ? "/ar/v2" : "/v2");

/**
 * The v2 nav, from the board's "Floating nav": a centred pill with the
 * wordmark, the page links, a round language switch and one white button.
 * Fixed at the top; NavShell adds the drop-in and the solid-on-scroll state.
 * On phones the links move into a menu so pricing stays one tap away.
 */
export function V2Nav({ t, signedIn, other, current }: { t: V2Copy; signedIn: boolean; other: string; current?: "product" | "who" | "pricing" }) {
  const ar = t.locale === "ar";
  const n = t.nav;
  const base = v2Base(t.locale);
  const start = `/login?lang=${t.locale}`;
  const links = [[`${base}/product`, n.product, "product"], [`${base}/who`, n.who, "who"], [`${base}/pricing`, n.pricing, "pricing"], [`${base}#faq`, n.faq, "faq"]] as const;
  const cta = signedIn ? { href: `/home?lang=${t.locale}`, label: n.myAccount } : { href: start, label: n.cta };
  return (
    <NavShell label={ar ? "الرئيسية" : "Main"}>
      <a href={base} aria-label={ar ? "انترو" : "Intro"} className="flex shrink-0 items-center ps-2 pe-1"><Wordmark lang={t.locale} tone="paper" className={ar ? "h-[24px]" : "h-[19px]"} /></a>
      <span className="mx-1 hidden h-5 w-px bg-white/15 md:block" aria-hidden />
      <div className="hidden items-center md:flex">
        {links.map(([href, label, key]) => (
          <a key={href} href={href} aria-current={current === key ? "page" : undefined}
            className={cx("v2-nav-link rounded-full px-3 py-1.5 text-[13.5px] font-medium", current === key ? "bg-white/10 text-white" : "text-white/70 hover:text-white")}>{label}</a>
        ))}
      </div>
      <span className="flex-1 md:hidden" />
      <a href={other} lang={ar ? "en" : "ar"} aria-label={n.other.label} title={n.other.label}
        className={cx("flex size-8 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold text-white/80 outline outline-1 -outline-offset-1 outline-white/20 hover:bg-white/10 hover:text-white", ar ? "font-latin" : "font-ar")}>{ar ? "EN" : "ع"}</a>
      {!signedIn && <a href={start} className="hidden px-2 text-[13.5px] font-medium text-white/70 hover:text-white lg:block">{n.signIn}</a>}
      <a href={cta.href} className="v2-nav-cta flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-white px-3.5 text-[13.5px] font-semibold text-[#0f2a20]">
        {cta.label}<span aria-hidden className={cx("text-[12px]", ar && "-scale-x-100")}>↗</span>
      </a>
      <details className="relative md:hidden">
        <summary className="flex size-8 cursor-pointer list-none items-center justify-center rounded-full text-white/85 outline outline-1 -outline-offset-1 outline-white/20" aria-label={ar ? "القائمة" : "Menu"}>
          <Icon name="menu" size={15} />
        </summary>
        <div className="absolute end-0 top-11 flex w-[220px] flex-col rounded-[16px] bg-white p-2 text-ink shadow-[0_24px_60px_-20px_#00000080]">
          {links.map(([href, label]) => <a key={href} href={href} className="rounded-[10px] px-3 py-2.5 text-[15px] font-medium hover:bg-surface">{label}</a>)}
          {!signedIn && <a href={start} className="rounded-[10px] px-3 py-2.5 text-[15px] font-medium hover:bg-surface">{n.signIn}</a>}
        </div>
      </details>
    </NavShell>
  );
}

/** The bottom bar under every v2 page. */
export function V2FooterBar({ t, other }: { t: V2Copy; other: string }) {
  const ar = t.locale === "ar";
  const base = v2Base(t.locale);
  return (
    <div className="border-t border-white/10">
      <div className={cx(wrap, "flex flex-wrap items-center gap-x-5 gap-y-3 py-6 text-[13.5px] text-white/60")}>
        <Wordmark lang={t.locale} tone="paper" className={ar ? "h-[24px]" : "h-[18px]"} />
        <span>{t.footer.rights}</span>
        <span className="flex-1" />
        <a href={`${base}/product`} className="hover:text-white">{t.nav.product}</a>
        <a href={`${base}/who`} className="hover:text-white">{t.nav.who}</a>
        <a href={`${base}/pricing`} className="hover:text-white">{t.nav.pricing}</a>
        <a href={`/gtm?lang=${t.locale}`} className="hover:text-white">{ar ? "خطة السوق" : "GTM plan"}</a>
        <a href={`/privacy?lang=${t.locale}`} className="hover:text-white">{t.footer.privacy}</a>
        <a href={`/terms?lang=${t.locale}`} className="hover:text-white">{t.footer.terms}</a>
        <a href={other} lang={ar ? "en" : "ar"} className="hover:text-white">{t.nav.other.label}</a>
      </div>
    </div>
  );
}
