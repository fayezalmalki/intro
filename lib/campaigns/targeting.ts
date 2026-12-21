import { SECTORS, type DirectoryCompany, type KindKey, type SectorKey, type SizeBand } from "./directory";
import { CITIES } from "./goals";

/**
 * Targeting a list by city, sector, size and kind of company, on top of a
 * ready-made goal or on its own. Pure: the same filter runs over the free
 * directory (lib/campaigns/targets.ts) and turns into the paid company search
 * (Apollo through treg) that widens a list.
 */
export interface Targeting {
  sectors?: SectorKey[];
  sizes?: SizeBand[];
  kinds?: KindKey[];
  /** City ids from CITIES. A company matches when its known city is one of them. */
  cities?: string[];
}

export const SIZE_OPTIONS: { id: Exclude<SizeBand, "unknown">; en: string; ar: string; ranges: string[] }[] = [
  { id: "small", en: "Under 200", ar: "أقل من ٢٠٠", ranges: ["1,10", "11,50", "51,200"] },
  { id: "mid", en: "200 to 1,000", ar: "من ٢٠٠ إلى ١٠٠٠", ranges: ["201,500", "501,1000"] },
  { id: "large", en: "1,000+", ar: "+١٠٠٠", ranges: ["1001,5000", "5001,10000", "10001,1000000"] },
];

export const KIND_OPTIONS: { id: KindKey; en: string; ar: string }[] = [
  { id: "listed", en: "Listed", ar: "مدرجة" },
  { id: "nomu", en: "Nomu", ar: "نمو" },
  { id: "pif", en: "PIF", ar: "صندوق الاستثمارات" },
  { id: "startup", en: "Startup", ar: "ناشئة" },
  { id: "multinational", en: "Multinational", ar: "عالمية" },
  { id: "government", en: "Government", ar: "حكومية" },
];

/**
 * Words a company search matches against a company's keywords, name and
 * description (Apollo's q_organization_keyword_tags): one sector, several
 * ways people file it.
 */
export const SECTOR_TAGS: Record<SectorKey, string[]> = {
  finance: ["banking", "financial services", "fintech", "payments"],
  insurance: ["insurance", "takaful"],
  health: ["hospital", "health care", "healthcare", "pharmaceuticals", "clinic"],
  tech: ["information technology", "software", "telecommunications", "saas"],
  energy: ["oil & energy", "oil and gas", "petrochemicals", "utilities", "renewable energy"],
  realestate: ["real estate", "construction", "property development"],
  industry: ["manufacturing", "mining", "industrial", "chemicals"],
  retail: ["retail", "consumer goods", "e-commerce"],
  food: ["food & beverages", "food and beverage", "restaurants", "agriculture"],
  logistics: ["logistics", "supply chain", "transportation", "aviation"],
  hospitality: ["hospitality", "hotels", "tourism"],
  media: ["media", "marketing", "advertising", "entertainment"],
  education: ["education", "e-learning", "training"],
  services: ["management consulting", "legal services", "accounting", "professional services"],
  government: ["government"],
  other: [],
};

const SECTOR_KEYS = Object.keys(SECTORS) as SectorKey[];
const SIZE_KEYS: SizeBand[] = ["small", "mid", "large"];
const KIND_KEYS = KIND_OPTIONS.map((k) => k.id);

const pickAll = <T extends string>(raw: unknown, allowed: readonly T[]): T[] | undefined => {
  if (!Array.isArray(raw)) return undefined;
  const out = [...new Set(raw.filter((v): v is T => typeof v === "string" && (allowed as readonly string[]).includes(v)))];
  return out.length ? out : undefined;
};

/** Targeting from untrusted input (a request body, a saved row): unknown values dropped. */
export function cleanTargeting(raw: unknown): Targeting {
  const r = (raw ?? {}) as Record<string, unknown>;
  const t: Targeting = {
    sectors: pickAll(r.sectors, SECTOR_KEYS.filter((s) => s !== "other")),
    sizes: pickAll(r.sizes, SIZE_KEYS),
    kinds: pickAll(r.kinds, KIND_KEYS),
    cities: pickAll(r.cities, CITIES.map((c) => c.id)),
  };
  return Object.fromEntries(Object.entries(t).filter(([, v]) => v)) as Targeting;
}

export const isEmptyTargeting = (t: Targeting) => !t.sectors?.length && !t.sizes?.length && !t.kinds?.length && !t.cities?.length;

