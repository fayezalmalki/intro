import "server-only";
import { env } from "cloudflare:workers";
import * as repo from "./db/repo";
import { GmailError, buildMime, googleClientFrom, openToken, refreshAccess, sendRaw, type GoogleClient } from "./gmail";

/**
 * The server side of a connected mailbox: which OAuth client, which secret,
 * and one send. The protocol pieces are in lib/gmail.ts.
 */
type MailboxEnv = {
  GMAIL_CLIENT_ID?: string; GMAIL_CLIENT_SECRET?: string;
  GOOGLE_CLIENT_ID?: string; GOOGLE_CLIENT_SECRET?: string;
  BETTER_AUTH_URL?: string; BETTER_AUTH_SECRET?: string;
};

const e = () => env as unknown as MailboxEnv;

export function mailboxClient(): GoogleClient | null {
  return googleClientFrom(e());
}

/** Connecting a mailbox is offered only once an OAuth client and the secret exist. */
export function mailboxConfigured(): boolean {
  return Boolean(mailboxClient() && e().BETTER_AUTH_SECRET);
}

export function mailboxSecret(): string {
  return e().BETTER_AUTH_SECRET ?? "";
}

/** Access tokens last an hour; keep one per account for 50 minutes in this isolate. */
const tokens = new Map<string, { token: string; until: number }>();

async function accessTokenFor(conn: repo.MailConnection, client: GoogleClient): Promise<string> {
  const hit = tokens.get(conn.accountId);
  if (hit && hit.until > Date.now()) return hit.token;
  const token = await refreshAccess(client, await openToken(conn.refreshToken, mailboxSecret()));
  tokens.set(conn.accountId, { token, until: Date.now() + 50 * 60_000 });
  return token;
}

/**
 * Sends one message from the account's connected mailbox. A token Google no
 * longer honours marks the connection broken, so the UI asks to reconnect
 * rather than failing every send in a batch.
 */
export async function sendFromMailbox(conn: repo.MailConnection, msg: { to: string; subject: string; body: string; lang: "ar" | "en"; optOutUrl: string; fromName?: string | null }): Promise<string> {
  const client = mailboxClient();
  if (!client) throw new GmailError("upstream", "mailbox_not_configured");
  try {
    const token = await accessTokenFor(conn, client);
    return await sendRaw(token, buildMime({ ...msg, from: { email: conn.email, name: msg.fromName || conn.name } }));
  } catch (error) {
    if (error instanceof GmailError && (error.code === "invalid_grant" || error.code === "insufficient_scope")) {
      tokens.delete(conn.accountId);
      await repo.markMailConnectionBroken(conn.accountId, `${error.code}: ${error.message}`);
    }
    throw error;
  }
}

export function forgetToken(accountId: string): void {
  tokens.delete(accountId);
}
