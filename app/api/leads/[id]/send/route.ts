import { env } from "cloudflare:workers";
import * as repo from "@/lib/db/repo";
import { outreachConfigured, sendOutreach } from "@/lib/mailer";
import { GmailError } from "@/lib/gmail";
import { sendFromMailbox } from "@/lib/mailbox";
import { OUTBOUND_REASON, checkMailbox, checkOutbound, mailboxReason } from "@/lib/outbound";
import { optOutToken } from "@/lib/optout";
import { apiAccount } from "@/lib/search/http";
import { personId } from "@/lib/session";
import type { Account } from "@/lib/types";

export const dynamic = "force-dynamic";

/**
 * POST { subject, body, via? } → sends this lead's next message. via "gmail"
 * sends from the user's own connected mailbox (lib/mailbox.ts); otherwise
 * through Intro
 * (reach.intro.sa), if every check passes. Refusals come back with reasons in
 * the user's language and are recorded; a delivery failure can pause the
 * account's sending through Intro (lib/db/repo.ts recordOutbound).
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const account = await apiAccount(request);
  if (account instanceof Response) return account;
  const { id } = await params;
  const b = (await request.json().catch(() => ({}))) as { subject?: string; body?: string };
  const subject = String(b.subject ?? "").trim().slice(0, 200);
  const body = String(b.body ?? "").trim().slice(0, 5000);
  if (!subject || !body) return Response.json({ error: "bad_query" }, { status: 400 });
  if ((b as { via?: string }).via === "gmail") return sendViaMailbox(account, id, subject, body);

  const loaded = await repo.outboundContext(account.id, id, outreachConfigured());
  if (!loaded) return Response.json({ error: "not_found" }, { status: 404 });
  const { lead, toHash, ctx } = loaded;
  const lang = account.locale === "en" ? "en" : "ar";
  const failures = checkOutbound(ctx, body);
  if (failures.length) {
    await repo.recordOutbound({ accountId: account.id, senderId: personId(account), leadId: id, toHash: toHash || "none", step: ctx.step, subject, body, status: "refused", failures });
    return Response.json({ error: "refused", failures, reasons: failures.map((f) => OUTBOUND_REASON[f][lang]) }, { status: 422 });
  }

  const secret = (env as unknown as { BETTER_AUTH_SECRET?: string }).BETTER_AUTH_SECRET ?? "";
  try {
    await sendOutreach({
      to: lead.email!, subject, body, lang,
      senderName: account.displayName, senderCompany: account.company, replyTo: account.email,
      optOutUrl: `https://intro.sa/optout?t=${optOutToken(lead.email!, secret)}`,
    });
  } catch (error) {
    const { paused } = await repo.recordOutbound({ accountId: account.id, senderId: personId(account), leadId: id, toHash, step: ctx.step, subject, body, status: "failed", error: String((error as Error)?.message ?? error) });
    return Response.json({ error: "delivery_failed", paused }, { status: 502 });
  }
  await repo.recordOutbound({ accountId: account.id, senderId: personId(account), leadId: id, toHash, step: ctx.step, subject, body, status: "sent" });
  const updated = await repo.updateLeadStage(account.id, id, "sent");
  return Response.json({ sent: true, stage: updated?.stage, followUps: updated?.followUps, followUpAt: updated?.followUpAt, contactedAt: updated?.contactedAt });
}

/** The same lead, the same record, sent from the user's own Gmail. */
async function sendViaMailbox(account: Account, id: string, subject: string, body: string) {
  const [loaded, conn] = await Promise.all([
    repo.outboundContext(account.id, id, true, new Date(), undefined, "gmail", personId(account)),
    repo.getMailConnection(personId(account)),
  ]);
  if (!loaded) return Response.json({ error: "not_found" }, { status: 404 });
  const { lead, toHash, ctx } = loaded;
  const lang = account.locale === "en" ? "en" : "ar";
  const failures = lead.email
    ? checkMailbox({ mailbox: conn?.status ?? null, emailStatus: ctx.emailStatus, suppressed: ctx.suppressed, step: ctx.step, sentToday: ctx.sentToday, recentFirstBodies: ctx.recentFirstBodies }, body)
    : ["invalid_email" as const];
  if (failures.length) {
    await repo.recordOutbound({ accountId: account.id, senderId: personId(account), leadId: id, toHash: toHash || "none", step: ctx.step, subject, body, status: "refused", failures, via: "gmail" });
    return Response.json({ error: "refused", failures, reasons: failures.map((f) => mailboxReason(f, lang)), reconnect: failures.includes("mailbox_broken") }, { status: 422 });
  }

  const secret = (env as unknown as { BETTER_AUTH_SECRET?: string }).BETTER_AUTH_SECRET ?? "";
  try {
    await sendFromMailbox(conn!, {
      to: lead.email!, subject, body, lang, fromName: account.displayName,
      optOutUrl: `https://intro.sa/optout?t=${optOutToken(lead.email!, secret)}`,
    });
  } catch (error) {
    const code = error instanceof GmailError ? error.code : "upstream";
    await repo.recordOutbound({ accountId: account.id, senderId: personId(account), leadId: id, toHash, step: ctx.step, subject, body, status: "failed", error: String((error as Error)?.message ?? error), via: "gmail" });
    const reconnect = code === "invalid_grant" || code === "insufficient_scope";
    return Response.json({
      error: "delivery_failed", code, reconnect,
      // Stop a batch on anything but a one-off rejection: a broken token or Gmail's rate limit will fail every send after it.
      stop: code !== "rejected",
      reasons: [reconnect ? mailboxReason("mailbox_broken", lang) : code === "rate_limited"
        ? (lang === "ar" ? "Gmail طلب نوقف شوي. كمّل بعد ساعة." : "Gmail asked us to slow down. Try again in an hour.")
        : (lang === "ar" ? "Gmail ما قبل الرسالة." : "Gmail didn't accept that message.")],
    }, { status: 502 });
  }
  await repo.recordOutbound({ accountId: account.id, senderId: personId(account), leadId: id, toHash, step: ctx.step, subject, body, status: "sent", via: "gmail" });
  const updated = await repo.updateLeadStage(account.id, id, "sent");
  return Response.json({ sent: true, via: "gmail", stage: updated?.stage, followUps: updated?.followUps, followUpAt: updated?.followUpAt, contactedAt: updated?.contactedAt });
}
