import type { IconKey } from "@/components/site/ui";
import { PRODUCTS, type ProductId } from "@/lib/site/products";

/**
 * The app's map: Home, then the five products under the same names and marks
 * the landing uses (lib/site/products.ts), then the account at the foot of the
 * sidebar. A product that covers several screens lists them under it while it
 * is open. Names only: no URL depends on them.
 */

/** What a page says it is. Search's screens belong to different products, so they also pass their mode. */
export type NavId = "home" | "search" | "company" | "campaigns" | "leads" | "outreach" | "requests" | "billing" | "team" | "settings";
export type SearchScreen = "companies" | "people" | "person" | "news" | "list";

export interface NavLink { id: string; href: string; en: string; ar: string }

/** One set of names for the ways to search: the tabs, the summary line and the sidebar all read these. */
export const SEARCH_NAMES: Record<SearchScreen, { en: string; ar: string }> = {
  companies: { en: "Companies", ar: "شركات" },
  people: { en: "People", ar: "أشخاص" },
  person: { en: "A person", ar: "شخص محدد" },
  news: { en: "News", ar: "أخبار" },
  list: { en: "Full list", ar: "قائمة كاملة" },
};

const search = (mode: SearchScreen, name = SEARCH_NAMES[mode]): NavLink => ({ id: mode, href: `/search?mode=${mode}`, ...name });

const SCREENS: Record<ProductId, { href: string; tab?: boolean; screens: NavLink[] }> = {
  map: {
    href: "/campaigns",
    screens: [{ id: "campaigns", href: "/campaigns", en: "Ready lists", ar: "القوائم الجاهزة" }, search("companies", { en: "Company search", ar: "بحث الشركات" })],
  },
  decide: {
    href: "/search?mode=people", tab: true,
    screens: [search("people"), search("person"), search("list", { en: "New full list", ar: "قائمة كاملة جديدة" }), { id: "requests", href: "/requests", en: "Your full lists", ar: "قوائمك الكاملة" }],
  },
  read: { href: "/search?mode=news", screens: [] },
  write: { href: "/outreach", tab: true, screens: [] },
  follow: { href: "/leads", tab: true, screens: [] },
};

/** `tab` puts a product on the phone's tab bar, beside Home; the rest sit behind More. */
export const NAV_PRODUCTS = PRODUCTS.map((p) => ({ id: p.id, en: p.en, ar: p.ar, icon: p.icon, ...SCREENS[p.id] }));

export const NAV_ACCOUNT: (NavLink & { icon: IconKey })[] = [
  { id: "billing", href: "/billing", icon: "sparkles", en: "Credits", ar: "الرصيد" },
  { id: "team", href: "/team", icon: "users", en: "Team", ar: "الفريق" },
  { id: "settings", href: "/settings", icon: "user-check", en: "Settings", ar: "الإعدادات" },
];

/** Adds the language to a link that may already carry a query. */
export const withLang = (href: string, lang: string): string => `${href}${href.includes("?") ? "&" : "?"}lang=${lang}`;

/** The product a page belongs to, and which of its screens it is. */
export function productOf(on: NavId, mode?: SearchScreen): { product: ProductId | null; screen: string } {
  if (on === "search") return { product: mode === "companies" ? "map" : mode === "news" ? "read" : "decide", screen: mode ?? "people" };
  const product: Partial<Record<NavId, ProductId>> = { campaigns: "map", requests: "decide", company: "read", outreach: "write", leads: "follow" };
  return { product: product[on] ?? null, screen: on };
}
