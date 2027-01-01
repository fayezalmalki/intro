import { beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { reset, testDb } from "../db/testing";
import type { Database } from "../db";
import * as repo from "../db/repo";
import { accounts, authUsers, creditOrders, taxInvoices } from "../db/schema";
import { chainIntact, issueTaxInvoice, parseBuyer, qrPayload, saveBillingDetails, seller, splitVat, taxInvoiceFor } from "../billing/tax-invoice";

const VAT = "300000000000003";
const env = { SELLER_NAME_AR: "شركة اختبار", SELLER_NAME_EN: "Test Co", SELLER_VAT: VAT, SELLER_ADDRESS: "Riyadh" };
const from = seller(env)!;

describe("tax invoices", () => {
  let db: Database;
  let accountId: string;
  const order = async (sar = 99, paidAt = new Date().toISOString()) => (await db.insert(creditOrders).values({ accountId, package: "starter", credits: 100, amountHalalas: sar * 100, status: "paid", paidAt }).returning())[0];
  beforeEach(async () => {
    db = await testDb(); await reset(db);
    const [u] = await db.insert(authUsers).values({ email: "a@x.sa", name: "a" }).returning();
    accountId = (await db.insert(accounts).values({ userId: u.id, displayName: "a", initial: "A", email: "a@x.sa" }).returning())[0].id;
  });

  it("stays off until every seller detail is set and the VAT number is real", () => {
    expect(seller({})).toBeNull();
    expect(seller({ ...env, SELLER_ADDRESS: " " })).toBeNull();
    expect(seller({ ...env, SELLER_VAT: "123" })).toBeNull();
  });

  it("takes the VAT out of the price paid, to the halala", () => {
    expect(splitVat(9900)).toEqual({ net: 8609, vat: 1291, total: 9900 });
    for (const t of [100, 9900, 24900, 69900]) { const s = splitVat(t); expect(s.net + s.vat).toBe(t); }
  });

  it("encodes the QR as five tag-length-value fields, with lengths in bytes", () => {
    const bytes = Uint8Array.from(atob(qrPayload({ sellerName: "شركة", vatNumber: VAT, issuedAt: "2027-01-02T10:00:00.123Z", total: 9900, vat: 1291 })), (c) => c.charCodeAt(0));
    const out: string[] = [];
    for (let i = 0; i < bytes.length; i += 2 + bytes[i + 1]) { expect(bytes[i]).toBe(out.length + 1); out.push(new TextDecoder().decode(bytes.slice(i + 2, i + 2 + bytes[i + 1]))); }
    expect(out).toEqual(["شركة", VAT, "2027-01-02T10:00:00Z", "99.00", "12.91"]);
  });

  it("gives each order one invoice, numbered without gaps even when payments land together", async () => {
    const orders = await Promise.all([order(), order(249), order(699)]);
    await Promise.all([...orders, orders[0]].map((o) => issueTaxInvoice(o, from, db)));
    const rows = await db.select().from(taxInvoices).orderBy(taxInvoices.seq);
    expect(rows.map((r) => r.seq)).toEqual([1, 2, 3]);
    expect(await chainIntact(db)).toBe(true);
    await db.update(taxInvoices).set({ body: rows[1].body.replace("24900", "100") }).where(eq(taxInvoices.seq, 2));
    expect(await chainIntact(db)).toBe(false);
  });

  it("is simplified by default, full for a VAT-registered buyer, and never changes afterwards", async () => {
    const [a, b] = [await order(), await order()];
    expect(await issueTaxInvoice(a, from, db)).toMatchObject({ type: "simplified", number: "INTRO-000001" });
    await saveBillingDetails(accountId, { name: "Buyer Co", vat: "311111111111113", address: "Jeddah" }, db);
    expect(await issueTaxInvoice(b, from, db)).toMatchObject({ type: "full", buyer: { name: "Buyer Co" } });
    expect(await issueTaxInvoice(a, from, db)).toMatchObject({ type: "simplified", buyer: { vat: null } });
  });

  it("outlives the account it was for", async () => {
    const o = await order();
    await issueTaxInvoice(o, from, db);
    await repo.deleteAccount(accountId, db);
    expect(await taxInvoiceFor(o.id, db)).toMatchObject({ total: 9900 });
  });

  it("finds only recent paid orders that still need one", async () => {
    const [done, missing] = [await order(), await order()];
    await order(99, "2026-11-01T00:00:00.000Z");
    await issueTaxInvoice(done, from, db);
    expect((await repo.paidWithoutInvoice(new Date(Date.now() - 86_400_000), db)).map((o) => o.id)).toEqual([missing.id]);
  });

  it("checks the buyer's details", () => {
    expect(parseBuyer({ name: "", vat: "", address: "" })).toEqual({ ok: true, value: { name: null, vat: null, address: null } });
    expect(parseBuyer({ name: "x", vat: "٣٠٠٠٠٠٠٠٠٠٠٠٠٠٣", address: "y" })).toMatchObject({ ok: true, value: { vat: VAT } });
    expect(parseBuyer({ name: "x", vat: "12", address: "y" })).toEqual({ ok: false, reason: "vat" });
    expect(parseBuyer({ name: "", vat: VAT, address: "y" })).toEqual({ ok: false, reason: "needs" });
  });
});
