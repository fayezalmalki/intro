/**
 * Credit packs, in SAR. One credit = one search or one verified-email reveal.
 * Prices are a starting point to tune: our measured provider cost is about
 * $0.001–$0.025 per search and $0.005 per verified email.
 *
 * Every pack unlocks the whole product; packs differ in how much you can do,
 * never in which tools you get. `fit` and `features` are what the pricing
 * page, the checkout and billing say about each pack, so they must stay true
 * to what the credits buy (see PACK_COSTS).
 */
import { packWindow } from "./expiry";

type L = { en: string; ar: string };

/** What one credit buys, used to turn a pack into "up to N …" lines. */
export const PACK_COSTS = { unlock: 1, search: 1, list: 5 } as const;

export const PACKAGES = [
  {
    id: "starter", credits: 100, sar: 99, en: "Starter", ar: "البداية",
    fit: { en: "Try Intro on one campaign.", ar: "جرّب انترو على حملة وحدة." },
    extra: [] as L[],
  },
  {
    id: "growth", credits: 300, sar: 249, en: "Growth", ar: "النمو", popular: true,
    fit: { en: "A steady month of outreach for one person.", ar: "شهر تواصل منتظم لشخص واحد." },
    extra: [{ en: "Save 16% per credit against Starter", ar: "توفّر 16٪ في الرصيد مقارنةً بالبداية" }] as L[],
  },
  {
    id: "scale", credits: 1000, sar: 699, en: "Scale", ar: "التوسّع",
    fit: { en: "Several campaigns, or a small sales team.", ar: "عدة حملات، أو فريق مبيعات صغير." },
    extra: [{ en: "Lowest price per credit: save 29% against Starter", ar: "أقل سعر للرصيد: توفّر 29٪ مقارنةً بالبداية" }] as L[],
  },
] as const;

export type Pack = (typeof PACKAGES)[number];

/** The "up to N …" lines for a pack, in one language. */
export function packFeatures(p: { id: string; credits: number; extra?: readonly L[] }, lang: "en" | "ar"): string[] {
  const n = p.credits;
  const lists = Math.floor(n / PACK_COSTS.list);
  const fmt = (x: number) => x.toLocaleString("en");
  const lines = lang === "ar"
    ? [`${fmt(n)} رصيد، صالح لمدة ${packWindow(p.id, "ar")}`, `كشف حتى ${fmt(n)} شخص: الاسم ولينكدإن وبريد العمل`, `أو حتى ${fmt(lists)} قائمة كاملة لأهدافك`]
    : [`${fmt(n)} credits, valid for ${packWindow(p.id, "en")}`, `Unlock up to ${fmt(n)} people: name, LinkedIn, work email`, `Or up to ${fmt(lists)} full lists for your goals`];
  return [...lines, ...(p.extra ?? []).map((e) => e[lang])];
}

/** What every pack, and the free account, includes. */
export const INCLUDED: Record<"en" | "ar", string[]> = {
  en: [
    "Free previews of people and companies",
    "Leads board and table, with notes and stages",
    "First messages drafted for each person",
    "Send from your own Gmail, with follow-up reminders",
    "Ready company lists by goal, sector and city",
    "Import a list and find work emails",
    "Work as a team on one shared balance, up to 10 people",
    "Credits back when we find nothing",
    "Leftover credits roll over when you buy again",
  ],
  ar: [
    "معاينة مجانية للأشخاص والشركات",
    "لوحة وجدول للعملاء مع الملاحظات والمراحل",
    "أول رسالة جاهزة لكل شخص",
    "الإرسال من بريدك في Gmail مع تذكير بالمتابعة",
    "قوائم شركات جاهزة حسب الهدف والقطاع والمدينة",
    "ارفع قائمتك ونلقى بريد العمل لكل شخص",
    "اعمل مع فريقك برصيد واحد مشترك، حتى 10 أشخاص",
    "يرجع رصيدك إذا ما لقينا شيئًا",
    "الرصيد المتبقي ينتقل معك لما تشتري مرة ثانية",
  ],
};

/**
 * A 1 SAR pack for checking live payments end to end (Moyasar's minimum).
 * Admins only: never listed to customers, and refused server-side for them.
 */
export const LIVE_TEST_PACK = { id: "live-test", credits: 1, sar: 1, en: "Live payment test", ar: "اختبار الدفع الحي" } as const;

export type PackageId = Pack["id"] | typeof LIVE_TEST_PACK.id;
export const packageById = (id: string, opts: { admin?: boolean } = {}) =>
  PACKAGES.find((p) => p.id === id) ?? (opts.admin && id === LIVE_TEST_PACK.id ? LIVE_TEST_PACK : undefined);

/** Where a pack's Buy button goes: sign-in (and onboarding) first when needed, then straight to checkout. */
export const checkoutHref = (id: string, lang: "en" | "ar") => `/billing/checkout?${new URLSearchParams({ package: id, lang })}`;
