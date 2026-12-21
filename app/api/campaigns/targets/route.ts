import { findTargets } from "@/lib/campaigns/targets";
import { CUSTOM_GOAL, goalById } from "@/lib/campaigns/goals";
import { cleanTargeting } from "@/lib/campaigns/targeting";
import { campaignUniverse } from "@/lib/campaigns/universe";
import { apiAccount } from "@/lib/search/http";
import { isMarket } from "@/lib/search/markets";

export const dynamic = "force-dynamic";

/**
 * POST { goal?, filter?, city?, market? } → { companies, total, unknownCity }:
 * a list's companies, best first: a ready-made goal, narrowed by a city,
 * sector, size and kind filter (or the filter alone). Free: it reads the
 * directory and the company cache, and calls no provider. Widening a list is
 * /api/campaigns/more, or a Find places search, whose results join the cache.
 */
export async function POST(request: Request) {
  const account = await apiAccount(request);
  if (account instanceof Response) return account;
  const body = (await request.json().catch(() => ({}))) as { goal?: string; city?: string; market?: string; filter?: unknown };
  const goal = body.goal ? goalById(body.goal) : CUSTOM_GOAL;
  if (!goal) return Response.json({ error: "bad_query" }, { status: 400 });
  const market = isMarket(body.market) ? body.market : "SA";
  const city = typeof body.city === "string" ? body.city.slice(0, 40) : undefined;
  const result = findTargets(await campaignUniverse(market), goal, { city, limit: 100, filter: cleanTargeting(body.filter) });
  return Response.json(result);
}
