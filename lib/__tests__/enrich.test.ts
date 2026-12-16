import { beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { reset, testDb } from "../db/testing";
import * as repo from "../db/repo";
import { accounts, authUsers, people } from "../db/schema";
import type { Database } from "../db";
import { enrichLead } from "../enrich";
import { companyDomainFor } from "../search/service";

describe("enriching imported leads", () => {
  let db: Database;
  let accountId: string;

  beforeEach(async () => {
    db = await testDb();
    await reset(db);
    const [user] = await db.insert(authUsers).values({ email: "e@lumen.sa", name: "e" }).returning();
    const [account] = await db.insert(accounts).values({
      userId: user.id, displayName: "Eman", initial: "E", email: "e@lumen.sa", state: "observer",
    }).returning();
    accountId = account.id;
  });

  const imported = async (company: string) => {
    const [id] = await repo.createManualLeads(accountId, [{ name: "Huda Alzahrani", company }], "import", db);
    return (await repo.getLead(accountId, id, db))!;
  };

  it("finds a company's website only when the name matches", async () => {
    expect(await companyDomainFor(accountId, "Qimma Insurance", "SA")).toBe("qimma-insurance.example");
    expect(await companyDomainFor(accountId, "https://www.lumenpay.example/about", "SA")).toBe("lumenpay.example");
    // A name the provider doesn't know: no guess, even though it returns other companies.
    expect(await companyDomainFor(accountId, "Unknown Bakery Co", "SA")).toBeNull();
  });

  it("fills the domain and email of an imported row, charging one credit", async () => {
    await repo.grantWelcomeCredits(accountId, db);
    const lead = await imported("Qimma Insurance");
    const done = await enrichLead(accountId, lead, { news: false });
    expect(done).toMatchObject({ domain: "qimma-insurance.example", email: "huda.alzahrani@qimma-insurance.example", charged: true, news: null, spent: 1 });
    const [p] = await db.select().from(people).where(eq(people.id, lead.personId));
    expect(p.companyDomain).toBe("qimma-insurance.example");
    expect(await repo.creditBalance(accountId, db)).toBe(repo.WELCOME_CREDITS - 1);
    // Running it again costs nothing.
    const again = await enrichLead(accountId, (await repo.getLead(accountId, lead.id, db))!, { news: false });
    expect(again?.charged).toBe(false);
    expect(await repo.creditBalance(accountId, db)).toBe(repo.WELCOME_CREDITS - 1);
  });

  it("refunds when no email is found and stops with no credit", async () => {
    await repo.grantWelcomeCredits(accountId, db);
    const unknown = await imported("Unknown Bakery Co");
    const miss = await enrichLead(accountId, unknown, { news: false });
    expect(miss).toMatchObject({ domain: null, email: null, charged: false, spent: 0 });
    expect(await repo.creditBalance(accountId, db)).toBe(repo.WELCOME_CREDITS);

    const broke = await db.insert(authUsers).values({ email: "z@x.sa", name: "z" }).returning();
    const [poor] = await db.insert(accounts).values({ userId: broke[0].id, displayName: "Z", initial: "Z", email: "z@x.sa", state: "observer" }).returning();
    const [id] = await repo.createManualLeads(poor.id, [{ name: "Omar Zaid", company: "Lumen Pay" }], "import", db);
    expect(await enrichLead(poor.id, (await repo.getLead(poor.id, id, db))!, { news: false })).toBeNull();
  });

  it("never overwrites a known website", async () => {
    const lead = await imported("Qimma Insurance");
    await repo.fillPersonDomain(lead.personId, "first.example", db);
    await repo.fillPersonDomain(lead.personId, "second.example", db);
    const [p] = await db.select().from(people).where(eq(people.id, lead.personId));
    expect(p.companyDomain).toBe("first.example");
  });
});
