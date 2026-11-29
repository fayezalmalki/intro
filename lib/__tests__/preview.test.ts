import { beforeEach, describe, expect, it } from "vitest";
import { reset, testDb } from "../db/testing";
import * as repo from "../db/repo";
import { accounts, authUsers, ledger } from "../db/schema";
import type { Database } from "../db";
import { previewTitles, rankPreview } from "../preview";
import { TregProvider } from "../sourcing/treg";

describe("free preview: what to search for", () => {
  it("turns a role sentence into a title, and notices a sector", () => {
    expect(previewTitles("heads of claims")).toEqual({ titles: ["head of claims"], industry: undefined });
    expect(previewTitles("Heads of procurement at private hospitals in Riyadh")).toMatchObject({ titles: ["head of procurement"], industry: expect.stringMatching(/^hospital/) });
    expect(previewTitles("").titles).toEqual([]);
  });
  it("puts decision makers first, then people with an email", () => {
    const row = (title: string, hasEmail: boolean) => ({ id: title, firstName: "A", lastMasked: "B***", title, company: "X", hasEmail });
    expect(rankPreview([row("Data Analyst", true), row("CFO", false), row("Head of Claims", true)]).map((p) => p.title)).toEqual(["CFO", "Head of Claims", "Data Analyst"]);
  });
});

describe("treg: free preview, unlock and identify", () => {
  const fake = (body: unknown, cost = 0) => (async () => new Response(JSON.stringify(body), { headers: { "x-treg-cost-micro": String(cost) } })) as typeof fetch;
  it("reads Apollo's masked rows and sends arrays in the query string", async () => {
    let url = "";
    const t = new TregProvider("t", (async (u: RequestInfo | URL) => { url = String(u); return new Response(JSON.stringify({ total_entries: 28, people: [{ id: "abc123", first_name: "Abdullah", last_name_obfuscated: "Ta***b", title: "CFO", has_email: true, organization: { name: "Foodics", primary_domain: "foodics.com" } }] })); }) as typeof fetch);
    const r = await t.previewPeople({ titles: ["head of claims"], orgLocations: ["Saudi Arabia"] }, { maxCostUsd: 0.01, idempotencyKey: "k" });
    expect(url).toContain("person_titles%5B%5D=head+of+claims");
    expect(r.total).toBe(28);
    expect(r.value[0]).toMatchObject({ id: "abc123", firstName: "Abdullah", lastMasked: "Ta***b", companyDomain: "foodics.com", hasEmail: true });
  });
  it("unlocks a person, or returns nothing on a stub", async () => {
    const hit = await new TregProvider("t", fake({ person: { name: "Abdullah Tahboub", first_name: "Abdullah", last_name: "Tahboub", title: "CFO", linkedin_url: "http://www.linkedin.com/in/abdullah", email: "a@foodics.com", email_status: "verified", organization: { name: "Foodics", primary_domain: "foodics.com" } } }, 26000))
      .unlockPerson("abc123", { maxCostUsd: 0.05, idempotencyKey: "k" });
    expect(hit.value).toMatchObject({ name: "Abdullah Tahboub", emailStatus: "valid", linkedinUrl: "https://www.linkedin.com/in/abdullah" });
    const miss = await new TregProvider("t", fake({ person: { first_name: "Abdullah" } })).unlockPerson("abc123", { maxCostUsd: 0.05, idempotencyKey: "k" });
    expect(miss.value).toBeNull();
  });
  it("identifies a company from its domain", async () => {
    const r = await new TregProvider("t", fake([{ matches: [{ company_data: { basic_info: { name: "Foodics", primary_domain: "foodics.com", description: "Restaurant ops", industries: ["IT Services"], employee_count_range: "501-1000", year_founded: 2014 } } }] }]))
      .identifyCompany("foodics.com", { maxCostUsd: 0.01, idempotencyKey: "k" });
    expect(r.value).toMatchObject({ name: "Foodics", industry: "IT Services", size: "501-1000", founded: 2014 });
  });
});

