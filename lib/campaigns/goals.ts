import type { IconKey } from "@/components/site/ui";
import type { KindKey, SectorKey, SizeBand } from "./directory";

/**
 * Campaign goals («حملات جاهزة»): ready-made company lists, each one a saved
 * filter over the company directory plus who to reach there. The same idea
 * as careers.sa's campaign bundles (app.careers.sa/campaign?t=pif), widened
 * from job seekers to everyone Intro serves: selling into a sector, reaching
 * a kind of company (listed, PIF, startups), local businesses for marketing,
 * partners and investors.
 *
 * The list answers "which companies". What the message says comes from the
 * purpose (lib/campaigns/message.ts), so one list serves a seller and a job
 * seeker alike: PIF companies are customers to one and employers to the other.
 *
 * Ids are public (/campaigns?t=<id>) and shared with careers.sa where the
 * goal is the same (pif, top_brands, startups, listed, banks…). Never rename one.
 */

export type GoalGroup = "segment" | "sector" | "growth" | "local";

export interface GoalQuery {
  sectors?: SectorKey[];
  kinds?: KindKey[];
  sizes?: SizeBand[];
  /** Registry tier 1 and 2: the names everyone knows. */
  topBrands?: boolean;
  /** Only companies with open jobs on careers.sa: growing, with budget. */
  hiring?: boolean;
  /**
   * Local businesses: a Google Maps search, kept to a city (Find places).
   * `match` are the words (either language) that mark a place as this kind
   * of business in its Google category or name: Google calls the same café
   * "Coffee shop", "Cafe", "كافيه" or "مقهى" depending on the place.
   */
  places?: { en: string; ar: string; match: string[] };
}

export interface CampaignGoal {
  id: string;
  group: GoalGroup;
  en: string;
  ar: string;
  hintEn: string;
  hintAr: string;
  icon: IconKey;
  query: GoalQuery;
  /** Who to reach at each company: the title fragment people search matches. */
  role: string;
}

export const GOAL_GROUPS: { id: GoalGroup; en: string; ar: string }[] = [
  { id: "segment", en: "A kind of company", ar: "نوع الشركة" },
  { id: "growth", en: "Growing now", ar: "تنمو الآن" },
  { id: "sector", en: "One sector", ar: "قطاع بعينه" },
  { id: "local", en: "Local businesses", ar: "الأنشطة المحلية" },
];

const sector = (id: string, key: SectorKey, en: string, ar: string, hintEn: string, hintAr: string, icon: IconKey, role = "Head"): CampaignGoal =>
  ({ id, group: "sector", en, ar, hintEn, hintAr, icon, query: { sectors: [key] }, role });

const local = (id: string, en: string, ar: string, q: { en: string; ar: string; match: string[] }, icon: IconKey = "map-pin"): CampaignGoal =>
  ({ id, group: "local", en, ar, hintEn: "From Google Maps, by city", hintAr: "من خرائط Google، حسب المدينة", icon, query: { places: q }, role: "Owner" });

