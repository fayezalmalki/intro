import { findTargets } from "@/lib/campaigns/targets";
import { goalById } from "@/lib/campaigns/goals";
import { campaignUniverse } from "@/lib/campaigns/universe";
import { apiAccount } from "@/lib/search/http";
import { isMarket } from "@/lib/search/markets";

export const dynamic = "force-dynamic";

/**
 * POST { goal, city?, market? } → { companies, total }: a campaign goal's
 * company list, best first. Free: it reads the directory and the company
 * cache, and calls no provider. Widening a list is a normal company search
 * (/api/search) or a Find places search (/api/places), whose results join
 * the cache this reads.
 */
export async function POST(request: Request) {
  const account = await apiAccount(request);
  if (account instanceof Response) return account;
  const body = (await request.json().catch(() => ({}))) as { goal?: string; city?: string; market?: string };
  const goal = goalById(body.goal);
  if (!goal) return Response.json({ error: "bad_query" }, { status: 400 });
  const market = isMarket(body.market) ? body.market : "SA";
  const city = typeof body.city === "string" ? body.city.slice(0, 40) : undefined;
  const result = findTargets(await campaignUniverse(market), goal, { city, limit: 100 });
  return Response.json(result);
}
