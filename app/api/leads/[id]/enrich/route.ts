import * as repo from "@/lib/db/repo";
import { enrichLead } from "@/lib/enrich";
import { apiAccount, apiError } from "@/lib/search/http";

export const dynamic = "force-dynamic";

/**
 * POST { news?: boolean } → { domain, email, status, charged, news, balance }.
 * Fills one lead's gaps (lib/enrich.ts). The leads page calls it once per
 * selected lead, so each charge and refund stays per person and a run can
 * stop the moment credits run out (402).
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const account = await apiAccount(request);
  if (account instanceof Response) return account;
  const { id } = await params;
  const lead = await repo.getLead(account.id, id);
  if (!lead) return Response.json({ error: "not_found" }, { status: 404 });
  const body = (await request.json().catch(() => ({}))) as { news?: unknown };
  try {
    const done = await enrichLead(account.id, lead, { news: body.news === true });
    if (!done) return Response.json({ error: "insufficient_credits" }, { status: 402 });
    return Response.json({ ...done, balance: await repo.creditBalance(account.id) });
  } catch (error) {
    return apiError(error);
  }
}
