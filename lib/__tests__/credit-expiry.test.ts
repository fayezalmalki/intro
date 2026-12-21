import { beforeEach, describe, expect, it } from "vitest";
import { EXPIRY_STARTS, creditsExpireAt, isExpired } from "../billing/expiry";
import { reset, testDb } from "../db/testing";
import * as repo from "../db/repo";
import { accounts, authUsers, creditOrders, ledger } from "../db/schema";
import type { Database } from "../db";

const DAY = 86_400_000;
const after = (iso: string, days: number) => new Date(Date.parse(iso) + days * DAY).toISOString();
const T0 = "2027-01-10T00:00:00.000Z";

describe("credit expiry windows", () => {
  it("gives each pack its own window and the welcome credits 14 days", () => {
    expect(creditsExpireAt([{ delta: 20, reason: "grant", ref: "welcome", at: T0 }])).toBe(after(T0, 14));
    expect(creditsExpireAt([{ delta: 100, reason: "purchase", ref: "moyasar:a", at: T0, pack: "starter" }])).toBe(after(T0, 30));
    expect(creditsExpireAt([{ delta: 300, reason: "purchase", ref: "moyasar:b", at: T0, pack: "growth" }])).toBe(after(T0, 90));
    expect(creditsExpireAt([{ delta: 1000, reason: "purchase", ref: "moyasar:c", at: T0, pack: "scale" }])).toBe(after(T0, 180));
  });

  it("rolls leftovers onto a new pack, and a smaller pack never shortens a longer window", () => {
    const scale = { delta: 1000, reason: "purchase", ref: "moyasar:c", at: T0, pack: "scale" };
    const laterStarter = { delta: 100, reason: "purchase", ref: "moyasar:d", at: after(T0, 20), pack: "starter" };
    expect(creditsExpireAt([scale, laterStarter])).toBe(after(T0, 180));
    const welcome = { delta: 20, reason: "grant", ref: "welcome", at: T0 };
    const growth = { delta: 300, reason: "purchase", ref: "moyasar:e", at: after(T0, 10), pack: "growth" };
    expect(creditsExpireAt([welcome, growth])).toBe(after(T0, 100));
  });

  it("starts the clock at launch for credits from before it", () => {
    expect(creditsExpireAt([{ delta: 100, reason: "purchase", ref: "moyasar:old", at: "2026-12-01T00:00:00.000Z", pack: "starter" }])).toBe(after(EXPIRY_STARTS, 30));
  });

  it("ignores windows from before the last expiry", () => {
    const rows = [
      { delta: 20, reason: "grant", ref: "welcome", at: T0 },
      { delta: -20, reason: "expire", ref: "x", at: after(T0, 14) },
    ];
    expect(creditsExpireAt(rows)).toBeNull();
    expect(isExpired(3, null)).toBe(true);
    expect(isExpired(0, null)).toBe(false);
  });
});

describe("expireDueCredits", () => {
  let db: Database;
  const make = async (email: string) => {
    const [u] = await db.insert(authUsers).values({ email, name: "x" }).returning();
    const [a] = await db.insert(accounts).values({ userId: u.id, displayName: "N", initial: "N", email, locale: "en" }).returning();
    return a.id;
  };
  beforeEach(async () => { db = await testDb(); await reset(db); });

  it("zeroes only balances whose window has closed, once", async () => {
    const lapsed = await make("a@lumen.sa");
    const fresh = await make("b@lumen.sa");
    await db.insert(creditOrders).values({ accountId: fresh, package: "growth", credits: 300, amountHalalas: 24900, invoiceId: "inv-1", status: "paid" });
    await db.insert(ledger).values([
      { accountId: lapsed, delta: 20, reason: "grant", ref: "welcome", at: T0 },
      { accountId: lapsed, delta: -5, reason: "search", ref: "s1", at: after(T0, 1) },
      { accountId: fresh, delta: 20, reason: "grant", ref: "welcome", at: T0 },
      { accountId: fresh, delta: 300, reason: "purchase", ref: "moyasar:inv-1", at: after(T0, 10) },
    ]);
    const now = new Date(after(T0, 30));
    expect(await repo.expireDueCredits(now, db)).toEqual({ accounts: 1, credits: 15 });
    expect(await repo.creditBalance(lapsed, db)).toBe(0);
    expect(await repo.creditBalance(fresh, db)).toBe(320);
    expect(await repo.creditExpiry(fresh, db)).toBe(after(T0, 100));
    expect(await repo.expireDueCredits(now, db)).toEqual({ accounts: 0, credits: 0 });
  });
});
