/**
 * Credit expiry. Every pack has a window (Starter 1 month, Growth 3, Scale 6)
 * and the free welcome credits last 14 days. An account has one expiry date:
 * the latest end of any window it has bought or been granted since its last
 * expiry. So buying any pack carries every leftover credit onto the new
 * window (rollover), and a bigger pack keeps credits alive longer, which is
 * the nudge to upgrade. A smaller pack never shortens a longer window.
 *
 * Credits bought or granted before EXPIRY_STARTS start their clock then, so
 * nobody's existing balance vanishes the day this ships.
 *
 * The daily cron (worker/index.ts) writes one `expire` ledger row per expired
 * balance; the balance stays a plain sum over the ledger.
 */
export const EXPIRY_STARTS = "2026-12-21T00:00:00.000Z";

export const EXPIRY_DAYS: Record<string, number> = {
  starter: 30,
  growth: 90,
  scale: 180,
  "live-test": 30,
};
export const WELCOME_EXPIRY_DAYS = 14;
/** Credits an admin adds by hand (a requested pack while card payments were off, a goodwill top-up). */
export const GRANT_EXPIRY_DAYS = 90;

export interface ExpiryRow {
  delta: number;
  reason: string;
  ref: string | null;
  at: string;
  /** The credit order's package, for purchase rows. */
  pack?: string | null;
}

const DAY = 86_400_000;

/** How many days a positive ledger row keeps credits alive, or null if it opens no window (refunds, bonuses). */
export function windowDays(row: Pick<ExpiryRow, "reason" | "ref" | "pack">): number | null {
  if (row.reason === "purchase") return EXPIRY_DAYS[row.pack ?? ""] ?? EXPIRY_DAYS.starter;
  if (row.reason === "grant") return row.ref === "welcome" ? WELCOME_EXPIRY_DAYS : GRANT_EXPIRY_DAYS;
  return null;
}

/**
 * When the account's credits expire, as an ISO string, or null when nothing
 * opened a window since the last expiry. Rows may come in any order.
 */
export function creditsExpireAt(rows: ExpiryRow[]): string | null {
  const lastExpiry = rows.filter((r) => r.reason === "expire").reduce((m, r) => (r.at > m ? r.at : m), "");
  let end = 0;
  for (const r of rows) {
    if (r.delta <= 0 || r.at <= lastExpiry) continue;
    const days = windowDays(r);
    if (days === null) continue;
    const start = Math.max(Date.parse(r.at), Date.parse(EXPIRY_STARTS));
    end = Math.max(end, start + days * DAY);
  }
  return end ? new Date(end).toISOString() : null;
}

/**
 * Whether a positive balance should be expired now. A balance with no open
 * window (only refunds left after an expiry) expires too.
 */
export function isExpired(balance: number, expiresAt: string | null, now = new Date()): boolean {
  if (balance <= 0) return false;
  return !expiresAt || Date.parse(expiresAt) <= now.getTime();
}

/** Days left, rounded up; 0 once expired. */
export function daysLeft(expiresAt: string, now = new Date()): number {
  return Math.max(0, Math.ceil((Date.parse(expiresAt) - now.getTime()) / DAY));
}

/** How long a pack's credits last, in words. */
export function packWindow(id: string, lang: "en" | "ar"): string {
  const months = Math.round((EXPIRY_DAYS[id] ?? 30) / 30);
  if (lang === "ar") return months === 1 ? "شهر واحد" : months === 2 ? "شهرين" : months <= 10 ? `${months} أشهر` : `${months} شهر`;
  return months === 1 ? "1 month" : `${months} months`;
}

export function formatDate(iso: string, lang: "en" | "ar"): string {
  return new Date(iso).toLocaleDateString(lang === "ar" ? "ar-SA-u-ca-gregory-nu-latn" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Riyadh" });
}
