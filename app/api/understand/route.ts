import { apiAccount } from "@/lib/search/http";
import { understandGoal } from "@/lib/understand";

export const dynamic = "force-dynamic";

/** POST { text } → { goal, domain?, titles } — what a goal line is about (rules, then Claude Haiku). */
export async function POST(request: Request) {
  const account = await apiAccount(request);
  if (account instanceof Response) return account;
  const { text } = (await request.json().catch(() => ({}))) as { text?: string };
  const t = String(text ?? "").trim().slice(0, 300);
  if (!t) return Response.json({ error: "bad_query" }, { status: 400 });
  return Response.json(await understandGoal(t));
}
