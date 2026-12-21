import { STAGES, cleanTags, type Stage } from "@/lib/crm";
import * as repo from "@/lib/db/repo";
import { apiAccount } from "@/lib/search/http";

export const dynamic = "force-dynamic";

/** One request moves at most this many leads; the table selects a page at a time. */
const MAX_IDS = 200;

/**
 * POST { ids, op: "stage", stage }, { ids, op: "tag", tag } or
 * { ids, op: "list", listId } (null takes them off their list) → { updated }.
 * The table's bulk bar and the board's drag-and-drop both land here. Each lead
 * is checked against the account inside the repo calls, so foreign ids are
 * skipped, not touched. One statement per lead keeps D1 under its
 * bound-parameter cap however many are selected.
 */
export async function POST(request: Request) {
  const account = await apiAccount(request);
  if (account instanceof Response) return account;
  const b = (await request.json().catch(() => ({}))) as { ids?: unknown; op?: string; stage?: string; tag?: string; listId?: unknown };
  const ids = Array.isArray(b.ids) ? [...new Set(b.ids.map(String).filter(Boolean))].slice(0, MAX_IDS) : [];
  if (!ids.length) return Response.json({ error: "bad_query" }, { status: 400 });

  let updated = 0;
  if (b.op === "stage" && STAGES.includes(b.stage as Stage)) {
    for (const id of ids) if (await repo.setLeadStage(account.id, id, b.stage as Stage)) updated++;
  } else if (b.op === "tag") {
    const [tag] = cleanTags(b.tag);
    if (!tag) return Response.json({ error: "bad_query" }, { status: 400 });
    const leads = await repo.listLeads(account.id);
    const byId = new Map(leads.map((l) => [l.id, l]));
    for (const id of ids) {
      const lead = byId.get(id);
      if (!lead) continue;
      if (!(lead.tags ?? []).includes(tag)) await repo.updateLeadDetails(account.id, id, { tags: cleanTags([...(lead.tags ?? []), tag]) });
      updated++;
    }
  } else if (b.op === "list" && (b.listId === null || typeof b.listId === "string")) {
    const listId = b.listId ? String(b.listId) : null;
    if (listId && !(await repo.getLeadList(account.id, listId))) return Response.json({ error: "not_found" }, { status: 404 });
    for (const id of ids) if (await repo.setLeadList(account.id, id, listId)) updated++;
  } else {
    return Response.json({ error: "bad_query" }, { status: 400 });
  }
  return Response.json({ updated });
}
