/**
 * Fills in where each directory company works, from careers.sa's live job
 * feed: every Saudi city it has open jobs in, most jobs first. The careers
 * registry itself has no city, so without this a city filter finds nothing in
 * the directory and has to wait for a treg search.
 *
 *   npx tsx scripts/import-company-cities.ts /path/to/careers-sa-feed.json
 *
 * The feed is the careers repo's data/agent/careers-sa-feed.json. Only the
 * company's website and each job's normalised city are read. Companies with
 * no jobs in the feed keep what they had.
 */
import { readFileSync, writeFileSync } from "node:fs";
import type { DirectoryCompany } from "../lib/campaigns/directory";

type Job = { city_norm?: string | null; company?: { domain?: string | null } | null };

const path = process.argv[2];
if (!path) {
  console.error("usage: tsx scripts/import-company-cities.ts <careers-sa-feed.json>");
  process.exit(1);
}
const feed = JSON.parse(readFileSync(path, "utf8")) as { jobs?: Job[] };
const domainOf = (v?: string | null) => (v ?? "").trim().toLowerCase().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");

const byDomain = new Map<string, Map<string, number>>();
for (const j of feed.jobs ?? []) {
  const domain = domainOf(j.company?.domain);
  const city = j.city_norm?.trim();
  if (!domain || !city) continue;
  const counts = byDomain.get(domain) ?? new Map<string, number>();
  counts.set(city, (counts.get(city) ?? 0) + 1);
  byDomain.set(domain, counts);
}

const file = new URL("../data/companies-sa.json", import.meta.url);
const dir = JSON.parse(readFileSync(file, "utf8")) as { source: string; generatedAt: string; companies: DirectoryCompany[] };
let filled = 0;
dir.companies = dir.companies.map((c) => {
  const counts = byDomain.get(c.domain);
  if (!counts?.size) return c;
  filled++;
  const cities = [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([city]) => city).slice(0, 12);
  return { ...c, cities };
});
writeFileSync(file, `${JSON.stringify(dir, null, 0).replace(/},{/g, "},\n{")}\n`);
console.log(`cities for ${filled} of ${dir.companies.length} companies`);
