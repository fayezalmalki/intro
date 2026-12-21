/**
 * Sending from the user's own Gmail or Google Workspace mailbox.
 *
 * Send-only on purpose: the one Gmail scope asked for is gmail.send, a
 * "sensitive" scope (Google verification, no CASA audit). Reading replies would
 * need a "restricted" scope and a yearly security assessment, so replies land
 * in the user's own inbox and nothing here ever reads mail.
 *
 * The refresh token is the only secret kept, encrypted with AES-GCM under a
 * key derived from BETTER_AUTH_SECRET. Access tokens live for an hour and are
 * fetched again for each batch, never stored.
 *
 * Everything here is plain fetch + WebCrypto, so it runs in the Worker and in
 * tests without a Google SDK.
 */

export const GMAIL_SEND_SCOPE = "https://www.googleapis.com/auth/gmail.send";
/** openid + email tell us which address was connected; neither is sensitive. */
export const MAILBOX_SCOPES = ["openid", "email", GMAIL_SEND_SCOPE] as const;

const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const REVOKE_URL = "https://oauth2.googleapis.com/revoke";
const USERINFO_URL = "https://openidconnect.googleapis.com/v1/userinfo";
const SEND_URL = "https://gmail.googleapis.com/gmail/v1/users/me/messages/send";

export const CALLBACK_PATH = "/api/mail/google/callback";
/** The cookie that ties Google's answer to the browser that asked. */
export const NONCE_COOKIE = "intro_mbx";

export function withParam(path: string, key: string, value: string): string {
  return `${path}${path.includes("?") ? "&" : "?"}${key}=${encodeURIComponent(value)}`;
}

export interface GoogleClient { clientId: string; clientSecret: string; redirectUri: string }

/** The OAuth client for mailbox connections: its own, or the sign-in one. */
export function googleClientFrom(e: { GMAIL_CLIENT_ID?: string; GMAIL_CLIENT_SECRET?: string; GOOGLE_CLIENT_ID?: string; GOOGLE_CLIENT_SECRET?: string; BETTER_AUTH_URL?: string }): GoogleClient | null {
  const clientId = e.GMAIL_CLIENT_ID || e.GOOGLE_CLIENT_ID;
  const clientSecret = e.GMAIL_CLIENT_ID ? e.GMAIL_CLIENT_SECRET : e.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;
  const base = (e.BETTER_AUTH_URL || "https://intro.sa").replace(/\/+$/, "");
  return { clientId, clientSecret, redirectUri: `${base}${CALLBACK_PATH}` };
}

// ── Bytes ─────────────────────────────────────────────────────

const enc = new TextEncoder();
const dec = new TextDecoder();

export function b64url(bytes: Uint8Array | string): string {
  const b = typeof bytes === "string" ? enc.encode(bytes) : bytes;
  let s = "";
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function unb64url(s: string): Uint8Array {
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4));
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function hmacKey(secret: string) {
  return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

async function aesKey(secret: string) {
  const base = await crypto.subtle.importKey("raw", enc.encode(secret), "HKDF", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    { name: "HKDF", hash: "SHA-256", salt: enc.encode("intro.mailbox.v1"), info: enc.encode("refresh-token") },
    base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"],
  );
}

/** "v1.<iv>.<ciphertext>" — a refresh token at rest. */
export async function sealToken(token: string, secret: string): Promise<string> {
  if (!secret) throw new Error("mailbox_secret_missing");
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await aesKey(secret), enc.encode(token)));
  return `v1.${b64url(iv)}.${b64url(ct)}`;
}

export async function openToken(sealed: string, secret: string): Promise<string> {
  const [v, iv, ct] = sealed.split(".");
  if (v !== "v1" || !iv || !ct) throw new Error("mailbox_token_unreadable");
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64url(iv) }, await aesKey(secret), unb64url(ct));
  return dec.decode(pt);
}

// ── The OAuth round trip ──────────────────────────────────────

/** How long someone has on Google's consent screen before the state goes stale. */
const STATE_TTL_MS = 15 * 60_000;

/**
 * The OAuth state: who started the connection, a nonce that must match the
 * browser's cookie (so a link can't connect someone else's mailbox to your
 * account), where to go after, and when it expires. Signed, not secret.
 */
