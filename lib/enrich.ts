import { env } from "cloudflare:workers";
import * as repo from "@/lib/db/repo";
import { isMarket } from "@/lib/search/markets";
import { SearchError, companyDomainFor, lookupEmail, searchNews, type Outcome } from "@/lib/search/service";
import type { AccountGate } from "@/worker/account-gate";

type Lead = NonNullable<Awaited<ReturnType<typeof repo.getLead>>>;

export interface Revealed { email: string | null; status: string; charged: boolean }

/**
 * Finds a lead's work email. One credit, reserved in the account's AccountGate
 * before the lookup (so two reveals can't share the last credit) and refunded
 * when nothing usable is found. A lead already revealed costs nothing.
 * Returns null when the account has no credit left.
 */
export async function revealEmail(accountId: string, lead: Lead, domain = lead.person.companyDomain): Promise<Revealed | null> {
  if (lead.email && lead.emailStatus !== "not_found") return { email: lead.email, status: lead.emailStatus ?? "unknown", charged: false };
  const namespace = (env as unknown as { ACCOUNT_GATE: DurableObjectNamespace<AccountGate> }).ACCOUNT_GATE;
  const gate = namespace.get(namespace.idFromName(accountId));
  const outcome = await gate.reveal({ accountId, personId: lead.personId });
  // RPC results lose the union's narrowing; read it as plain data.
  const reserved = { ok: Boolean(outcome.ok), charged: Boolean((outcome as { charged?: boolean }).charged) };
  if (!reserved.ok) return null;
  try {
    const found = await lookupEmail(accountId, {
      fullName: lead.person.latin,
      domain: domain ?? undefined,
      linkedinUrl: lead.person.linkedinUrl ?? undefined,
    });
    await repo.recordReveal({ accountId, leadId: lead.id, personId: lead.personId, email: found.email, status: found.verdict });
    const usable = Boolean(found.email && found.verdict !== "invalid");
    return { email: usable ? found.email : null, status: found.verdict, charged: reserved.charged && usable };
  } catch (error) {
    // The lookup failed outright: give the credit back, then report.
    await repo.recordReveal({ accountId, leadId: lead.id, personId: lead.personId, email: null, status: "not_found" });
    throw error;
  }
}

export interface Enriched {
  domain: string | null;
  email: string | null;
  status: string;
  charged: boolean;
  /** Dated news found for the company, when asked for. */
  news: number | null;
  /** Why the news step didn't run (out of credits, daily limit…); the email still stands. */
  newsError?: string;
  /** Credits this lead took in the end, after refunds. */
  spent: number;
}

/**
 * Fills the gaps in one lead, cheapest first: the company's website (free, so
 * an imported row can be looked up), then the work email (1 credit, refunded
 * when none is found), then, when asked, recent news about the company (1
 * search credit, refunded when there is none). Returns null when the account
 * ran out of credits before the email.
 */
export async function enrichLead(accountId: string, lead: Lead, opts: { news: boolean }): Promise<Enriched | null> {
  const market = isMarket(lead.market) ? lead.market : "SA";
  let domain = lead.person.companyDomain;
  if (!domain && lead.person.company) {
    domain = await companyDomainFor(accountId, lead.person.company, market).catch(() => null);
    if (domain) await repo.fillPersonDomain(lead.personId, domain);
  }
  const revealed = await revealEmail(accountId, lead, domain);
  if (!revealed) return null;
  let news: number | null = null;
  let newsError: string | undefined;
  const trail: Outcome[] = [];
  if (opts.news && !(lead.signals?.length)) {
    try {
      const signals = (await searchNews(accountId, { company: lead.person.company, domain: domain ?? undefined, market }, trail))
        .slice(0, 6).map(({ url, title, source, date, kind }) => ({ url, title, source, date, kind }));
      await repo.saveLeadSignals(lead.id, signals);
      news = signals.length;
    } catch (error) {
      // The email is already paid for and saved; report the news step on its own.
      newsError = error instanceof SearchError ? error.code : "upstream";
    }
  }
  const spent = Number(revealed.charged) + trail.filter((o) => o.billing === "charged").length;
  return { domain, ...revealed, news, spent, ...(newsError && { newsError }) };
}