describe("unlock: credits and storage", () => {
  let db: Database;
  let accountId: string;
  const preview = { id: "apollo-1", firstName: "Abdullah", lastMasked: "Ta***b", title: "CFO", company: "Foodics", companyDomain: "foodics.com" };

  beforeEach(async () => {
    db = await testDb();
    await reset(db);
    const [u] = await db.insert(authUsers).values({ email: "n@lumen.sa", name: "x" }).returning();
    const [a] = await db.insert(accounts).values({ userId: u.id, displayName: "N", initial: "N", email: "n@lumen.sa", locale: "en" }).returning();
    accountId = a.id;
    await db.insert(ledger).values({ accountId, delta: 3, reason: "grant", ref: "t" });
  });

  it("saves the masked person once, keeps the credit on a match, and fills in the details", async () => {
    const a = await repo.savePreviewLead({ accountId, preview }, db);
    const b = await repo.savePreviewLead({ accountId, preview }, db);
    expect(b).toEqual(a);
    expect((await repo.getLead(accountId, a.leadId, db))!.person.latin).toBe("Abdullah Ta***b");
    expect(await repo.reserveReveal({ accountId, personId: a.personId }, db)).toEqual({ ok: true, charged: true });
    await repo.recordUnlock({ accountId, leadId: a.leadId, personId: a.personId, found: { name: "Abdullah Tahboub", title: "CFO", linkedinUrl: "https://www.linkedin.com/in/abdullah", email: "a@foodics.com", emailStatus: "valid", company: "Foodics", companyDomain: "foodics.com" } }, db);
    const lead = (await repo.getLead(accountId, a.leadId, db))!;
    expect(lead).toMatchObject({ email: "a@foodics.com", emailStatus: "valid" });
    expect(lead.person).toMatchObject({ latin: "Abdullah Tahboub", linkedinUrl: "https://www.linkedin.com/in/abdullah", seniority: "cxo" });
    expect(await repo.creditBalance(accountId, db)).toBe(2);
    expect(await repo.reserveReveal({ accountId, personId: a.personId }, db)).toEqual({ ok: true, charged: false });
  });

  it("gives the credit back when the person can't be found", async () => {
    const a = await repo.savePreviewLead({ accountId, preview }, db);
    await repo.reserveReveal({ accountId, personId: a.personId }, db);
    await repo.recordUnlock({ accountId, leadId: a.leadId, personId: a.personId, found: null }, db);
    expect(await repo.creditBalance(accountId, db)).toBe(3);
  });

  it("keeps the credit for a match without an email (name and LinkedIn were delivered)", async () => {
    const a = await repo.savePreviewLead({ accountId, preview }, db);
    await repo.reserveReveal({ accountId, personId: a.personId }, db);
    await repo.recordUnlock({ accountId, leadId: a.leadId, personId: a.personId, found: { name: "Abdullah Tahboub", title: "CFO", emailStatus: "not_found", company: "Foodics" } }, db);
    expect(await repo.creditBalance(accountId, db)).toBe(2);
    expect((await repo.getLead(accountId, a.leadId, db))!.email).toBeNull();
  });

  it("counts previews per scope per day", async () => {
    await repo.recordPreview(["acct:x", "anon"], "people", db);
    await repo.recordPreview(["acct:x"], "company", db);
    expect(await repo.previewsSince("acct:x", "2000-01-01T00:00:00.000Z", db)).toBe(2);
    expect(await repo.previewsSince("anon", "2000-01-01T00:00:00.000Z", db)).toBe(1);
  });
});

describe("free preview: several roles", () => {
  it("splits a comma list into titles", () => {
    expect(previewTitles("heads of claims, CFO, procurement manager").titles).toEqual(["head of claims", "cfo", "procurement manager"]);
  });
});

describe("one search box", async () => {
  const { routeQuery } = await import("../preview");
  it("routes a website, a goal, and a role", () => {
    expect(routeQuery("https://www.Foodics.com/en")).toEqual({ kind: "company", domain: "foodics.com" });
    expect(routeQuery("We sell claims automation and want meetings at insurers")).toEqual({ kind: "list" });
    expect(routeQuery("نبيع برمجيات لشركات التأمين")).toEqual({ kind: "list" });
    expect(routeQuery("head of claims")).toEqual({ kind: "people" });
    expect(routeQuery("  ")).toBeNull();
  });
});

describe("preview ranking", () => {
  it("orders by seniority and doesn't count an HR business partner as a decision maker", () => {
    const row = (title: string) => ({ id: title, firstName: "A", lastMasked: "B***", title, company: "X", hasEmail: false });
    const out = rankPreview([row("People Business Partner"), row("Director of Supply Chain"), row("CEO"), row("Chief Revenue Officer (CRO)")]);
    expect(out.map((p) => p.title)).toEqual(["CEO", "Chief Revenue Officer (CRO)", "Director of Supply Chain", "People Business Partner"]);
    expect(out.find((p) => p.title === "People Business Partner")!.leader).toBe(false);
  });
});
