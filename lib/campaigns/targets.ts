import type { DirectoryCompany, SizeBand } from "./directory";
import { CITIES, type CampaignGoal } from "./goals";
import { cityMatches, fits, type Targeting } from "./targeting";

const SIZE_RANK: Record<SizeBand, number> = { large: 0, mid: 1, small: 2, unknown: 3 };

export interface TargetResult {
  companies: DirectoryCompany[];
  /** Every company that fits, before the limit. */
  total: number;
  /** Companies that fit everything but a city filter, because we don't know their city yet. */
  unknownCity: number;
}

/**
 * Lowercase, punctuation to spaces, and the Arabic letters spelled more than
 * one way folded together (ة/ه, أ/إ/آ/ا, ى/ي), so "قهوة" and "قهوه" match.
 */
/** The Arabic name of a CITIES city given in English ("Riyadh" → "الرياض"). */
const cityAr = (en: string) => CITIES.find((c) => c.en.toLowerCase() === en.toLowerCase())?.ar ?? en;

const norm = (v: string) =>
  v.toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")
    .replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/**
 * The companies for a goal, best first. A filter over the directory and a
 * fixed order, no model call: hiring now, then the names people know, then
 * the bigger company, then how often searches returned it, then the name.
 * A local-business goal reads the places cached from Find places, kept to
 * the city asked for.
 */
export function findTargets(all: DirectoryCompany[], goal: CampaignGoal, opts: { city?: string; limit?: number; filter?: Targeting } = {}): TargetResult {
  const filter = opts.filter ?? {};
  let unknownCity = 0;
  const q = goal.query;
  const sectors = new Set(q.sectors ?? []);
  const kinds = new Set(q.kinds ?? []);
  const sizes = new Set(q.sizes ?? []);
  const placeWords = q.places ? q.places.match.map(norm) : [];
  const city = opts.city ? norm(opts.city) : "";

  const matches = all.filter((c) => {
    if (q.places) {
      if (c.source !== "places") return false;
      const text = norm(`${c.category ?? ""} ${c.name}`);
      if (!placeWords.some((w) => text.includes(w))) return false;
      if (city && !norm(c.city ?? "").includes(city) && !norm(c.city ?? "").includes(norm(cityAr(opts.city!)))) return false;
      if (filter.cities?.length && !cityMatches(c.city, filter.cities)) return false;
      return true;
    }
    if (c.source === "places") return false;
    if (sectors.size && !sectors.has(c.sector)) return false;
    if (kinds.size && !(c.kind && kinds.has(c.kind))) return false;
    if (sizes.size && !sizes.has(c.size)) return false;
    if (q.topBrands && !(c.tier && c.tier <= 2)) return false;
    if (q.hiring && !(c.openJobs && c.openJobs > 0)) return false;
    const f = fits(c, filter);
    if (f.unknownCity) unknownCity++;
    return f.ok;
  });

  const ranked = matches.sort(
    (a, b) =>
      (b.openJobs ?? 0) - (a.openJobs ?? 0) ||
      (a.tier ?? 9) - (b.tier ?? 9) ||
      SIZE_RANK[a.size] - SIZE_RANK[b.size] ||
      Number(Boolean(b.nameAr)) - Number(Boolean(a.nameAr)) ||
      a.name.localeCompare(b.name),
  );
  const limit = Math.min(Math.max(opts.limit ?? 50, 1), 200);
  return { companies: ranked.slice(0, limit), total: ranked.length, unknownCity };
}
