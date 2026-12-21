import type { IconKey } from "@/components/site/ui";

/**
 * The app's map, kept short on purpose. The main loop sits at the top with
 * no heading: Home, Search, Leads, Outreach (find people, keep them, write to
 * them). The extra ways to build a list sit in one quiet group under it, and
 * the account (credits, settings) lives at the foot of the sidebar. Search's
 * modes are tabs on the search page itself, so the sidebar doesn't repeat them.
 */

export type NavId = "home" | "search" | "campaigns" | "leads" | "outreach" | "requests" | "billing" | "settings";

export interface NavItem {
  id: NavId;
  href: string;
  icon: IconKey;
  en: string;
  ar: string;
  /** On the phone tab bar. */
  tab?: boolean;
}

export interface NavGroup {
  id: "main" | "more" | "account";
  en: string;
  ar: string;
  items: NavItem[];
}

export const NAV: NavGroup[] = [
  {
    id: "main", en: "", ar: "",
    items: [
      { id: "home", href: "/home", icon: "home", en: "Home", ar: "الرئيسية", tab: true },
      { id: "search", href: "/search", icon: "search", en: "Search", ar: "البحث", tab: true },
      { id: "leads", href: "/leads", icon: "users", en: "Leads", ar: "العملاء المحتملون", tab: true },
      { id: "outreach", href: "/outreach", icon: "send", en: "Outreach", ar: "التواصل", tab: true },
    ],
  },
  {
    id: "more", en: "More ways to build a list", ar: "طرق أخرى لبناء قائمة",
    items: [
      { id: "requests", href: "/requests", icon: "file-text", en: "Full lists", ar: "القوائم الكاملة" },
      { id: "campaigns", href: "/campaigns", icon: "target", en: "Campaigns", ar: "الحملات" },
    ],
  },
  {
    id: "account", en: "Account", ar: "الحساب",
    items: [
      { id: "billing", href: "/billing", icon: "sparkles", en: "Credits", ar: "الرصيد" },
      { id: "settings", href: "/settings", icon: "user-check", en: "Settings", ar: "الإعدادات" },
    ],
  },
];

export const navItems = (): NavItem[] => NAV.flatMap((g) => g.items);
