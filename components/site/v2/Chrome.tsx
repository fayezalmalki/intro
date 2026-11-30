import type { V2Copy } from "@/lib/site/v2";
import { Icon, Wordmark, cx } from "../ui";

export const wrap = "mx-auto w-full max-w-[1152px] px-4 sm:px-6";

/** Where v2 lives while it is a preview; becomes "" / "/ar" when it replaces the landing. */
export const v2Base = (locale: V2Copy["locale"]) => (locale === "ar" ? "/ar/v2" : "/v2");

/**
 * The v2 nav, on the dark grain. Product pages, who you can find, pricing,
 * FAQ; a menu on phones so pricing stays one tap away. `other` is the same
 * page in the other language.
 */
export function V2Nav({ t, signedIn, other, current }: { t: V2Copy; signedIn: boolean; other: string; current?: "product" | "who" | "pricing" }) {
  const ar = t.locale === "ar";
  const n = t.nav;
  const base = v2Base(t.locale);
  const start = `/login?lang=${t.locale}`;
  const links = [[`${base}/product`, n.product, "product"], [`${base}/who`, n.who, "who"], [`${base}/pricing`, n.pricing, "pricing"], [`${base}#faq`, n.faq, "faq"]] as const;
  return (
    <nav className={cx(wrap, "flex h-[72px] items-center gap-4")} aria-label={ar ? "الرئيسية" : "Main"}>
      <a href={base} aria-label={ar ? "انترو" : "Intro"} className="shrink-0"><Wordmark lang={t.locale} tone="paper" className={ar ? "h-[30px]" : "h-[24px]"} /></a>
      <div className="ms-4 hidden items-center gap-1 lg:flex">
        {links.map(([href, label, key]) => (
          <a key={href} href={href} aria-current={current === key ? "page" : undefined}
            className={cx("rounded-full px-3 py-1.5 text-[14px] font-medium hover:bg-white/10 hover:text-white", current === key ? "bg-white/10 text-white" : "text-white/75")}>{label}</a>
        ))}
      </div>
      <span className="flex-1" />
      <details className="group relative lg:hidden">
        <summary className="flex h-10 cursor-pointer list-none items-center gap-1.5 rounded-full px-3 text-[14px] font-medium text-white/85 outline outline-1 -outline-offset-1 outline-white/25" aria-label={ar ? "القائمة" : "Menu"}>
          <Icon name="menu" size={16} />{ar ? "القائمة" : "Menu"}
        </summary>
        <div className="absolute end-0 top-12 z-20 flex w-[230px] flex-col rounded-[16px] bg-white p-2 text-ink shadow-[0_24px_60px_-20px_#00000080]">
          {links.map(([href, label]) => <a key={href} href={href} className="rounded-[10px] px-3 py-2.5 text-[15px] font-medium hover:bg-surface">{label}</a>)}
          {!signedIn && <a href={start} className="rounded-[10px] px-3 py-2.5 text-[15px] font-medium hover:bg-surface">{n.signIn}</a>}
        </div>
      </details>
      <a href={other} lang={ar ? "en" : "ar"} className={cx("text-[14px] font-medium text-white/75 hover:text-white", ar ? "font-latin" : "font-ar")}>{n.other.label}</a>
      {signedIn ? (
        <a href={`/home?lang=${t.locale}`} className="flex h-10 items-center rounded-full bg-white px-4 text-[14px] font-medium text-[#0f2a20]">{n.myAccount}</a>
      ) : (
        <>
          <a href={start} className="hidden text-[14px] font-medium text-white/85 hover:text-white sm:block">{n.signIn}</a>
          <a href={start} className="flex h-10 items-center rounded-full bg-white px-4 text-[14px] font-medium text-[#0f2a20]">{n.cta}</a>
        </>
      )}
    </nav>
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
