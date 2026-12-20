/**
 * Refreshes data/companies-sa.json, the Saudi company directory campaigns
 * start from, out of careers.sa's company registry (the careers repo's
 * data/agent/companies.json, or the pipeline catalog's companies file).
 *
 *   npx tsx scripts/import-careers-companies.ts /path/to/companies.json
 *
 * Only facts about the company are kept (name, website, sector, size, kind,
 * tier, open jobs). No people, no emails, no pipeline states.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { sectorKeyOf, type DirectoryCompany, type KindKey, type SizeBand } from "../lib/campaigns/directory";

type Row = {
  name?: string; name_ar?: string | null; domain?: string | null; sector_norm?: string | null;
  size_norm?: string | null; type_norm?: string | null; tier?: string | null; open_jobs?: number | null;
  is_recruiter?: boolean;
};

const path = process.argv[2];
if (!path) {
  console.error("usage: tsx scripts/import-careers-companies.ts <careers companies.json>");
  process.exit(1);
}
const raw = JSON.parse(readFileSync(path, "utf8")) as { companies?: Row[] } | Row[];
const rows: Row[] = Array.isArray(raw) ? raw : raw.companies ?? [];

const size = (v?: string | null): SizeBand =>
  v === "10000+" || v === "1001-10000" ? "large" : v === "201-1000" ? "mid" : v === "51-200" || v === "11-50" || v === "1-10" ? "small" : "unknown";
const kind = (v?: string | null): KindKey | undefined =>
  v === "listed_main" ? "listed" : v === "listed_nomu" ? "nomu" : v === "pif" || v === "startup" || v === "multinational" || v === "government" ? v : undefined;
const tier = (v?: string | null) => Number(/^Tier ([1-4])/.exec(v ?? "")?.[1]) || undefined;
const domainOf = (v?: string | null) => (v ?? "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");

const out = new Map<string, DirectoryCompany>();
for (const r of rows) {
  const domain = domainOf(r.domain);
  if (!domain || !r.name || r.is_recruiter) continue;
  const c: DirectoryCompany = {
    domain,
    name: r.name.trim(),
    ...(r.name_ar ? { nameAr: r.name_ar.trim() } : {}),
    sector: sectorKeyOf(r.sector_norm ?? ""),
    size: size(r.size_norm),
    ...(kind(r.type_norm) ? { kind: kind(r.type_norm) } : {}),
    ...(tier(r.tier) ? { tier: tier(r.tier) } : {}),
    ...(r.open_jobs ? { openJobs: r.open_jobs } : {}),
  };
  const known = out.get(domain);
  // Two registry rows on one website: keep the one with more jobs.
  if (!known || (c.openJobs ?? 0) > (known.openJobs ?? 0)) out.set(domain, c);
}

const companies = [...out.values()].sort((a, b) => a.domain.localeCompare(b.domain));
writeFileSync(
  new URL("../data/companies-sa.json", import.meta.url),
  `${JSON.stringify({ source: "careers.sa company registry", generatedAt: new Date().toISOString().slice(0, 10), companies }, null, 0).replace(/},{/g, "},\n{")}\n`,
);
console.log(`wrote ${companies.length} companies`);
