import { listInput } from "@/lib/campaigns/lists";
import * as repo from "@/lib/db/repo";
import { apiAccount } from "@/lib/search/http";
import { isMarket } from "@/lib/search/markets";

export const dynamic = "force-dynamic";

/** GET → { lists }: the caller's lists, newest first, with their lead counts. */
export async function GET(request: Request) {
  const account = await apiAccount(request);
  if (account instanceof Response) return account;
  return Response.json({ lists: await repo.listLeadLists(account.id) });
}

/**
 * POST { name, goal?, targeting?, companies?, expected?, market? } → { id }.
 * A new list with its own targeting and its own board of leads. Free.
 */
export async function POST(request: Request) {
  const account = await apiAccount(request);
  if (account instanceof Response) return account;
  const b = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const input = listInput(b);
  if (!input.name) return Response.json({ error: "bad_query" }, { status: 400 });
  const id = await repo.createLeadList(account.id, { ...input, name: input.name, market: isMarket(b.market) ? b.market : "SA" });
  if (!id) return Response.json({ error: "limit" }, { status: 409 });
  return Response.json({ id });
}
