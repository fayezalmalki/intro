import { beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { reset, testDb } from "../db/testing";
import * as repo from "../db/repo";
import { accounts, authUsers, ledger, pipelineItems, pipelines } from "../db/schema";
import type { Database } from "../db";
import type { Brief } from "../types";

const brief: Brief = { goalType: "job", targetRoles: ["مدير منتج"], seniority: [], industries: [], geos: [], inclusions: [], exclusions: [], summaryAr: "", confidence: 0.9, extractedBy: "claude" };
const row = (key: string, rank: number) => ({ candidateKey: key, rank, fit: "strong" as const, thin: false, why: "w", whyNow: "n", roleRelevance: "r", companyRelevance: "c", timing: "t", leadWith: "l", avoid: "a", opener: "o", channel: "email" as const, status: "proposed" as const, generatedBy: "ai" as const, evidence: [{ url: `https://www.linkedin.com/in/${key}`, title: "Profile", source: "LinkedIn", date: "2026-11-30", assertedBy: "ai" as const }] });
const person = (key: string) => ({ key, name: `Person ${key}`, title: "Head of Product", company: "Co", companyDomain: "co.sa", industries: [], seniority: "head" as const, linkedinUrl: `https://www.linkedin.com/in/${key}`, servedBy: "fake" });

describe("find more on a published list", () => {
  let db: Database;
  let accountId: string;
  let requestId: string;
  beforeEach(async () => {
    db = await testDb();
    await reset(db);
    const [u] = await db.insert(authUsers).values({ email: "f@lumen.sa", name: "F" }).returning();
    const [a] = await db.insert(accounts).values({ userId: u.id, displayName: "F", initial: "F", email: "f@lumen.sa", locale: "ar" }).returning();
    accountId = a.id;
    await db.insert(ledger).values({ accountId, delta: 20, reason: "grant", ref: "welcome" });
    requestId = await repo.createRequest({ accountId, rawText: "Product", brief, sectors: [], slaHours: 72 }, db);
  });

  it("writes round 2 as the next version with the listed people first, and publishes it", async () => {
    const v1 = await repo.writeSourcedPipeline({ requestId, people: ["a", "b"].map(person), rows: [row("a", 1), row("b", 2)], spentMicro: 0, createdBy: "AI · Claude" }, db);
    await repo.autoPublish(v1!, "AI", db);
    const v2 = await repo.writeSourcedPipeline({ requestId, people: ["c"].map(person), rows: [row("c", 1)], spentMicro: 0, createdBy: "AI · Claude", round: 2 }, db);
    expect(await repo.writeSourcedPipeline({ requestId, people: [], rows: [], spentMicro: 0, createdBy: "AI · Claude", round: 2 }, db)).toBe(v2);
    await repo.autoPublish(v2!, "AI", db);
    const [p2] = await db.select().from(pipelines).where(eq(pipelines.id, v2!));
    expect(p2).toMatchObject({ version: 2, status: "published" });
    const items = await db.select().from(pipelineItems).where(eq(pipelineItems.pipelineId, v2!)).orderBy(pipelineItems.rank);
    expect(items).toHaveLength(3);
    expect(items.map((i) => i.rank)).toEqual([1, 2, 3]);
  });

  it("tracks a running round and refunds one that finds no one new", async () => {
    expect(await repo.moreState(accountId, requestId, db)).toEqual({ next: 2, running: false });
    await db.insert(ledger).values({ accountId, delta: -5, reason: "request", ref: repo.requestRef(requestId, 2) });
    expect(await repo.moreState(accountId, requestId, db)).toEqual({ next: 3, running: true });
    await repo.refundRequest(accountId, requestId, db, 2);
    expect(await repo.moreState(accountId, requestId, db)).toEqual({ next: 3, running: false });
    expect(await repo.creditBalance(accountId, db)).toBe(20);
  });
});
