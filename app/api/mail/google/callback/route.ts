import * as repo from "@/lib/db/repo";
import { GMAIL_SEND_SCOPE, NONCE_COOKIE, connectedAddress, exchangeCode, openToken, readState, revoke, sealToken, withParam } from "@/lib/gmail";
import { forgetToken, mailboxClient, mailboxSecret } from "@/lib/mailbox";
import { apiAccount } from "@/lib/search/http";
import { personId } from "@/lib/session";

export const dynamic = "force-dynamic";

/**
 * Google's answer to ./start. Checks the state and the browser's nonce, that
 * the person who comes back is the one who left, and that the send permission
 * was actually ticked (Google lets people untick it); then keeps the refresh
 * token, encrypted. Always lands back on the page that asked, with ?mailbox=.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const back = (next: string, outcome: string) => new Response(null, {
    status: 303,
    headers: { location: new URL(withParam(next, "mailbox", outcome), url).toString(), "set-cookie": `${NONCE_COOKIE}=; Path=/api/mail; Max-Age=0; HttpOnly; Secure; SameSite=Lax`, "cache-control": "no-store" },
  });

  const secret = mailboxSecret();
  const client = mailboxClient();
  const state = secret ? await readState(url.searchParams.get("state") ?? "", secret) : null;
  if (!state || !client) return back("/settings", "failed");
  const cookieNonce = cookie(request.headers.get("cookie"), NONCE_COOKIE);
  const account = await apiAccount(request);
  if (account instanceof Response || personId(account) !== state.accountId || cookieNonce !== state.nonce) return back(state.next, "failed");
  if (url.searchParams.get("error")) return back(state.next, "denied");
  const code = url.searchParams.get("code");
  if (!code) return back(state.next, "failed");

  try {
    const tokens = await exchangeCode(client, code);
    if (!tokens.scope.split(/\s+/).includes(GMAIL_SEND_SCOPE)) {
      await revoke(tokens.refreshToken ?? tokens.accessToken);
      return back(state.next, "scope");
    }
    if (!tokens.refreshToken) return back(state.next, "failed");
    const who = await connectedAddress(tokens.accessToken);
    // Reconnecting replaces the old grant; let Google drop it too.
    const old = await repo.getMailConnection(personId(account));
    await repo.saveMailConnection({ accountId: personId(account), email: who.email, name: who.name, refreshToken: await sealToken(tokens.refreshToken, secret), scope: tokens.scope });
    forgetToken(personId(account));
    if (old) {
      const prev = await openToken(old.refreshToken, secret).catch(() => null);
      if (prev && prev !== tokens.refreshToken) await revoke(prev);
    }
    return back(state.next, "connected");
  } catch (error) {
    console.error("[mailbox] connect failed", (error as Error)?.message ?? error);
    return back(state.next, "failed");
  }
}

function cookie(header: string | null, name: string): string | null {
  for (const part of (header ?? "").split(/;\s*/)) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i) === name) return decodeURIComponent(part.slice(i + 1));
  }
  return null;
}
