import * as repo from "@/lib/db/repo";
import { apiAccount } from "@/lib/search/http";
import { listInput } from "@/lib/campaigns/lists";

export const dynamic = "force-dynamic";

/** PATCH { name?, goal?, targeting?, companies?, expected? } → { ok }: edits one of the caller's lists. */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const account = await apiAccount(request);
  if (account instanceof Response) return account;
  const { id } = await params;
  const input = listInput((await request.json().catch(() => ({}))) as Record<string, unknown>);
  if (input.name === "") return Response.json({ error: "bad_query" }, { status: 400 });
  const ok = await repo.updateLeadList(account.id, id, input);
  return ok ? Response.json({ ok }) : Response.json({ error: "not_found" }, { status: 404 });
}

/** DELETE → removes the list; its leads stay under All leads. */
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const account = await apiAccount(request);
  if (account instanceof Response) return account;
  const { id } = await params;
  await repo.deleteLeadList(account.id, id);
  return Response.json({ ok: true });
}
