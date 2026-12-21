import "server-only";
import directory from "@/data/companies-sa.json";
import * as repo from "@/lib/db/repo";
import type { Database } from "@/lib/db";
import { SECTORS, cleanDomain, mergeCompanies, sectorKeyOf, sizeBandOf, type DirectoryCompany, type SectorKey, type SizeBand } from "./directory";
import type { Company } from "@/lib/sourcing/provider";
import type { Place } from "@/lib/sourcing/treg";
import { CITIES } from "./goals";
import { sizeBandOfCount } from "./targeting";

/** The bundled careers.sa directory, read once per isolate. */
const BUNDLED: DirectoryCompany[] = (directory as { companies: DirectoryCompany[] }).companies.map((c) => ({ ...c, source: "careers" as const }));

/**
 * Every company a campaign can draw from in a market: the careers.sa
 * directory (Saudi only) on top, then every company searches and Find places
 * have returned to anyone (company_cache), most seen first.
 */
export async function campaignUniverse(market: string, database?: Database): Promise<DirectoryCompany[]> {
  const cached = await repo.cachedCompanies(market, 5000, database).catch(() => []);
  const fromCache: DirectoryCompany[] = cached.map((r) => ({
    domain: r.domain,
    name: r.name,
    ...(r.nameAr ? { nameAr: r.nameAr } : {}),
    sector: r.sector as SectorKey,
    size: r.size as SizeBand,
    ...(r.category ? { category: r.category } : {}),
    ...(r.city ? { city: r.city } : {}),
    source: r.source,
  }));
  return mergeCompanies(market === "SA" ? BUNDLED : [], fromCache);
}

/** How many companies the bundled directory holds (for the page's count). */
export const BUNDLED_COUNT = BUNDLED.length;

/**
 * Keep what a company search returned. Never throws: caching is a side
 * effect of a search and must not fail one.
 */
export async function cacheSearchCompanies(found: Company[], market: string, sectorHint?: string): Promise<void> {
  const rows = found.flatMap((c) => {
    const domain = cleanDomain(c.domain);
    if (!domain) return [];
    const size = c.employees ? sizeBandOfCount(c.employees) : sizeBandOf(c.size);
    const sector = sectorKeyOf(c.industry || "") === "other"
      ? (sectorHint && sectorHint in SECTORS ? (sectorHint as SectorKey) : sectorKeyOf(sectorHint || ""))
      : sectorKeyOf(c.industry || "");
    return [{ domain, name: c.name, sector, size, ...(c.city ? { city: c.city } : {}) }];
  });
  await repo.cacheCompanies(rows, "search", market).catch((error) => console.error(`[company-cache] search: ${String(error).slice(0, 200)}`));
}

/**
 * Hosts that are not the business's own site: social pages, link-in-bio
 * pages, and ordering/menu platforms shared by many shops (one domain would
 * merge them all into one "company").
 */
const NOT_OWN_SITE = /(^|\.)(instagram\.com|facebook\.com|twitter\.com|x\.com|tiktok\.com|snapchat\.com|linktr\.ee|wa\.me|whatsapp\.com|google\.com|goo\.gl|beacons\.ai|bio\.link|taplink\.cc|linkin\.bio|tryorder\.net|pickandgo\.org|foodics\.com|hungerstation\.com|jahez\.net|mrsool\.co|thechefz\.co|keeta\.com|ninja\.sa|toyou\.io|salla\.sa|zid\.store|wixsite\.com|business\.site)$/;

/** Keep the places Find places returned that have a website. Never throws. */
export async function cachePlaces(places: Place[], market: string, query = ""): Promise<void> {
  const queryCity = CITIES.find((c) => query.toLowerCase().includes(c.en.toLowerCase()) || query.includes(c.ar))?.en;
  const rows = places.flatMap((p) => {
    const domain = cleanDomain(p.website);
    // Social pages and link-in-bio hosts are not the business's own site.
    if (!domain || NOT_OWN_SITE.test(domain)) return [];
    // Google gives the city in either language; the lists filter on the English name.
    const city = CITIES.find((c) => p.city && (p.city.toLowerCase().includes(c.en.toLowerCase()) || p.city.includes(c.ar)))?.en ?? (p.city || queryCity);
    return [{ domain, name: p.name, sector: sectorKeyOf(p.category ?? ""), size: "small", category: p.category, city }];
  });
  await repo.cacheCompanies(rows, "places", market).catch((error) => console.error(`[company-cache] places: ${String(error).slice(0, 200)}`));
}
