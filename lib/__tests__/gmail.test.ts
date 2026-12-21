import { beforeEach, describe, expect, it } from "vitest";
import {
  GMAIL_SEND_SCOPE, GmailError, authUrl, b64url, buildMime, encodeHeader, exchangeCode, googleClientFrom,
  openToken, readState, safeNext, sealToken, sendRaw, signState, unb64url,
} from "../gmail";
import { MAILBOX_DAILY_CAP, checkMailbox, mailboxReason, type MailboxContext } from "../outbound";
import { reset, testDb } from "../db/testing";
import * as repo from "../db/repo";
import { accounts, authUsers } from "../db/schema";
import type { Database } from "../db";

const SECRET = "test-secret-that-is-long-enough";
const client = { clientId: "cid", clientSecret: "csecret", redirectUri: "https://intro.sa/api/mail/google/callback" };

describe("gmail: the OAuth round trip", () => {
  it("asks for send-only access, offline, with a fresh consent", () => {
    const u = new URL(authUrl(client, "st"));
    expect(u.searchParams.get("scope")).toBe(`openid email ${GMAIL_SEND_SCOPE}`);
    expect(u.searchParams.get("access_type")).toBe("offline");
    expect(u.searchParams.get("prompt")).toBe("consent");
    expect(u.searchParams.get("redirect_uri")).toBe(client.redirectUri);
    // Nothing that could read mail.
    expect(u.searchParams.get("scope")).not.toMatch(/readonly|modify|mail\.google\.com/);
  });

  it("signs the state, and refuses it tampered, for another secret, or stale", async () => {
    const now = Date.now();
    const s = await signState({ accountId: "a1", nonce: "n1", next: "/outreach?lang=ar" }, SECRET, now);
    expect(await readState(s, SECRET, now)).toEqual({ accountId: "a1", nonce: "n1", next: "/outreach?lang=ar" });
    expect(await readState(s, "other", now)).toBeNull();
    expect(await readState(s, SECRET, now + 16 * 60_000)).toBeNull();
    const [, sig] = s.split(".");
    const forged = b64url(JSON.stringify({ a: "a2", n: "n1", r: "/", x: now + 60_000 }));
    expect(await readState(`${forged}.${sig}`, SECRET, now)).toBeNull();
    expect(await readState("garbage", SECRET, now)).toBeNull();
  });

  it("never redirects off-site", () => {
    expect(safeNext("/outreach?lang=en")).toBe("/outreach?lang=en");
    expect(safeNext("//evil.com")).toBe("/settings");
    expect(safeNext("https://evil.com")).toBe("/settings");
    expect(safeNext("/\\evil.com")).toBe("/settings");
    expect(safeNext(null)).toBe("/settings");
  });

  it("uses its own client when set, else the sign-in one", () => {
    expect(googleClientFrom({})).toBeNull();
    expect(googleClientFrom({ GOOGLE_CLIENT_ID: "g", GOOGLE_CLIENT_SECRET: "gs", BETTER_AUTH_URL: "https://intro.sa/" }))
      .toEqual({ clientId: "g", clientSecret: "gs", redirectUri: "https://intro.sa/api/mail/google/callback" });
    expect(googleClientFrom({ GMAIL_CLIENT_ID: "m", GMAIL_CLIENT_SECRET: "ms", GOOGLE_CLIENT_ID: "g", GOOGLE_CLIENT_SECRET: "gs" })?.clientId).toBe("m");
    // A half-set mailbox client must not borrow the sign-in secret.
    expect(googleClientFrom({ GMAIL_CLIENT_ID: "m", GOOGLE_CLIENT_ID: "g", GOOGLE_CLIENT_SECRET: "gs" })).toBeNull();
  });

  it("exchanges a code and reads Google's errors", async () => {
    const ok = (async () => Response.json({ access_token: "at", refresh_token: "rt", scope: `openid ${GMAIL_SEND_SCOPE}` })) as unknown as typeof fetch;
    expect(await exchangeCode(client, "c", ok)).toEqual({ accessToken: "at", refreshToken: "rt", scope: `openid ${GMAIL_SEND_SCOPE}` });
    const bad = (async () => Response.json({ error: "invalid_grant" }, { status: 400 })) as unknown as typeof fetch;
    await expect(exchangeCode(client, "c", bad)).rejects.toMatchObject({ code: "invalid_grant" });
  });
});