export const CAMPAIGN_GOALS: CampaignGoal[] = [
  // ── a kind of company ─────────────────────────────────────────
  { id: "top_brands", group: "segment", en: "Saudi Arabia's biggest names", ar: "أكبر الأسماء في السعودية", hintEn: "National champions and major groups", hintAr: "الشركات الوطنية والمجموعات الكبرى", icon: "flag", query: { topBrands: true }, role: "Chief" },
  { id: "pif", group: "segment", en: "PIF companies and giga-projects", ar: "شركات صندوق الاستثمارات والمشاريع الكبرى", hintEn: "NEOM, ROSHN, Qiddiya and more", hintAr: "نيوم وروشن والقدية وغيرها", icon: "building", query: { kinds: ["pif"] }, role: "Head" },
  { id: "listed", group: "segment", en: "Listed companies", ar: "شركات مدرجة في السوق الرئيسية", hintEn: "Tadawul main market", hintAr: "تداول، السوق الرئيسية", icon: "trend", query: { kinds: ["listed"] }, role: "Chief" },
  { id: "nomu", group: "segment", en: "Nomu parallel market", ar: "شركات السوق الموازية (نمو)", hintEn: "Fast-growing listed SMEs", hintAr: "شركات متوسطة مدرجة تنمو بسرعة", icon: "sprout", query: { kinds: ["nomu"] }, role: "Chief" },
  { id: "startups", group: "segment", en: "Startups", ar: "الشركات الناشئة", hintEn: "Founders decide fast", hintAr: "المؤسسون يقررون بسرعة", icon: "sparkles", query: { kinds: ["startup"] }, role: "Founder" },
  { id: "multinationals", group: "segment", en: "Multinationals in Saudi Arabia", ar: "شركات عالمية في السعودية", hintEn: "Regional offices", hintAr: "مكاتبها الإقليمية", icon: "globe", query: { kinds: ["multinational"] }, role: "Head" },
  { id: "enterprise", group: "segment", en: "Large enterprises", ar: "الشركات الكبيرة", hintEn: "1,000+ employees", hintAr: "أكثر من ١٠٠٠ موظف", icon: "building", query: { sizes: ["large"] }, role: "Director" },
  { id: "mid_market", group: "segment", en: "Mid-size companies", ar: "الشركات المتوسطة", hintEn: "200 to 1,000 employees", hintAr: "من ٢٠٠ إلى ١٠٠٠ موظف", icon: "users", query: { sizes: ["mid"] }, role: "Head" },

  // ── growing now ───────────────────────────────────────────────
  { id: "hiring", group: "growth", en: "Companies hiring now", ar: "شركات توظّف الآن", hintEn: "Open jobs on careers.sa: growing, with budget", hintAr: "تعلن وظائف الآن: تنمو ولديها ميزانية", icon: "briefcase", query: { hiring: true }, role: "Head" },
  { id: "growing_mid", group: "growth", en: "Growing mid-size companies", ar: "شركات متوسطة تنمو", hintEn: "Mid-size and hiring", hintAr: "متوسطة وتعلن وظائف", icon: "trend", query: { sizes: ["mid"], hiring: true }, role: "Head" },
  { id: "startups_hiring", group: "growth", en: "Startups hiring now", ar: "شركات ناشئة توظّف", hintEn: "Small teams, new budgets", hintAr: "فرق صغيرة وميزانيات جديدة", icon: "sparkles", query: { kinds: ["startup"], hiring: true }, role: "Founder" },

  // ── one sector ────────────────────────────────────────────────
  sector("banks", "finance", "Banks and finance", "البنوك والمالية", "Banks, payments, fintech", "بنوك ومدفوعات وتقنية مالية", "banknote"),
  sector("insurance", "insurance", "Insurance", "شركات التأمين", "Insurance and takaful", "التأمين والتكافل", "shield-check"),
  sector("health", "health", "Healthcare", "الرعاية الصحية", "Hospitals and pharma", "مستشفيات وأدوية", "pulse"),
  sector("big_tech", "tech", "Technology and telecom", "التقنية والاتصالات", "Software, telecom, IT services", "برمجيات واتصالات وخدمات تقنية", "sparkles"),
  sector("energy", "energy", "Energy and petrochemicals", "الطاقة والبتروكيماويات", "Oil, gas, utilities, chemicals", "نفط وغاز ومرافق وكيماويات", "pulse"),
  sector("real_estate", "realestate", "Real estate and construction", "العقار والإنشاءات", "Developers and contractors", "مطورون ومقاولون", "building"),
  sector("industry", "industry", "Industry and materials", "الصناعة والمواد", "Manufacturing and mining", "تصنيع وتعدين", "building"),
  sector("retail", "retail", "Retail and consumer", "التجزئة والاستهلاك", "Stores, brands, e-commerce", "متاجر وعلامات وتجارة إلكترونية", "inbox"),
  sector("food", "food", "Food and agriculture", "الأغذية والزراعة", "Producers and F&B groups", "منتجون ومجموعات أغذية", "sprout"),
  sector("logistics", "logistics", "Logistics and aviation", "اللوجستيات والطيران", "Transport, shipping, airlines", "نقل وشحن وطيران", "send"),
  sector("hospitality", "hospitality", "Hospitality and tourism", "الضيافة والسياحة", "Hotels and tourism", "فنادق وسياحة", "map-pin"),
  sector("consulting", "services", "Professional services", "الخدمات المهنية", "Consulting, legal, audit", "استشارات ومحاماة ومراجعة", "briefcase", "Partner"),
  sector("education", "education", "Education", "التعليم", "Schools, universities, training", "مدارس وجامعات وتدريب", "file-text"),

  // ── local businesses (Find places) ────────────────────────────
  local("cafes", "Cafés and roasteries", "المقاهي والمحامص", { en: "specialty coffee", ar: "مقهى مختص", match: ["coffee", "cafe", "café", "espresso", "roast", "مقهى", "مقاهي", "كافيه", "كافي", "قهوه", "محمصه"] }),
  local("restaurants", "Restaurants", "المطاعم", { en: "restaurants", ar: "مطاعم", match: ["restaurant", "grill", "kitchen", "مطعم", "مطاعم", "مشويات"] }),
  local("clinics", "Clinics", "العيادات", { en: "medical clinics", ar: "عيادات", match: ["clinic", "medical", "dental", "dermatolog", "عياده", "عيادات", "طبي", "اسنان"] }, "pulse"),
  local("gyms", "Gyms and fitness", "النوادي الرياضية", { en: "gyms", ar: "نادي رياضي", match: ["gym", "fitness", "crossfit", "نادي", "رياضي", "جيم", "لياقه"] }),
  local("salons", "Salons and spas", "الصالونات والسبا", { en: "beauty salons", ar: "صالون تجميل", match: ["salon", "spa", "beauty", "barber", "صالون", "سبا", "تجميل", "حلاق"] }),
  local("real_estate_offices", "Real estate offices", "المكاتب العقارية", { en: "real estate agencies", ar: "مكتب عقار", match: ["real estate", "realty", "property", "عقار", "عقاري", "عقارات"] }, "building"),
  local("schools", "Private schools", "المدارس الأهلية", { en: "private schools", ar: "مدارس أهلية", match: ["school", "academy", "مدرسه", "مدارس", "اكاديميه"] }, "file-text"),
  local("hotels", "Hotels", "الفنادق", { en: "hotels", ar: "فنادق", match: ["hotel", "resort", "suites", "فندق", "فنادق", "منتجع"] }),
];