const norm = (v: string) => v.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** Every way a city may be written on a company row ("Riyadh", "الرياض", "Al Riyadh"). */
const CITY_NAMES: Record<string, string[]> = {
  riyadh: ["riyadh", "الرياض"], jeddah: ["jeddah", "jiddah", "jidda", "جدة", "جده"], dammam: ["dammam", "الدمام"],
  khobar: ["khobar", "al khobar", "الخبر"], makkah: ["makkah", "mecca", "مكة"], madinah: ["madinah", "medina", "المدينة"],
  taif: ["taif", "الطائف"], abha: ["abha", "أبها"], tabuk: ["tabuk", "تبوك"], buraidah: ["buraidah", "buraydah", "بريدة"],
  alahsa: ["al ahsa", "al hasa", "hofuf", "الأحساء", "الهفوف"], jubail: ["jubail", "الجبيل"],
  dhahran: ["dhahran", "الظهران"], yanbu: ["yanbu", "ينبع"], jazan: ["jazan", "jizan", "gizan", "جازان", "جيزان"], alula: ["alula", "al ula", "العلا"],
};

/** Is this city text one of the city ids? */
export function cityMatches(text: string | undefined | null, ids: string[]): boolean {
  if (!text) return false;
  const t = norm(text);
  return ids.some((id) => (CITY_NAMES[id] ?? [id]).some((n) => t.includes(norm(n))));
}

/** The city id a company row's city text names, if any. */
export function cityIdOf(text: string | undefined | null): string | undefined {
  return CITIES.find((c) => cityMatches(text, [c.id]))?.id;
}

/**
 * Does a company fit the targeting? `unknownCity` is set when the only thing
 * that kept it out is that we don't know its city yet, so the page can say how
 * many such companies a city filter hides.
 */
export function fits(c: DirectoryCompany, t: Targeting): { ok: boolean; unknownCity?: boolean } {
  if (t.sectors?.length && !t.sectors.includes(c.sector)) return { ok: false };
  if (t.sizes?.length && !t.sizes.includes(c.size)) return { ok: false };
  if (t.kinds?.length && !(c.kind && t.kinds.includes(c.kind))) return { ok: false };
  if (t.cities?.length) {
    const known = [c.city, ...(c.cities ?? [])].filter((v): v is string => Boolean(v));
    if (!known.length) return { ok: false, unknownCity: true };
    if (!known.some((k) => cityMatches(k, t.cities!))) return { ok: false };
  }
  return { ok: true };
}

/**
 * The paid company search for a targeting: Apollo's organization search
 * filters, as treg's apollo.companies.search takes them. Headquarters city
 * (or the whole country), headcount bands, and sector words.
 */
export function apolloFilters(t: Targeting, country = "Saudi Arabia"): { locations: string[]; sizes: string[]; tags: string[] } {
  const cities = (t.cities ?? []).map((id) => CITIES.find((c) => c.id === id)?.en).filter((v): v is string => Boolean(v));
  return {
    locations: cities.length ? cities.map((c) => `${c}, ${country}`) : [country],
    sizes: (t.sizes ?? []).flatMap((s) => SIZE_OPTIONS.find((o) => o.id === s)?.ranges ?? []),
    tags: [...new Set((t.sectors ?? []).flatMap((s) => SECTOR_TAGS[s]))],
  };
}

/** Size band from a headcount number. Same cut-offs as sizeBandOf. */
export function sizeBandOfCount(n?: number | null): SizeBand {
  if (!n || !Number.isFinite(n)) return "unknown";
  return n >= 1000 ? "large" : n >= 201 ? "mid" : "small";
}

/** A short label for a targeting ("Riyadh · Healthcare · 200 to 1,000"). */
export function describeTargeting(t: Targeting, lang: "ar" | "en"): string {
  const pick = (v: { en: string; ar: string }) => (lang === "ar" ? v.ar : v.en);
  return [
    ...(t.cities ?? []).map((id) => CITIES.find((c) => c.id === id)).filter(Boolean).map((c) => pick(c!)),
    ...(t.sectors ?? []).map((s) => pick(SECTORS[s])),
    ...(t.sizes ?? []).map((s) => SIZE_OPTIONS.find((o) => o.id === s)).filter(Boolean).map((o) => pick(o!)),
    ...(t.kinds ?? []).map((k) => KIND_OPTIONS.find((o) => o.id === k)).filter(Boolean).map((o) => pick(o!)),
  ].join(lang === "ar" ? " · " : " · ");
}
