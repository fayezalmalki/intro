import { describe, expect, it } from "vitest";
import directory from "../../data/companies-sa.json";
import { cleanDomain, mergeCompanies, sectorKeyOf, sizeBandOf, type DirectoryCompany } from "../campaigns/directory";
import { CAMPAIGN_GOALS, goalById, suggestedGoals } from "../campaigns/goals";
import { composeCampaignMessage, fillMerge, purposeForUseCase } from "../campaigns/message";
import { findTargets } from "../campaigns/targets";
import { reset, testDb } from "../db/testing";
import * as repo from "../db/repo";

const all = (directory as { companies: DirectoryCompany[] }).companies.map((c) => ({ ...c, source: "careers" as const }));

describe("campaign goals", () => {
  it("have unique public ids, every one resolvable", () => {
    const ids = CAMPAIGN_GOALS.map((g) => g.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ["pif", "top_brands", "startups", "listed", "banks", "hiring"]) expect(goalById(id)).not.toBeNull();
  });
  it("suggests four, led by the account's use case", () => {
    expect(suggestedGoals("hire-me")).toEqual(["hiring", "pif", "top_brands", "startups"]);
    expect(suggestedGoals(undefined)).toEqual(["top_brands", "pif", "hiring", "startups"]);
  });
});

describe("the bundled careers.sa directory", () => {
  it("is Saudi companies with websites, one row each", () => {
    expect(all.length).toBeGreaterThan(900);
    expect(new Set(all.map((c) => c.domain)).size).toBe(all.length);
    expect(all.every((c) => cleanDomain(c.domain) === c.domain)).toBe(true);
  });
  it("fills the main lists", () => {
    for (const id of ["pif", "top_brands", "listed", "nomu", "hiring", "real_estate", "big_tech"]) {
      expect(findTargets(all, goalById(id)!).total, id).toBeGreaterThan(10);
    }
  });
});

describe("findTargets", () => {
  const c = (o: Partial<DirectoryCompany>): DirectoryCompany => ({ domain: `${o.name}.sa`, name: "x", sector: "other", size: "unknown", ...o });
  it("ranks hiring first, then known names, then size", () => {
    const list = [c({ name: "a", kind: "pif" }), c({ name: "b", kind: "pif", tier: 1 }), c({ name: "c", kind: "pif", openJobs: 3 }), c({ name: "d", kind: "pif", size: "large" })];
    expect(findTargets(list, goalById("pif")!).companies.map((x) => x.name)).toEqual(["c", "b", "d", "a"]);
  });
  it("finds cafés whatever Google calls them, in either language", () => {
    // Categories and names as Google Maps returned them for "مقهى مختص في الرياض" (2026-12-21).
    const list = [
      c({ name: "حكاية مقهى مختص ومحمصة", category: "مقهى", city: "Riyadh", source: "places" }),
      c({ name: "Unique Drip Cafe", category: "كافيه", city: "Riyadh", source: "places" }),
      c({ name: "Roasting art", category: "محمصة قهوة", city: "Riyadh", source: "places" }),
      c({ name: "Filter Roastery", category: "Coffee shop", city: "الرياض", source: "places" }),
      c({ name: "Coffeehood", category: "مقهى إسبرسو", city: "Riyadh", source: "places" }),
      c({ name: "Gold's Gym", category: "Gym", city: "Riyadh", source: "places" }),
    ];
    expect(findTargets(list, goalById("cafes")!, { city: "Riyadh" }).total).toBe(5);
    expect(findTargets(list, goalById("gyms")!, { city: "Riyadh" }).companies.map((x) => x.name)).toEqual(["Gold's Gym"]);
  });
  it("keeps local-business lists to places in the city asked for", () => {
    const list = [
      c({ name: "Brew", category: "Coffee shop", city: "Riyadh", source: "places" }),
      c({ name: "Bean", category: "Coffee shop", city: "Jeddah", source: "places" }),
      c({ name: "Roasters Co", sector: "food", source: "careers" }),
    ];
    expect(findTargets(list, goalById("cafes")!, { city: "Riyadh" }).companies.map((x) => x.name)).toEqual(["Brew"]);
    expect(findTargets(list, goalById("food")!).companies.map((x) => x.name)).toEqual(["Roasters Co"]);
  });
});

describe("directory helpers", () => {
  it("reads sectors and sizes from provider labels", () => {
    expect(sectorKeyOf("Hospitality & Tourism")).toBe("hospitality");
    expect(sectorKeyOf("Hospital & Health Care")).toBe("health");
    expect(sectorKeyOf("Insurance")).toBe("insurance");
    expect(sizeBandOf("1001-5000")).toBe("large");
    expect(sizeBandOf("201-500")).toBe("mid");
    expect(sizeBandOf(undefined)).toBe("unknown");
    expect(cleanDomain("https://www.Foodics.com/en")).toBe("foodics.com");
  });
  it("merges sources without losing a known fact", () => {
    const [m] = mergeCompanies([{ domain: "a.sa", name: "A", sector: "other", size: "large", kind: "pif" }], [{ domain: "a.sa", name: "A Co", sector: "tech", size: "small" }]);
    expect(m).toMatchObject({ name: "A", sector: "tech", size: "large", kind: "pif" });
  });
});

describe("one message per goal", () => {
  it("leaves {name} and {company} to fill per person", () => {
    const m = composeCampaignMessage({ purpose: "sell", lang: "en", senderName: "Sara", senderCompany: "Fleetly", offer: "fleet tracking" });
    expect(m.subject).toContain("{company}");
    expect(fillMerge(m.body, { name: "Omar", company: "Almarai" })).toMatch(/^Hi Omar,[\s\S]*Almarai with fleet tracking/);
    expect(composeCampaignMessage({ purpose: "job", lang: "ar", senderName: "سارة" }).body).toContain("{company}");
    expect(purposeForUseCase("hire-me")).toBe("job");
  });
});

describe("company cache", () => {
  it("keeps a company once per market, counts repeats and fills blanks", async () => {
    const db = await testDb();
    await reset(db);
    await repo.cacheCompanies([{ domain: "brew.sa", name: "Brew", sector: "other", size: "unknown" }], "places", "SA", db);
    await repo.cacheCompanies([{ domain: "brew.sa", name: "Brew", sector: "food", size: "small", city: "Riyadh" }], "places", "SA", db);
    const [row] = await repo.cachedCompanies("SA", 10, db);
    expect(row).toMatchObject({ domain: "brew.sa", seen: 2, sector: "food", size: "small", city: "Riyadh" });
  });
});