describe("gmail: the refresh token at rest", () => {
  it("round-trips, and can't be read with another secret or altered", async () => {
    const sealed = await sealToken("1//refresh-token", SECRET);
    expect(sealed).not.toContain("refresh-token");
    expect(await openToken(sealed, SECRET)).toBe("1//refresh-token");
    await expect(openToken(sealed, "other-secret")).rejects.toThrow();
    const [v, iv, ct] = sealed.split(".");
    const flipped = unb64url(ct); flipped[0] ^= 1;
    await expect(openToken(`${v}.${iv}.${b64url(flipped)}`, SECRET)).rejects.toThrow();
  });
});

describe("gmail: the message", () => {
  const decodePart = (mime: string, type: string) => {
    const part = mime.split(/--intro_test/).find((p) => p.includes(`Content-Type: ${type}`))!;
    const b64 = part.split("\r\n\r\n")[1].replace(/\r\n/g, "");
    return new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)));
  };

  it("builds text + html with an opt-out, Arabic intact", () => {
    const mime = buildMime({
      from: { email: "fm@mvp.sa", name: "فايز" }, to: "reem@qimma.sa", subject: "سؤال سريع بخصوص قمة",
      body: "هلا ريم،\nسؤال <سريع>", lang: "ar", optOutUrl: "https://intro.sa/optout?t=abc",
    }, "intro_test");
    expect(mime).toMatch(/^From: =\?UTF-8\?B\?.+\?= <fm@mvp\.sa>\r\n/);
    expect(mime).toContain("To: reem@qimma.sa\r\n");
    expect(mime).toContain("List-Unsubscribe: <https://intro.sa/optout?t=abc>");
    expect(mime).toContain("List-Unsubscribe-Post: List-Unsubscribe=One-Click");
    const text = decodePart(mime, "text/plain");
    expect(text).toContain("هلا ريم،\nسؤال <سريع>");
    expect(text).toContain("https://intro.sa/optout?t=abc");
    const html = decodePart(mime, "text/html");
    expect(html).toContain('dir="rtl"');
    expect(html).toContain("سؤال &lt;سريع&gt;");
    expect(html).toContain('href="https://intro.sa/optout?t=abc"');
  });

  it("can't be tricked into extra headers", () => {
    const mime = buildMime({ from: { email: "a@b.sa", name: "A\r\nBcc: x@y.sa" }, to: "c@d.sa\r\nBcc: x@y.sa", subject: "Hi\r\nBcc: x@y.sa", body: "x".repeat(80), lang: "en", optOutUrl: "https://intro.sa/o" }, "intro_test");
    const headers = mime.split("\r\n\r\n")[0];
    expect(headers).not.toMatch(/^Bcc:/m);
  });

  it("encodes long Arabic subjects as short encoded words", () => {
    const h = encodeHeader("سؤال سريع بخصوص شركة قمة للتأمين التعاوني في الرياض");
    for (const w of h.split("\r\n ")) expect(w.length).toBeLessThanOrEqual(75);
    expect(encodeHeader("Quick question")).toBe("Quick question");
  });

  it("maps Gmail's refusals to what the studio does next", async () => {
    const reply = (status: number, body: unknown) => (async () => Response.json(body, { status })) as unknown as typeof fetch;
    expect(await sendRaw("t", "m", reply(200, { id: "m1" }))).toBe("m1");
    await expect(sendRaw("t", "m", reply(401, {}))).rejects.toMatchObject({ code: "invalid_grant" });
    await expect(sendRaw("t", "m", reply(403, { error: { message: "Request had insufficient authentication scopes." } }))).rejects.toMatchObject({ code: "insufficient_scope" });
    await expect(sendRaw("t", "m", reply(429, { error: { message: "User-rate limit exceeded" } }))).rejects.toMatchObject({ code: "rate_limited" });
    await expect(sendRaw("t", "m", reply(400, { error: { message: "Invalid To header" } }))).rejects.toBeInstanceOf(GmailError);
  });
});

