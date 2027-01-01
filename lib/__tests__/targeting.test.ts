import { describe, expect, it } from "vitest";
import type { DirectoryCompany } from "../campaigns/directory";
import { CUSTOM_GOAL, goalById } from "../campaigns/goals";
import { listInput } from "../campaigns/lists";
import { apolloFilters, cityIdOf, cleanTargeting, describeTargeting, fits, isEmptyTargeting, sizeBandOfCount } from "../campaigns/targeting";
import { findTargets } from "../campaigns/targets";
import { companiesFromApollo } from "../sourcing/treg";
import { accounts, authUsers } from "../db/schema";
import { reset, testDb } from "../db/testing";
import * as repo from "../db/repo";

const c = (o: Partial<DirectoryCompany>): DirectoryCompany => ({ domain: `${o.name}.sa`, name: "x", sector: "other", size: "unknown", ...o });

describe("targeting", () => {
  it("keeps only known values from untrusted input", () => {
    expect(cleanTargeting({ cities: ["riyadh", "paris"], sizes: ["mid", "huge"], sectors: ["health", "other", 3], kinds: ["pif"] }))
      .toEqual({ cities: ["riyadh"], sizes: ["mid"], sectors: ["health"], kinds: ["pif"] });
    expect(cleanTargeting("nope")).toEqual({});
    expect(isEmptyTargeting(cleanTargeting({ cities: [] }))).toBe(true);
  });

  it("matches cities however they are written", () => {
    expect(cityIdOf("Al Khobar, Eastern Province")).toBe("khobar");
    expect(cityIdOf("الرياض")).toBe("riyadh");
    expect(cityIdOf("Jiddah")).toBe("jeddah");
    expect(cityIdOf("Cairo")).toBeUndefined();
  });

  it("filters by sector, size, kind and city, and counts companies whose city we don't know", () => {
    const t = cleanTargeting({ sectors: ["health"], sizes: ["large"], cities: ["riyadh"] });
    expect(fits(c({ name: "a", sector: "health", size: "large", city: "Riyadh" }), t)).toEqual({ ok: true });
    expect(fits(c({ name: "b", sector: "health", size: "large" }), t)).toEqual({ ok: false, unknownCity: true });
    expect(fits(c({ name: "c", sector: "health", size: "mid", city: "Riyadh" }), t).ok).toBe(false);
    expect(fits(c({ name: "d", sector: "tech", size: "large", city: "Riyadh" }), t).ok).toBe(false);
    expect(fits(c({ name: "e", kind: "pif" }), { kinds: ["listed"] }).ok).toBe(false);
    // Where it has jobs (careers.sa) counts as being in that city.
    expect(fits(c({ name: "f", sector: "health", size: "large", cities: ["Jeddah", "Madinah"] }), { cities: ["madinah"] })).toEqual({ ok: true });
  });

  it("narrows a ready-made list, or builds one from the filter alone", () => {
    const list = [
      c({ name: "a", kind: "pif", sector: "realestate", city: "Riyadh" }),
      c({ name: "b", kind: "pif", sector: "realestate", city: "Jeddah" }),
      c({ name: "c", kind: "pif", sector: "realestate" }),
      c({ name: "d", sector: "realestate", city: "Riyadh", size: "mid" }),
    ];
    const pif = findTargets(list, goalById("pif")!, { filter: { cities: ["riyadh"] } });
    expect(pif.companies.map((x) => x.name)).toEqual(["a"]);
    expect(pif.unknownCity).toBe(1);
    expect(findTargets(list, CUSTOM_GOAL, { filter: { sizes: ["mid"] } }).companies.map((x) => x.name)).toEqual(["d"]);
    expect(findTargets(list, CUSTOM_GOAL).total).toBe(4);
    expect(goalById("custom")).toBe(CUSTOM_GOAL);
  });

  it("turns into the treg company search's filters", () => {
    expect(apolloFilters({ cities: ["riyadh", "jeddah"], sizes: ["mid"], sectors: ["insurance"] })).toEqual({
      locations: ["Riyadh, Saudi Arabia", "Jeddah, Saudi Arabia"],
      sizes: ["201,500", "501,1000"],
      tags: ["insurance", "takaful"],
    });
    expect(apolloFilters({}).locations).toEqual(["Saudi Arabia"]);
  });

  it("names itself and sizes headcounts like the directory does", () => {
    expect(describeTargeting({ cities: ["riyadh"], sectors: ["health"], sizes: ["large"] }, "en")).toBe("Riyadh · Healthcare · 1,000+");
    expect(sizeBandOfCount(1500)).toBe("large");
    expect(sizeBandOfCount(300)).toBe("mid");
    expect(sizeBandOfCount(40)).toBe("small");
    expect(sizeBandOfCount(undefined)).toBe("unknown");
  });
});

