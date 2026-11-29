import { beforeEach, describe, expect, it } from "vitest";
import { reset, testDb } from "../db/testing";
import * as repo from "../db/repo";
import { accounts, authUsers, creditOrders, ledger, pipelines, requests } from "../db/schema";
import type { Database } from "../db";

describe("admin funnel", () => {
  let db: Database;
  const make = async (email: string, role: "requester" | "admin" = "requester") => {
    const [u] = await db.insert(authUsers).values({ email, name: "x" }).returning();
    const [a] = await db.insert(accounts).values({ userId: u.id, displayName: "N", initial: "N", email, locale: "en", role }).returning();
    return a.id;
  };
  beforeEach(async () => { db = await testDb(); await reset(db); });

  it("counts visitors, then each step of the sign-up cohort", async () => {
    await repo.recordPreview(["ip:aaa", "anon"], "landing", db);
    await repo.recordPreview(["ip:aaa", "anon"], "gtm", db);
    await repo.recordPreview(["ip:bbb", "anon"], "landing", db);
    const searched = await make("a@lumen.sa");
    const unlocked = await make("b@lumen.sa");
    const refunded = await make("c@lumen.sa");
    const payer = await make("d@lumen.sa");
    await make("team@intro.sa", "admin");
    await repo.recordPreview([`acct:${searched}`], "people", db);
    await repo.recordPreview([`acct:${unlocked}`], "company", db);
    await repo.recordPreview([`acct:${payer}`], "people", db);
    await db.insert(ledger).values([
      { accountId: unlocked, delta: -1, reason: "reveal", ref: "reveal:p1" },
      { accountId: refunded, delta: -1, reason: "reveal", ref: "reveal:p2" },
      { accountId: refunded, delta: 1, reason: "refund_reveal", ref: "reveal:p2" },
      { accountId: payer, delta: -1, reason: "reveal", ref: "reveal:p3" },
    ]);
    await db.insert(creditOrders).values({ accountId: payer, package: "starter", credits: 100, amountHalalas: 9900, status: "paid", paidAt: new Date().toISOString() });
    const f = await repo.funnel(30, db);
    expect(f.stages).toEqual({ visitors: 2, signups: 4, searched: 3, unlocked: 2, paid: 1 });
    expect(f.sar).toBe(99);
    expect(f.kinds.find((k) => k.kind === "landing")).toMatchObject({ visitors: 2, members: 0 });
    expect(f.kinds.find((k) => k.kind === "gtm")).toMatchObject({ visitors: 1 });
    expect(f.byDay.at(-1)?.visitors).toBe(2);
  });

  it("tells the queue which drafts are empty and which accounts are managed", async () => {
    const selfServe = await make("e@lumen.sa");
    const managed = await make("m@lumen.sa");
    await db.update(accounts).set({ state: "managed" }).where((await import("drizzle-orm")).eq(accounts.id, managed));
    const due = new Date().toISOString();
    const [r] = await db.insert(requests).values({ accountId: selfServe, requesterName: "E", requesterInitial: "E", rawText: "x", status: "in_sourcing", dueAt: due }).returning();
    await db.insert(pipelines).values({ requestId: r.id, version: 1, source: "ai_generated", status: "draft", createdBy: "AI" });
    const facts = await repo.queueFacts(db);
    expect(facts.draftItems[r.id]).toBe(0);
    expect(facts.managed.has(managed)).toBe(true);
    expect(facts.managed.has(selfServe)).toBe(false);
  });
});