export async function signState(input: { accountId: string; nonce: string; next: string }, secret: string, now = Date.now()): Promise<string> {
  const payload = b64url(JSON.stringify({ a: input.accountId, n: input.nonce, r: input.next, x: now + STATE_TTL_MS }));
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", await hmacKey(secret), enc.encode(`mailbox:${payload}`)));
  return `${payload}.${b64url(sig)}`;
}

export async function readState(state: string, secret: string, now = Date.now()): Promise<{ accountId: string; nonce: string; next: string } | null> {
  const [payload, sig] = state.split(".");
  if (!payload || !sig) return null;
  let ok = false;
  try { ok = await crypto.subtle.verify("HMAC", await hmacKey(secret), unb64url(sig), enc.encode(`mailbox:${payload}`)); } catch { return null; }
  if (!ok) return null;
  try {
    const p = JSON.parse(dec.decode(unb64url(payload))) as { a?: string; n?: string; r?: string; x?: number };
    if (!p.a || !p.n || typeof p.x !== "number" || p.x < now) return null;
    return { accountId: p.a, nonce: p.n, next: safeNext(p.r) };
  } catch {
    return null;
  }
}

/** Only same-site paths: never an open redirect. */
export function safeNext(next: string | null | undefined): string {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next.slice(0, 500) : "/settings";
}

export function authUrl(client: GoogleClient, state: string, loginHint?: string): string {
  const q = new URLSearchParams({
    client_id: client.clientId,
    redirect_uri: client.redirectUri,
    response_type: "code",
    scope: MAILBOX_SCOPES.join(" "),
    // offline + consent: Google only returns a refresh token on a fresh consent.
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "false",
    state,
  });
  if (loginHint) q.set("login_hint", loginHint);
  return `${AUTH_URL}?${q}`;
}

export class GmailError extends Error {
  constructor(public code: "invalid_grant" | "insufficient_scope" | "rate_limited" | "rejected" | "upstream", message: string, public status = 0) {
    super(message);
  }
}

async function tokenCall(body: Record<string, string>, fetcher: typeof fetch) {
  const r = await fetcher(TOKEN_URL, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(body) });
  const json = (await r.json().catch(() => ({}))) as { access_token?: string; refresh_token?: string; expires_in?: number; scope?: string; id_token?: string; error?: string; error_description?: string };
  if (!r.ok || !json.access_token) {
    throw new GmailError(json.error === "invalid_grant" ? "invalid_grant" : "upstream", `${json.error ?? r.status} ${json.error_description ?? ""}`.trim(), r.status);
  }
  return json;
}

export async function exchangeCode(client: GoogleClient, code: string, fetcher: typeof fetch = fetch) {
  const t = await tokenCall({ code, client_id: client.clientId, client_secret: client.clientSecret, redirect_uri: client.redirectUri, grant_type: "authorization_code" }, fetcher);
  return { accessToken: t.access_token!, refreshToken: t.refresh_token ?? null, scope: t.scope ?? "" };
}

export async function refreshAccess(client: GoogleClient, refreshToken: string, fetcher: typeof fetch = fetch): Promise<string> {
  const t = await tokenCall({ refresh_token: refreshToken, client_id: client.clientId, client_secret: client.clientSecret, grant_type: "refresh_token" }, fetcher);
  return t.access_token!;
}

export async function connectedAddress(accessToken: string, fetcher: typeof fetch = fetch): Promise<{ email: string; name: string | null }> {
  const r = await fetcher(USERINFO_URL, { headers: { authorization: `Bearer ${accessToken}` } });
  const j = (await r.json().catch(() => ({}))) as { email?: string; email_verified?: boolean; name?: string };
  if (!r.ok || !j.email || j.email_verified === false) throw new GmailError("upstream", `userinfo ${r.status}`, r.status);
  return { email: j.email.toLowerCase(), name: j.name ?? null };
}

/** Best effort: a token Google already dropped is not an error. */
export async function revoke(token: string, fetcher: typeof fetch = fetch): Promise<void> {
  try {
    await fetcher(REVOKE_URL, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ token }) });
  } catch { /* nothing to undo */ }
}

// ── The message ───────────────────────────────────────────────

