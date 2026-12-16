import * as repo from "@/lib/db/repo";
import { revealEmail } from "@/lib/enrich";
import { apiAccount, apiError } from "@/lib/search/http";

export const dynamic = "force-dynamic";

/**
 * POST → { email, status, charged, balance }.
 * One credit, reserved before the lookup and refunded when nothing usable is
 * found (lib/enrich.ts). Revealing someone you already revealed is free.
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const account = await apiAccount(request);
  if (account instanceof Response) return account;
  const { id } = await params;
  const lead = await repo.getLead(account.id, id);
  if (!lead) return Response.json({ error: "not_found" }, { status: 404 });
  try {
    const revealed = await revealEmail(account.id, lead);
    if (!revealed) return Response.json({ error: "insufficient_credits" }, { status: 402 });
    return Response.json({ ...revealed, balance: await repo.creditBalance(account.id) });
  } catch (error) {
    return apiError(error);
  }
}
