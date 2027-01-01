import * as repo from "@/lib/db/repo";
import { openToken, revoke, safeNext, withParam } from "@/lib/gmail";
import { forgetToken, mailboxSecret } from "@/lib/mailbox";
import { apiAccount } from "@/lib/search/http";
import { personId } from "@/lib/session";

export const dynamic = "force-dynamic";

/**
 * POST (form) → forgets the connected mailbox and revokes Intro's access at
 * Google. A plain form post from Settings; JSON callers get JSON back.
 */
export async function POST(request: Request) {
  const account = await apiAccount(request);
  if (account instanceof Response) return account;
  const row = await repo.deleteMailConnection(personId(account));
  forgetToken(personId(account));
  if (row) {
    const token = await openToken(row.refreshToken, mailboxSecret()).catch(() => null);
    if (token) await revoke(token);
  }
  if ((request.headers.get("content-type") ?? "").includes("application/json")) return Response.json({ disconnected: Boolean(row) });
  const form = await request.formData().catch(() => null);
  const next = safeNext(String(form?.get("next") ?? "/settings"));
  return Response.redirect(new URL(withParam(next, "mailbox", "disconnected"), request.url), 303);
}
