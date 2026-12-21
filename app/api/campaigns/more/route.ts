import { SECTORS } from "@/lib/campaigns/directory";
import { CUSTOM_GOAL, goalById } from "@/lib/campaigns/goals";
import { cleanTargeting, isEmptyTargeting } from "@/lib/campaigns/targeting";
import * as repo from "@/lib/db/repo";
import { apiAccount, apiError } from "@/lib/search/http";
import { searchCompaniesTargeted, summarize, type Outcome } from "@/lib/search/service";

export const dynamic = "force-dynamic";

/**
 * POST { goal?, filter, page?, auto? } → { found, total, balance, billing }: more
 * companies for a list from treg (apollo.companies.search) by headquarters
 * city, headcount and sector. The goal's own sectors and sizes count as the
 * filter when the person set none. One search credit, refunded when nothing
 * comes back; what is found joins the shared directory the list reads.
 * `total` is how many companies fit in all: the list's expected size.
 *
 * `auto` is the lookup the page runs by itself when a picked city has few
 * companies yet: free for the person (no credit), still inside the account's
 * daily search count and spend cap, and cached for everyone for a week.
 */
export async function POST(request: Request) {
  const account = await apiAccount(request);
  if (account instanceof Response) return account;
  const body = (await request.json().catch(() => ({}))) as { goal?: string; filter?: unknown; page?: number; auto?: boolean };
  const goal = body.goal ? goalById(body.goal) : CUSTOM_GOAL;
  if (!goal || goal.query.places) return Response.json({ error: "bad_query" }, { status: 400 });
  const filter = cleanTargeting(body.filter);
  const targeting = {
    ...filter,
    sectors: filter.sectors ?? goal.query.sectors?.filter((s) => s in SECTORS),
    sizes: filter.sizes ?? goal.query.sizes?.filter((s) => s !== "unknown"),
  };
  if (isEmptyTargeting(targeting)) return Response.json({ error: "bad_query" }, { status: 400 });
  const trail: Outcome[] = [];
  try {
    const r = await searchCompaniesTargeted(account.id, { targeting, market: "SA", page: Number(body.page) || 1, charge: body.auto !== true }, trail);
    return Response.json({ found: r.companies.length, total: r.total, balance: await repo.creditBalance(account.id), ...summarize(trail) });
  } catch (error) {
    return apiError(error);
  }
}
