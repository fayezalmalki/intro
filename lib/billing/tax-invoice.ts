import "server-only";
import { env } from "cloudflare:workers";
import { eq, sql } from "drizzle-orm";
import { db as defaultDb, type Database } from "../db";
import { billingDetails, creditOrders, taxInvoices } from "../db/schema";
import { PACKAGES } from "./packages";

/**
 * Saudi tax invoices, to ZATCA's first ("generation") phase: VAT Implementing
 * Regulations article 53 and the e-invoicing resolution's annex 2. Invoices are
 * numbered without gaps, chained by hash, and never edited or deleted.
 * NOT here: the second phase, where each invoice is also reported to ZATCA. A
 * business joins that when ZATCA says so, based on its yearly VAT sales.
 * A refund made in Moyasar needs a credit note, which is not built either.
 */
export const VAT_RATE = 15;
const isVat = (v: string) => /^3\d{13}3$/.test(v);

export interface Seller { nameAr: string; nameEn: string; vat: string; address: string }
export interface Buyer { name: string | null; vat: string | null; address: string | null }
export interface InvoiceBody {
  number: string;
  /** "full" names a VAT-registered buyer, so they can claim the VAT back. */
  type: "simplified" | "full";
  seller: Seller;
  buyer: Buyer;
  line: { ar: string; en: string; quantity: 1 };
  paidAt: string;
  orderId: string;
  /** Halalas. net + vat = total, which is what the customer paid. */
  net: number; vat: number; total: number;
}
export interface TaxInvoice extends InvoiceBody { id: string; issuedAt: string; hash: string; previousHash: string; qr: string }

/** The registered business, or null until all its details are set (then no tax invoices are issued). */
export function seller(e = env as unknown as Record<string, string | undefined>): Seller | null {
  const [nameAr, nameEn, vat, address] = [e.SELLER_NAME_AR, e.SELLER_NAME_EN, e.SELLER_VAT, e.SELLER_ADDRESS].map((v) => v?.trim() ?? "");
  return nameAr && nameEn && address && isVat(vat) ? { nameAr, nameEn, vat, address } : null;
}

/** Our prices include VAT, as Saudi consumer prices must. */
export function splitVat(total: number) {
  const vat = Math.round((total * VAT_RATE) / (100 + VAT_RATE));
  return { net: total - vat, vat, total };
}

/** ZATCA's QR content: seller, VAT number, time, total and VAT as tag-length-value, in base64. */
export function qrPayload(i: { sellerName: string; vatNumber: string; issuedAt: string; total: number; vat: number }): string {
  const fields = [i.sellerName, i.vatNumber, i.issuedAt.replace(/\.\d+Z$/, "Z"), (i.total / 100).toFixed(2), (i.vat / 100).toFixed(2)];
  const bytes = fields.flatMap((f, n) => {
    let value = new TextEncoder().encode(f);
    // One length byte: drop whole characters, never half of one.
    while (value.length > 255) value = new TextEncoder().encode((f = [...f].slice(0, -1).join("")));
    return [n + 1, value.length, ...value];
  });
  return btoa(String.fromCharCode(...bytes));
}

const sha256 = async (s: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, "0")).join("");
const chain = (row: { id: string; seq: number; issuedAt: string; body: string; previousHash: string }) => sha256([row.seq, row.id, row.issuedAt, row.body, row.previousHash].join("\n"));
const GENESIS = "0".repeat(64);

type Row = typeof taxInvoices.$inferSelect;
function read(row: Row): TaxInvoice {
  const body = JSON.parse(row.body) as InvoiceBody;
  return { ...body, id: row.id, issuedAt: row.issuedAt, hash: row.hash, previousHash: row.previousHash, qr: qrPayload({ sellerName: body.seller.nameAr, vatNumber: body.seller.vat, issuedAt: row.issuedAt, total: body.total, vat: body.vat }) };
}

export async function taxInvoiceFor(orderId: string, database: Database = defaultDb): Promise<TaxInvoice | null> {
  const [row] = await database.select().from(taxInvoices).where(eq(taxInvoices.orderId, orderId)).limit(1);
  return row ? read(row) : null;
}