/**
 * A list built from the targeting filters alone (city, sector, size, kind),
 * with no ready-made goal under it. Not in the goal grid; /campaigns?t=custom.
 */
export const CUSTOM_GOAL: CampaignGoal = {
  id: "custom", group: "segment", en: "Your own targeting", ar: "استهداف من اختيارك",
  hintEn: "Any city, sector, size and kind of company", hintAr: "أي مدينة وقطاع وحجم ونوع شركة", icon: "search", query: {}, role: "Head",
};

export function goalById(id: string | null | undefined): CampaignGoal | null {
  if (id === CUSTOM_GOAL.id) return CUSTOM_GOAL;
  return CAMPAIGN_GOALS.find((g) => g.id === id) ?? null;
}

/** Cities a local-business goal searches in. */
export const CITIES: { id: string; en: string; ar: string }[] = [
  { id: "riyadh", en: "Riyadh", ar: "الرياض" },
  { id: "jeddah", en: "Jeddah", ar: "جدة" },
  { id: "dammam", en: "Dammam", ar: "الدمام" },
  { id: "khobar", en: "Khobar", ar: "الخبر" },
  { id: "makkah", en: "Makkah", ar: "مكة" },
  { id: "madinah", en: "Madinah", ar: "المدينة" },
  { id: "taif", en: "Taif", ar: "الطائف" },
  { id: "abha", en: "Abha", ar: "أبها" },
  { id: "tabuk", en: "Tabuk", ar: "تبوك" },
  { id: "buraidah", en: "Buraidah", ar: "بريدة" },
  { id: "alahsa", en: "Al Ahsa", ar: "الأحساء" },
  { id: "jubail", en: "Jubail", ar: "الجبيل" },
  { id: "dhahran", en: "Dhahran", ar: "الظهران" },
  { id: "yanbu", en: "Yanbu", ar: "ينبع" },
  { id: "jazan", en: "Jazan", ar: "جازان" },
  { id: "alula", en: "AlUla", ar: "العلا" },
];

/**
 * Up to four goals for the top of the page, best first, from the use case the
 * account picked at onboarding (lib/site/use-cases.ts); a stranger gets the
 * broad ones.
 */
export function suggestedGoals(useCase?: string | null): string[] {
  const BY_USE_CASE: Record<string, string[]> = {
    sell: ["hiring", "enterprise", "growing_mid"],
    hire: ["big_tech", "banks", "multinationals"],
    partner: ["startups", "nomu", "growing_mid"],
    "enter-market": ["top_brands", "listed", "enterprise"],
    "hire-me": ["hiring", "pif", "top_brands"],
    invest: ["startups_hiring", "nomu", "startups"],
  };
  const out: string[] = [];
  for (const id of [...(BY_USE_CASE[useCase ?? ""] ?? []), "top_brands", "pif", "hiring", "startups"]) {
    if (goalById(id) && !out.includes(id)) out.push(id);
  }
  return out.slice(0, 4);
}
