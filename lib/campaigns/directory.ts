/**
 * The Saudi company directory campaigns are built from. Pure data and pure
 * functions, no database: lib/campaigns/universe.ts merges it with the
 * companies cached from searches and Find places.
 *
 * Seeded from careers.sa's company registry (data/companies-sa.json,
 * refreshed by scripts/import-careers-companies.ts), the same employers
 * careers.sa's own campaign bundles are made of.
 */

export type SizeBand = "large" | "mid" | "small" | "unknown";
/** listed = Tadawul main market; nomu = the parallel market. */
export type KindKey = "listed" | "nomu" | "pif" | "startup" | "multinational" | "government";
export type SectorKey =
  | "finance" | "insurance" | "health" | "tech" | "energy" | "realestate" | "industry" | "retail"
  | "food" | "logistics" | "hospitality" | "media" | "education" | "services" | "government" | "other";

/** Where a company row came from. */
export type CompanySource = "careers" | "search" | "places" | "import";

export interface DirectoryCompany {
  domain: string;
  name: string;
  nameAr?: string;
  sector: SectorKey;
  size: SizeBand;
  kind?: KindKey;
  /** 1 national champion … 4 small; from the careers.sa registry. */
  tier?: number;
  /** Open jobs on careers.sa when the directory was built: a growth signal. */
  openJobs?: number;
  /** Find places rows: the category and city on Google Maps. A search's HQ city. */
  category?: string;
  city?: string;
  /** Saudi cities it has open jobs in on careers.sa, most jobs first: where it operates. */
  cities?: string[];
  source?: CompanySource;
}

export const SECTORS: Record<SectorKey, { en: string; ar: string; provider?: string }> = {
  finance: { en: "Banking and finance", ar: "البنوك والمالية", provider: "Banking" },
  insurance: { en: "Insurance", ar: "التأمين", provider: "Insurance" },
  health: { en: "Healthcare", ar: "الرعاية الصحية", provider: "Hospital & Health Care" },
  tech: { en: "Technology and telecom", ar: "التقنية والاتصالات", provider: "Information Technology & Services" },
  energy: { en: "Energy and petrochemicals", ar: "الطاقة والبتروكيماويات", provider: "Oil & Energy" },
  realestate: { en: "Real estate and construction", ar: "العقار والإنشاءات", provider: "Real Estate" },
  industry: { en: "Industry and materials", ar: "الصناعة والمواد", provider: "Industrial Automation" },
  retail: { en: "Retail and consumer", ar: "التجزئة والاستهلاك", provider: "Retail" },
  food: { en: "Food and agriculture", ar: "الأغذية والزراعة", provider: "Food & Beverages" },
  logistics: { en: "Logistics and transport", ar: "اللوجستيات والنقل", provider: "Logistics and Supply Chain" },
  hospitality: { en: "Hospitality and tourism", ar: "الضيافة والسياحة", provider: "Hospitality" },
  media: { en: "Media and entertainment", ar: "الإعلام والترفيه", provider: "Media Production" },
  education: { en: "Education", ar: "التعليم", provider: "Education Management" },
  services: { en: "Professional services", ar: "الخدمات المهنية", provider: "Management Consulting" },
  government: { en: "Government", ar: "الجهات الحكومية", provider: "Government Administration" },
  other: { en: "Other", ar: "أخرى" },
};

const SECTOR_RULES: [RegExp, SectorKey][] = [
  [/insurance|takaful|تأمين|تكافل/i, "insurance"],
  [/bank|financ|fintech|payment|venture|capital|invest|مصرف|بنك|مالي|تمويل/i, "finance"],
  [/hospitality|hotel|tourism|travel|ضيافة|فندق|سياحة/i, "hospitality"],
  [/health|hospital|pharma|medical|clinic|صح|مستشفى|دواء|طب/i, "health"],
  [/tech|software|telecom|information|internet|computer|تقن|اتصالات|برمج/i, "tech"],
  [/energy|petro|oil|gas|utilit|power|طاقة|نفط|بترو/i, "energy"],
  [/real estate|construction|building|عقار|إنشاء|مقاولات/i, "realestate"],
  [/material|mining|manufactur|industr|chemical|steel|cement|صناع|تعدين|مواد/i, "industry"],
  [/retail|consumer|apparel|e-?commerce|تجزئة|استهلاك/i, "retail"],
  [/food|agri|beverage|restaurant|cafe|coffee|أغذية|زراع|مطعم|مقهى|قهوة/i, "food"],
  [/logistic|transport|shipping|aviation|airline|supply chain|لوجست|نقل|طيران|شحن/i, "logistics"],
  [/media|entertainment|marketing|advertis|إعلام|ترفيه|تسويق/i, "media"],
  [/educat|school|universit|training|تعليم|مدرسة|جامعة|تدريب/i, "education"],
  [/government|public sector|ministry|حكوم|وزارة/i, "government"],
  [/professional|consult|legal|account|services|استشار|خدمات|محاماة/i, "services"],
];

/** A sector key from any sector or industry label, ours or a provider's. */
export function sectorKeyOf(label: string): SectorKey {
  const v = label.trim();
  if (!v) return "other";
  return SECTOR_RULES.find(([rx]) => rx.test(v))?.[1] ?? "other";
}

/** Size band from a provider's headcount label ("1001-5000", "11-50", "10,001+"). */
export function sizeBandOf(label?: string | null): SizeBand {
  const n = Number(/(\d[\d,]*)/.exec(label ?? "")?.[1]?.replace(/,/g, ""));
  if (!Number.isFinite(n) || !label) return "unknown";
  if (n >= 1000) return "large";
  if (n >= 201) return "mid";
  return "small";
}

/** A website as a key: lower case, no scheme, no www, no path. */
export function cleanDomain(v?: string | null): string | null {
  const d = (v ?? "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/[/?#].*$/, "");
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d) ? d : null;
}

/**
 * One list from several sources, one row per website. The first source that
 * knows a fact keeps it, except that a later source fills what is missing:
 * the careers registry knows size and kind; a search knows the industry.
 */
export function mergeCompanies(...lists: DirectoryCompany[][]): DirectoryCompany[] {
  const byDomain = new Map<string, DirectoryCompany>();
  for (const list of lists) {
    for (const c of list) {
      const known = byDomain.get(c.domain);
      if (!known) {
        byDomain.set(c.domain, { ...c });
        continue;
      }
      if (known.sector === "other" && c.sector !== "other") known.sector = c.sector;
      if (known.size === "unknown" && c.size !== "unknown") known.size = c.size;
      known.nameAr ??= c.nameAr;
      known.kind ??= c.kind;
      known.tier ??= c.tier;
      known.category ??= c.category;
      known.city ??= c.city;
      known.cities ??= c.cities;
    }
  }
  return [...byDomain.values()];
}
