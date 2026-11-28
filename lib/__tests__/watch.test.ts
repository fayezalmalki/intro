import { beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { reset, testDb } from "../db/testing";
import * as repo from "../db/repo";
import { accounts, authUsers, leads, people } from "../db/schema";
import type { Database } from "../db";
import { recentSignals } from "../watch";

describe("company watch", () => {
  let db: Database;
  let accountId: string;

  beforeEach(async () => {
    db = await testDb();
    await reset(db);
    const [u] = await db.insert(authUsers).values({ email: "noura@lumen.sa", name: "x" }).returning();
    const [a] = await db.insert(accounts).values({ userId: u.id, displayName: "Noura", initial: "N", email: "noura@lumen.sa", locale: "en" }).returning();
    accountId = a.id;
  });

  async function leadAt(name: string, domain: string | null, stage: "saved" | "closed" = "saved") {
    const [id] = await repo.createManualLeads(accountId, [{ name, company: domain ?? "Unknown", stage }], "manual", db);
    const lead = (await repo.getLead(accountId, id, db))!;
    await db.update(people).set({ companyDomain: domain }).where(eq(people.id, lead.personId));
    return id;
  }

  it("picks each stale company once, skipping closed leads and leads without a domain", async () => {
    await leadAt("Reem", "qimma.sa");
    await leadAt("Faisal", "qimma.sa");
    await leadAt("Omar", "foodics.com", "closed");
    await leadAt("Lama", null);
    const fresh = await leadAt("Sara", "tamara.co");
    await db.update(leads).set({ signalsAt: new Date().toISOString() }).where(eq(leads.id, fresh));
    const stale = new Date(Date.now() - 7 * 86_400_000).toISOString();
    expect(await repo.watchTargets(stale, 10, db)).toEqual(["qimma.sa"]);
  });

  it("writes one company's signals to every lead there", async () => {
    const a = await leadAt("Reem", "qimma.sa");
    const b = await leadAt("Faisal", "Qimma.sa");
    await repo.saveDomainSignals("qimma.sa", [{ url: "u", title: "Hiring a claims lead", source: "Riyadh", date: "2026-11-28", kind: "hiring" }], new Date(), db);
    for (const id of [a, b]) expect((await repo.getLead(accountId, id, db))!.signals?.[0]?.title).toBe("Hiring a claims lead");
  });

  it("keeps only signals from the last week, newest first", () => {
    const now = new Date("2026-11-29T09:00:00Z");
    const out = recentSignals([{ date: "2026-11-10" }, { date: "2026-11-27" }, {}, { date: "2026-11-29" }], now);
    expect(out.map((s) => s.date)).toEqual(["2026-11-29", "2026-11-27"]);
  });
});