describe("sending from your own mailbox: checks", () => {
  const ok: MailboxContext = { mailbox: "active", emailStatus: null, suppressed: false, step: 0, sentToday: 0, recentFirstBodies: [] };
  const body = "Hi Faisal,\n\nI saw Qimma is hiring three claims handlers this month — we help claims teams cut handling time by a third. Worth 20 minutes next week?";

  it("lets a clean message through, even to an unchecked address", () => expect(checkMailbox(ok, body)).toEqual([]));

  it("refuses for each guard", () => {
    expect(checkMailbox({ ...ok, mailbox: null }, body)).toContain("mailbox_not_connected");
    expect(checkMailbox({ ...ok, mailbox: "error" }, body)).toContain("mailbox_broken");
    expect(checkMailbox({ ...ok, emailStatus: "invalid" }, body)).toContain("invalid_email");
    expect(checkMailbox({ ...ok, suppressed: true }, body)).toContain("suppressed");
    expect(checkMailbox({ ...ok, step: 3 }, body)).toContain("sequence_done");
    expect(checkMailbox({ ...ok, sentToday: MAILBOX_DAILY_CAP }, body)).toContain("mailbox_daily_cap");
    expect(checkMailbox(ok, "Hi?")).toContain("too_short");
    expect(checkMailbox({ ...ok, recentFirstBodies: [body] }, body.replace("Faisal", "Reem"))).toContain("near_duplicate");
  });

  it("explains every refusal in both languages", () => {
    for (const f of ["mailbox_not_connected", "mailbox_broken", "invalid_email", "suppressed", "sequence_done", "mailbox_daily_cap", "near_duplicate", "too_short", "too_many_links"] as const) {
      expect(mailboxReason(f, "en")).toBeTruthy();
      expect(mailboxReason(f, "ar")).toBeTruthy();
    }
  });
});

describe("connected mailboxes: storage and counts", () => {
  let db: Database;
  let accountId: string;
  let leadId: string;
  const body = "Hi Reem,\n\nI saw Qimma opened a Jeddah branch this month and wanted to ask how you're staffing claims there.";

  beforeEach(async () => {
    db = await testDb();
    await reset(db);
    const [u] = await db.insert(authUsers).values({ email: "noura@lumen.sa", name: "x" }).returning();
    const [a] = await db.insert(accounts).values({ userId: u.id, displayName: "Noura", initial: "N", email: "noura@lumen.sa", locale: "en", state: "verified" }).returning();
    accountId = a.id;
    [leadId] = await repo.createManualLeads(accountId, [{ name: "Reem", company: "Qimma", email: "reem@qimma.sa" }], "manual", db);
  });

  it("connects, reconnects in place, breaks and disconnects", async () => {
    await repo.saveMailConnection({ accountId, email: "fm@mvp.sa", name: "Fayez", refreshToken: "v1.x.y", scope: GMAIL_SEND_SCOPE }, db);
    await repo.saveMailConnection({ accountId, email: "noura@lumen.sa", name: null, refreshToken: "v1.a.b", scope: GMAIL_SEND_SCOPE }, db);
    expect(await repo.getMailConnection(accountId, db)).toMatchObject({ email: "noura@lumen.sa", status: "active", refreshToken: "v1.a.b" });
    await repo.markMailConnectionBroken(accountId, "invalid_grant", db);
    expect((await repo.getMailConnection(accountId, db))?.status).toBe("error");
    await repo.saveMailConnection({ accountId, email: "noura@lumen.sa", name: null, refreshToken: "v1.c.d", scope: GMAIL_SEND_SCOPE }, db);
    expect((await repo.getMailConnection(accountId, db))?.status).toBe("active");
    expect((await repo.deleteMailConnection(accountId, db))?.email).toBe("noura@lumen.sa");
    expect(await repo.getMailConnection(accountId, db)).toBeNull();
  });

  it("counts mailbox and Intro sends against their own caps, and a mailbox failure never pauses Intro", async () => {
    for (let i = 0; i < 4; i++) {
      const r = await repo.recordOutbound({ accountId, leadId, toHash: "h", step: 0, subject: "s", body, status: "failed", via: "gmail" }, db);
      expect(r.paused).toBe(false);
    }
    await repo.recordOutbound({ accountId, leadId, toHash: "h", step: 0, subject: "s", body, status: "sent", via: "gmail" }, db);
    const mine = await repo.outboundContext(accountId, leadId, true, new Date(), db, "gmail");
    const intro = await repo.outboundContext(accountId, leadId, true, new Date(), db, "intro");
    expect(mine?.ctx.sentToday).toBe(1);
    expect(intro?.ctx.sentToday).toBe(0);
    expect(intro?.ctx.platformSentToday).toBe(0);
    // Either route's first message still counts for the near-duplicate check.
    expect(intro?.ctx.recentFirstBodies).toContain(body);
    const [acc] = await db.select().from(accounts);
    expect(acc.frozenAt).toBeNull();
  });
});
