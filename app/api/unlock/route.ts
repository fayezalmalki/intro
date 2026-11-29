import { env } from "cloudflare:workers";
import * as repo from "@/lib/db/repo";
import { devToolsEnabled } from "@/lib/env";
import { apiAccount } from "@/lib/search/http";
import { isMarket } from "@/lib/search/markets";
import { TregProvider, type UnlockedPerson } from "@/lib/sourcing/treg";
import type { AccountGate } from "@/worker/account-gate";

export const dynamic = "force-dynamic";

/**
 * POST { preview, market } → { leadId, person, email, status, charged, balance }.
 * Unlocks a previewed person: full name, LinkedIn and a work email when one
 * exists, saved to the account's leads. One credit, reserved in the
 * AccountGate; refunded if the provider can't find them. Unlocking someone
 * again is free.
 */
export async function POST(request: Request) {
  const account = await apiAccount(request);
  if (account instanceof Response) return account;
  const body = (await request.json().catch(() => ({}))) as { preview?: Record<string, unknown>; market?: string };
  const p = body.preview ?? {};
  const preview = {
    id: String(p.id ?? "").slice(0, 64), firstName: String(p.firstName ?? "").slice(0, 80), lastMasked: String(p.lastMasked ?? "").slice(0, 40),
    title: String(p.title ?? "").slice(0, 160), company: String(p.company ?? "").slice(0, 160), companyDomain: String(p.companyDomain ?? "").slice(0, 120) || undefined,
  };
  if (!/^[A-Za-z0-9_-]{6,64}$/.test(preview.id) || !preview.firstName) return Response.json({ error: "bad_query" }, { status: 400 });

  const { leadId, personId } = await repo.savePreviewLead({ accountId: account.id, market: isMarket(body.market) ? body.market : "SA", preview });
  const existing = await repo.getLead(account.id, leadId);
  if (existing?.revealedAt) {
    return Response.json({ leadId, person: { name: existing.person.latin, title: existing.person.title, linkedinUrl: existing.person.linkedinUrl }, email: existing.email, status: existing.emailStatus, charged: false, balance: await repo.creditBalance(account.id) });
  }

  const ns = (env as unknown as { ACCOUNT_GATE: DurableObjectNamespace<AccountGate> }).ACCOUNT_GATE;
  const outcome = await ns.get(ns.idFromName(account.id)).reveal({ accountId: account.id, personId });
  const reserved = { ok: Boolean(outcome.ok), charged: Boolean((outcome as { charged?: boolean }).charged) };
  if (!reserved.ok) return Response.json({ error: "insufficient_credits", leadId }, { status: 402 });

  let found: UnlockedPerson | null = null;
  try {
    const token = (env as unknown as { TREG_TOKEN?: string }).TREG_TOKEN;
    if (token) found = (await new TregProvider(token).unlockPerson(preview.id, { maxCostUsd: 0.05, idempotencyKey: `unlock:${account.id}:${preview.id}` })).value;
    else if (devToolsEnabled) found = { name: `${preview.firstName} Example`, title: preview.title, linkedinUrl: `https://www.linkedin.com/in/${preview.firstName.toLowerCase()}-example-${preview.id.slice(-4)}`, email: `${preview.firstName.toLowerCase()}@${preview.companyDomain ?? "example.com"}`, emailStatus: "valid", company: preview.company, companyDomain: preview.companyDomain };
    else return Response.json({ error: "unavailable" }, { status: 503 });
  } catch (error) {
    console.error(`[unlock] failed: ${String((error as Error)?.message ?? error).slice(0, 200)}`);
    await repo.recordUnlock({ accountId: account.id, leadId, personId, found: null });
    return Response.json({ error: "upstream" }, { status: 502 });
  }
  await repo.recordUnlock({ accountId: account.id, leadId, personId, found });
  return Response.json({
    leadId,
    person: found ? { name: found.name, title: found.title, linkedinUrl: found.linkedinUrl } : null,
    email: found?.email && found.emailStatus !== "not_found" ? found.email : null,
    status: found?.emailStatus ?? "not_found",
    charged: reserved.charged && Boolean(found),
    balance: await repo.creditBalance(account.id),
  });
}