/** RFC 2047 for headers that aren't plain ASCII (Arabic names and subjects). */
export function encodeHeader(value: string): string {
  const clean = value.replace(/[\r\n]+/g, " ").trim();
  // eslint-disable-next-line no-control-regex
  if (/^[\x20-\x7e]*$/.test(clean)) return clean;
  // Encoded words stay under 75 characters, split on whole characters.
  const words: string[] = [];
  let cur = "";
  for (const ch of clean) {
    if (enc.encode(cur + ch).length > 42) { words.push(cur); cur = ""; }
    cur += ch;
  }
  if (cur) words.push(cur);
  return words.map((w) => `=?UTF-8?B?${btoa(String.fromCharCode(...enc.encode(w)))}?=`).join("\r\n ");
}

function address(email: string, name?: string | null): string {
  const e = email.replace(/[\r\n<>]/g, "").trim();
  if (!name) return e;
  const n = name.replace(/[\r\n"\\]/g, "").trim();
  // eslint-disable-next-line no-control-regex
  return /^[\x20-\x7e]*$/.test(n) ? `"${n}" <${e}>` : `${encodeHeader(n)} <${e}>`;
}

function base64Lines(text: string): string {
  const b = btoa(Array.from(enc.encode(text), (c) => String.fromCharCode(c)).join(""));
  return b.replace(/.{1,76}/g, "$&\r\n").trimEnd();
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export interface MailboxMessage {
  from: { email: string; name?: string | null };
  to: string;
  subject: string;
  body: string;
  lang: "ar" | "en";
  optOutUrl: string;
}

/** The text of the opt-out line under every message sent from a connected mailbox. */
export function footerLine(lang: "ar" | "en"): { text: string; link: string } {
  return lang === "ar"
    ? { text: "ما تبي رسائل مثل هذي؟", link: "إلغاء الاشتراك" }
    : { text: "Don't want messages like this?", link: "Opt out" };
}

/** A plain-text + HTML message, as the raw RFC 5322 bytes Gmail's API takes. */
export function buildMime(m: MailboxMessage, boundary = `intro_${crypto.randomUUID().replace(/-/g, "")}`): string {
  const f = footerLine(m.lang);
  const text = `${m.body}\n\n—\n${f.text} ${m.optOutUrl}\n`;
  const dir = m.lang === "ar" ? "rtl" : "ltr";
  const html = `<div dir="${dir}" style="font-family:-apple-system,'Segoe UI',Tahoma,sans-serif;font-size:15px;line-height:1.7;color:#141613">${esc(m.body).replace(/\n/g, "<br>")}`
    + `<p style="margin-top:28px;color:#6B6F67;font-size:12px">${esc(f.text)} <a href="${esc(m.optOutUrl)}" style="color:#6B6F67">${esc(f.link)}</a></p></div>`;
  const headers = [
    `From: ${address(m.from.email, m.from.name)}`,
    `To: ${address(m.to)}`,
    `Subject: ${encodeHeader(m.subject)}`,
    "MIME-Version: 1.0",
    `List-Unsubscribe: <${m.optOutUrl}>`,
    "List-Unsubscribe-Post: List-Unsubscribe=One-Click",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
  ];
  return [
    ...headers, "",
    `--${boundary}`, "Content-Type: text/plain; charset=UTF-8", "Content-Transfer-Encoding: base64", "", base64Lines(text),
    `--${boundary}`, "Content-Type: text/html; charset=UTF-8", "Content-Transfer-Encoding: base64", "", base64Lines(html),
    `--${boundary}--`, "",
  ].join("\r\n");
}

/** Sends one message; returns Gmail's message id. */
export async function sendRaw(accessToken: string, mime: string, fetcher: typeof fetch = fetch): Promise<string> {
  const r = await fetcher(SEND_URL, {
    method: "POST",
    headers: { authorization: `Bearer ${accessToken}`, "content-type": "application/json" },
    body: JSON.stringify({ raw: b64url(mime) }),
  });
  const j = (await r.json().catch(() => ({}))) as { id?: string; error?: { message?: string; status?: string } };
  if (r.ok && j.id) return j.id;
  const msg = `${r.status} ${j.error?.status ?? ""} ${j.error?.message ?? ""}`.trim();
  if (r.status === 401) throw new GmailError("invalid_grant", msg, r.status);
  if (r.status === 403 && /scope|permission/i.test(msg)) throw new GmailError("insufficient_scope", msg, r.status);
  if (r.status === 429 || /rateLimit|quota/i.test(msg)) throw new GmailError("rate_limited", msg, r.status);
  if (r.status === 400) throw new GmailError("rejected", msg, r.status);
  throw new GmailError("upstream", msg, r.status);
}
