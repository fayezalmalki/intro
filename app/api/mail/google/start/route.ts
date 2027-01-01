import { NONCE_COOKIE, authUrl, safeNext, signState, withParam } from "@/lib/gmail";
import { mailboxClient, mailboxSecret } from "@/lib/mailbox";
import { apiAccount } from "@/lib/search/http";
import { personId } from "@/lib/session";

export const dynamic = "force-dynamic";

/**
 * GET ?next=/outreach → Google's consent screen, asking only to send mail
 * (gmail.send) and which address it is. Google comes back to ./callback.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const next = safeNext(url.searchParams.get("next"));
  const account = await apiAccount(request);
  if (account instanceof Response) return Response.redirect(new URL(`/login?next=${encodeURIComponent(`/api/mail/google/start?next=${next}`)}`, url), 303);
  const client = mailboxClient();
  if (!client || !mailboxSecret()) return Response.redirect(new URL(withParam(next, "mailbox", "unavailable"), url), 303);

  const nonce = crypto.randomUUID();
  const state = await signState({ accountId: personId(account), nonce, next }, mailboxSecret());
  return new Response(null, {
    status: 303,
    headers: {
      location: authUrl(client, state),
      "set-cookie": `${NONCE_COOKIE}=${nonce}; Path=/api/mail; Max-Age=900; HttpOnly; Secure; SameSite=Lax`,
      "cache-control": "no-store",
    },
  });
}
