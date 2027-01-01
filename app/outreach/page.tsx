import type { Metadata } from "next";
import { AppShell } from "@/components/app/AppShell";
import { OutreachStudio, type StudioLead } from "@/components/app/OutreachStudio";
import { pickLang } from "@/components/site/AuthShell";
import * as repo from "@/lib/db/repo";
import { followUpFor } from "@/lib/followup";
import { mailboxConfigured } from "@/lib/mailbox";
import { outreachConfigured } from "@/lib/mailer";
import { openerFor } from "@/lib/search/opener";
import { waNumber } from "@/lib/whatsapp";
import { pageAccount, personId } from "@/lib/session";
import type { Account } from "@/lib/types";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Write · Intro" };

/** The most people one studio session drafts for. */
const MAX = 60;

const SUBJECT = {
  en: { first: (c: string) => `Quick question about ${c}`, follow: (c: string) => `Re: Quick question about ${c}` },
  ar: { first: (c: string) => `سؤال سريع بخصوص ${c}`, follow: (c: string) => `رد: سؤال سريع بخصوص ${c}` },
};

/**
 * Outreach studio: the people to write to on the left, each one's next message
 * on the right. Opened from the leads table with ?ids=, or on its own, when it
 * gathers saved leads with an email (or a phone, for WhatsApp) and contacted
 * leads whose follow-up is due.
 */
export default async function OutreachPage({ searchParams }: { searchParams: Promise<{ lang?: string; ids?: string; mailbox?: string }> }) {
  const { lang: l, ids: rawIds, mailbox: mailboxNote } = await searchParams;
  const account = await pageAccount("/outreach");
  const lang = pickLang(l, undefined, account.locale ?? "ar");
  const [all, credits, conn] = await Promise.all([repo.listLeads(account.id), repo.creditBalance(account.id), repo.getMailConnection(personId(account))]);
  const now = new Date();

  const wanted = rawIds ? new Set(rawIds.split(",").map((s) => s.trim()).filter(Boolean)) : null;
  const picked = (wanted
    ? all.filter((r) => wanted.has(r.id))
    : all.filter((r) => ((r.email || waNumber(r.phone)) && r.stage === "saved") || (r.stage === "contacted" && r.followUpAt && new Date(r.followUpAt) <= now))
  ).slice(0, MAX);

  return (
    <AppShell account={account} lang={lang} on="outreach" credits={credits}>
      <OutreachStudio
        lang={lang}
        leads={picked.map((r) => toStudio(r, account))}
        via={{
          on: outreachConfigured(), eligible: account.state === "verified", paused: Boolean(account.frozenAt),
          mailbox: conn ? { email: conn.email, ok: conn.status === "active" } : null,
          mailboxOn: mailboxConfigured(), mailboxNote: mailboxNote ?? null,
        }}
      />
    </AppShell>
  );
}

function toStudio(r: repo.LeadRow, me: Account): StudioLead {
  const p = r.person;
  // 0 = the first message; 1 and 2 = the follow-ups. After the second, the sequence is done.
  const step = r.stage === "saved" || !r.contactedAt ? 0 : Math.min(r.followUps + 1, 2);
  const draft = (lang: "ar" | "en") => ({
    subject: step === 0 ? SUBJECT[lang].first(p.company) : SUBJECT[lang].follow(p.company),
    body: step === 0
      ? openerFor({ lang, name: p.latin, company: p.company, signal: r.signals?.[0]?.title, me })
      : followUpFor({ lang, name: p.latin, company: p.company, step: step as 1 | 2, me }),
  });
  return {
    id: r.id, name: p.latin, title: p.title, company: p.company, email: r.email, whatsapp: waNumber(r.phone),
    signal: r.signals?.[0]?.title ?? null, stage: r.stage, step,
    drafts: { en: draft("en"), ar: draft("ar") },
  };
}