describe("the treg company search's answer", () => {
  it("reads companies with a website, their city and headcount, and the total", () => {
    const r = companiesFromApollo({
      organizations: [
        { name: "Tabby", primary_domain: "tabby.ai", industry: "financial services", estimated_num_employees: 900, city: "Riyadh", linkedin_url: "http://www.linkedin.com/company/tabby" },
        { name: "No Site" },
        { name: "Dup", website_url: "https://www.tabby.ai/" },
      ],
      pagination: { total_entries: 1234 },
    });
    expect(r.total).toBe(1234);
    expect(r.value).toEqual([{ name: "Tabby", domain: "tabby.ai", industry: "financial services", linkedinUrl: "http://www.linkedin.com/company/tabby", city: "Riyadh", employees: 900, size: "900" }]);
  });
});

describe("list input", () => {
  it("cleans a list body", () => {
    expect(listInput({ name: "  Riyadh clinics ", goal: "nope", targeting: { cities: ["riyadh"] }, companies: ["https://www.A.sa/x", "bad", "a.sa"], expected: "12.4" }))
      .toEqual({ name: "Riyadh clinics", goal: null, targeting: { cities: ["riyadh"] }, companies: ["a.sa"], expected: 12 });
    expect(listInput({})).toEqual({});
  });
});

describe("lead lists", () => {
  it("keeps several lists per account, each with its own leads", async () => {
    const db = await testDb();
    await reset(db);
    const [user] = await db.insert(authUsers).values({ email: "l@x.sa", name: "test" }).returning();
    const [account] = await db.insert(accounts).values({ userId: user.id, displayName: "L", initial: "L", email: "l@x.sa" }).returning();
    const a = (await repo.createLeadList(account.id, { name: "Riyadh hospitals", goal: "health", targeting: { cities: ["riyadh"] }, companies: ["x.sa"] }, db))!;
    const b = (await repo.createLeadList(account.id, { name: "Jeddah cafés", goal: "cafes" }, db))!;
    const [lead] = await repo.createManualLeads(account.id, [{ name: "Owner", company: "Brew", listId: b }], "import", db);
    const [other] = await repo.createManualLeads(account.id, [{ name: "Head", company: "Hospital" }], "import", db);
    expect(await repo.setLeadList(account.id, other, a, db)).toBe(true);
    expect(await repo.setLeadList(account.id, other, "not-mine", db)).toBe(false);

    const lists = await repo.listLeadLists(account.id, db);
    expect(lists.map((l) => [l.name, l.leads]).sort()).toEqual([["Jeddah cafés", 1], ["Riyadh hospitals", 1]]);
    expect(lists.find((l) => l.id === a)).toMatchObject({ targeting: { cities: ["riyadh"] }, companies: ["x.sa"] });

    await repo.updateLeadList(account.id, a, { name: "Riyadh big hospitals", targeting: { cities: ["riyadh"], sizes: ["large"] } }, db);
    expect((await repo.getLeadList(account.id, a, db))).toMatchObject({ name: "Riyadh big hospitals", targeting: { sizes: ["large"] } });

    // Deleting a list keeps its leads, under All leads.
    await repo.deleteLeadList(account.id, b, db);
    const left = await repo.listLeads(account.id, db);
    expect(left.find((l) => l.id === lead)?.listId).toBeNull();
    expect(await repo.listLeadLists(account.id, db)).toHaveLength(1);
  });
});
