import { env } from "cloudflare:workers";
import * as repo from "./db/repo";
import { TregProvider } from "./sourcing/treg";

/** At most this many companies a day, platform-wide (~$0.07 each). */
export const WATCH_DAILY = 40;
/** A company's news and jobs are refreshed at most this often. */
export const WATCH_EVERY_DAYS = 7;

/**
 * The daily watch (worker/index.ts `scheduled`): refresh dated news and open
 * jobs for the companies behind people's open leads, so Home's "Today" can
 * say what just happened there. One call per company serves every account
 * that saved someone at it; it's a platform cost, not the user's credits.
 */
export async function refreshWatched(now = new Date()): Promise<{ companies: number; failed: number }> {
  const token = (env as unknown as { TREG_TOKEN?: string }).TREG_TOKEN;
  if (!token) return { companies: 0, failed: 0 };
  const stale = new Date(now.getTime() - WATCH_EVERY_DAYS * 86_400_000).toISOString();
  const domains = await repo.watchTargets(stale, WATCH_DAILY);
  const treg = new TregProvider(token);
  const day = now.toISOString().slice(0, 10);
  let failed = 0;
  for (let i = 0; i < domains.length; i += 4) {
    await Promise.all(domains.slice(i, i + 4).map(async (domain) => {
      try {
        const r = await treg.findCompanySignals({ domain, limit: 8 }, { maxCostUsd: 0.07, idempotencyKey: `watch:${domain}:${day}` });
        const signals = (r.value ?? []).sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "")).slice(0, 6)
          .map(({ url, title, source, date, kind }) => ({ url, title, source, date, kind }));
        await repo.saveDomainSignals(domain, signals, now);
      } catch (error) {
        failed++;
        console.error(`[watch] ${domain} failed: ${String((error as Error)?.message ?? error).slice(0, 200)}`);
      }
    }));
  }
  return { companies: domains.length, failed };
}

/** Signals dated within `days` of `now` (Riyadh calendar days are close enough here). */
export function recentSignals<T extends { date?: string }>(signals: T[] | null | undefined, now = new Date(), days = 7): T[] {
  const since = new Date(now.getTime() - days * 86_400_000).toISOString().slice(0, 10);
  return (signals ?? []).filter((s) => s.date && s.date.slice(0, 10) >= since).sort((a, b) => String(b.date).localeCompare(String(a.date)));
}