/** Which of an account's orders have a tax invoice, for labelling the payments list. */
export async function invoicedOrders(accountId: string, database: Database = defaultDb): Promise<Set<string>> {
  return new Set((await database.select({ id: taxInvoices.orderId }).from(taxInvoices).where(eq(taxInvoices.accountId, accountId))).map((r) => r.id));
}

/** Issues the one invoice for a paid order, or returns the one already issued. */
export async function issueTaxInvoice(order: typeof creditOrders.$inferSelect, from: Seller, database: Database = defaultDb, now = new Date()): Promise<TaxInvoice> {
  const details = await getBillingDetails(order.accountId, database);
  const buyer: Buyer = { name: details?.name ?? null, vat: details?.vat ?? null, address: details?.address ?? null };
  const pack = PACKAGES.find((p) => p.id === order.package);
  // Two payments can land together: the loser of a number simply takes the next.
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const done = await taxInvoiceFor(order.id, database);
    if (done) return done;
    const [last] = await database.select({ seq: taxInvoices.seq, hash: taxInvoices.hash }).from(taxInvoices).orderBy(sql`${taxInvoices.seq} desc`).limit(1);
    const seq = (last?.seq ?? 0) + 1;
    const body: InvoiceBody = {
      number: `INTRO-${String(seq).padStart(6, "0")}`, type: buyer.vat ? "full" : "simplified", seller: from, buyer,
      line: { ar: `رصيد انترو: ${order.credits}${pack ? ` (باقة ${pack.ar})` : ""}`, en: `Intro credits: ${order.credits}${pack ? ` (${pack.en} pack)` : ""}`, quantity: 1 },
      paidAt: order.paidAt ?? now.toISOString(), orderId: order.id, ...splitVat(order.amountHalalas),
    };
    const draft = { seq, id: crypto.randomUUID(), orderId: order.id, accountId: order.accountId, issuedAt: now.toISOString(), body: JSON.stringify(body), previousHash: last?.hash ?? GENESIS };
    const [row] = await database.insert(taxInvoices).values({ ...draft, hash: await chain(draft) }).onConflictDoNothing().returning();
    if (row) return read(row);
  }
  throw new Error(`No invoice number for order ${order.id} after 8 tries`);
}

/** Whether every stored invoice is intact, in order and without gaps. */
export async function chainIntact(database: Database = defaultDb): Promise<boolean> {
  let previous = GENESIS, seq = 0;
  for (const row of await database.select().from(taxInvoices).orderBy(taxInvoices.seq)) {
    if (row.seq !== ++seq || row.previousHash !== previous || row.hash !== (await chain(row))) return false;
    previous = row.hash;
  }
  return true;
}

// ── The customer's details ────────────────────────────────────

export async function getBillingDetails(accountId: string, database: Database = defaultDb) {
  const [row] = await database.select().from(billingDetails).where(eq(billingDetails.accountId, accountId)).limit(1);
  return row ?? null;
}

export async function saveBillingDetails(accountId: string, b: Buyer, database: Database = defaultDb): Promise<void> {
  const set = { ...b, updatedAt: new Date().toISOString() };
  await database.insert(billingDetails).values({ accountId, ...set }).onConflictDoUpdate({ target: billingDetails.accountId, set });
}

export function parseBuyer(raw: Record<"name" | "vat" | "address", unknown>): { ok: true; value: Buyer } | { ok: false; reason: "vat" | "needs" } {
  const text = (v: unknown, n: number) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, n) || null;
  const name = text(raw.name, 160), address = text(raw.address, 240);
  // Arabic keyboards type Arabic digits.
  const vat = text(raw.vat, 40)?.replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x660)).replace(/[\s-]/g, "") || null;
  if (vat && !isVat(vat)) return { ok: false, reason: "vat" };
  if (vat && !(name && address)) return { ok: false, reason: "needs" };
  return { ok: true, value: { name, vat, address } };
}
