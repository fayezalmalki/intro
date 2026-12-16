"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Icon, cx } from "@/components/site/ui";

type Lang = "ar" | "en";
interface Draft { subject: string; body: string }

export interface StudioLead {
  id: string;
  name: string;
  title: string | null;
  company: string;
  email: string | null;
  signal: string | null;
  stage: string;
  /** 0 = first message, 1 and 2 = follow-ups. */
  step: number;
  drafts: Record<Lang, Draft>;
}

export interface StudioVia { on: boolean; eligible: boolean; paused: boolean }

type Status = "ready" | "opened" | "sending" | "sent" | "failed";

const C = {
  en: {
    title: "Outreach", sub: "Each person's next message, drafted from what changed at their company. Read it, change it, send it.",
    list: "To write", ready: (n: number) => `${n} ready`, needsEmail: "Needs email", sent: "Sent", failed: "Not sent", draft: "Draft ready",
    steps: ["First message", "Follow-up 1", "Last follow-up"], why: "Why now",
    to: "To", subject: "Subject", body: "Message", writeIn: "Write in",
    open: "Open in my email", markSent: "I sent it", via: "Send through Intro", sending: "Sending…",
    unlock: "Reveal their email first", reset: "Reset draft",
    batch: (n: number) => `Send ${n} through Intro`, batchConfirm: (n: number) => `Send ${n} emails now?`, batchGo: "Send them", cancel: "Cancel",
    batchHint: "One after another, from your name via Intro. Replies go to your email. Follow-ups are drafted for day 3 and day 7.",
    batchOff: "To send a batch in one go, send through Intro (verify your account) — or open each in your own email and mark it sent.",
    activate: "Set up sending", paused: "Sending through Intro is paused on your account.",
    progress: (d: number, n: number) => `Sent ${d} of ${n}`,
    done: (n: number) => `${n} sent. Follow-ups will show up on Home when they're due.`,
    empty: "No one to write to yet", emptySub: "Reveal an email on a saved lead, or pick people in the leads table and choose “Write to”.", toLeads: "Go to leads",
    sentOne: "Marked as sent. The follow-up is scheduled.", failedOne: "That didn't go through.",
  },
  ar: {
    title: "التواصل", sub: "رسالتك الجاية لكل شخص، مكتوبة من آخر تغيير في شركته. اقرأها، عدّلها، وأرسلها.",
    list: "للكتابة", ready: (n: number) => `${n} جاهزة`, needsEmail: "يحتاج بريد", sent: "انرسلت", failed: "ما انرسلت", draft: "المسودة جاهزة",
    steps: ["أول رسالة", "متابعة ١", "آخر متابعة"], why: "ليش الحين",
    to: "إلى", subject: "الموضوع", body: "الرسالة", writeIn: "اللغة",
    open: "افتحها في بريدي", markSent: "أرسلتها", via: "أرسلها عبر انترو", sending: "نرسل…",
    unlock: "اكشف بريده أولًا", reset: "أرجع المسودة",
    batch: (n: number) => `أرسل ${n} عبر انترو`, batchConfirm: (n: number) => `نرسل ${n} رسائل الحين؟`, batchGo: "أرسلها", cancel: "إلغاء",
    batchHint: "وحدة بعد وحدة، باسمك عبر انترو. الردود توصل بريدك. نجهّز المتابعات لليوم ٣ واليوم ٧.",
    batchOff: "عشان ترسل دفعة وحدة، فعّل الإرسال عبر انترو (وثّق حسابك)، أو افتح كل رسالة في بريدك وعلّمها مرسلة.",
    activate: "فعّل الإرسال", paused: "الإرسال عبر انترو موقوف على حسابك.",
    progress: (d: number, n: number) => `أرسلنا ${d} من ${n}`,
    done: (n: number) => `انرسلت ${n}. المتابعات تطلع في الرئيسية لما يحين وقتها.`,
    empty: "ما فيه أحد تكتب له الحين", emptySub: "اكشف بريد عميل محفوظ، أو حدّد أشخاص من جدول العملاء واختر «اكتب لـ».", toLeads: "روح للعملاء",
    sentOne: "علّمناها مرسلة، وجدولنا المتابعة.", failedOne: "ما مشت.",
  },
};

/**
 * The outreach studio: a list of people on one side and the message to each on
 * the other, in the Profile.sa layout from the Pen board. Every send goes
 * through the existing routes: /api/leads/[id]/send (through Intro, with its
 * checks) or /api/leads/[id]/stage (sent from the person's own email).
 */
export function OutreachStudio({ lang, leads, via }: { lang: Lang; leads: StudioLead[]; via: StudioVia }) {
  const t = C[lang];
  const router = useRouter();
  const [cur, setCur] = useState(leads[0]?.id ?? "");
  const [writeLang, setWriteLang] = useState<Lang>(lang);
  const [edits, setEdits] = useState<Record<string, Partial<Record<Lang, Draft>>>>({});
  const [status, setStatus] = useState<Record<string, Status>>({});
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [batch, setBatch] = useState<{ done: number; total: number } | null>(null);

  const canVia = via.on && via.eligible && !via.paused;
  const lead = leads.find((l) => l.id === cur);
  const draftOf = (l: StudioLead) => edits[l.id]?.[writeLang] ?? l.drafts[writeLang];
  const stOf = (l: StudioLead): Status => status[l.id] ?? "ready";
  const sendable = leads.filter((l) => l.email && stOf(l) !== "sent");

  if (!leads.length) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-[24px] bg-white px-6 py-12 text-center outline outline-1 -outline-offset-1 outline-line">
        <Icon name="send" size={22} className="text-brand" />
        <strong className="font-display text-[22px] font-medium text-ink">{t.empty}</strong>
        <span className="max-w-[460px] text-[14.5px] leading-[24px] text-muted">{t.emptySub}</span>
        <a href={`/leads?view=list&lang=${lang}`} className="mt-2 flex h-11 items-center rounded-full bg-brand px-5 text-[14.5px] font-medium text-white hover:bg-brand-2">{t.toLeads}</a>
      </div>
    );
  }

  const edit = (patch: Partial<Draft>) => lead && setEdits((e) => ({ ...e, [lead.id]: { ...e[lead.id], [writeLang]: { ...draftOf(lead), ...patch } } }));
  const nextOpen = (from: string) => leads.find((l) => l.id !== from && l.email && stOf(l) !== "sent")?.id;

  async function post(url: string, body: unknown) {
    const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    const json = (await r.json().catch(() => ({}))) as { sent?: boolean; reasons?: string[]; paused?: boolean; error?: string };
    return { ok: r.ok, json };
  }

  async function markSent(l: StudioLead) {
    setStatus((s) => ({ ...s, [l.id]: "sending" }));
    const { ok } = await post(`/api/leads/${l.id}/stage`, { action: "sent" });
    setStatus((s) => ({ ...s, [l.id]: ok ? "sent" : "failed" }));
    setNote({ ok, text: ok ? t.sentOne : t.failedOne });
    if (ok) { const n = nextOpen(l.id); if (n) setCur(n); router.refresh(); }
  }

  async function sendVia(l: StudioLead): Promise<{ ok: boolean; stop: boolean }> {
    setStatus((s) => ({ ...s, [l.id]: "sending" }));
    const d = draftOf(l);
    const { ok, json } = await post(`/api/leads/${l.id}/send`, { subject: d.subject, body: d.body });
    const sent = ok && Boolean(json.sent);
    setStatus((s) => ({ ...s, [l.id]: sent ? "sent" : "failed" }));
    if (!sent) setNote({ ok: false, text: json.reasons?.join(" ") || t.failedOne });
    // A delivery failure can pause the account: stop the batch rather than keep failing.
    return { ok: sent, stop: !sent && (json.paused === true || json.error === "delivery_failed") };
  }

  async function sendOneVia(l: StudioLead) {
    const r = await sendVia(l);
    if (r.ok) { setNote({ ok: true, text: t.sentOne }); const n = nextOpen(l.id); if (n) setCur(n); router.refresh(); }
  }

  async function runBatch() {
    setConfirming(false);
    const queue = sendable;
    setBatch({ done: 0, total: queue.length });
    let done = 0;
    for (const l of queue) {
      setCur(l.id);
      const r = await sendVia(l);
      if (r.ok) setBatch({ done: ++done, total: queue.length });
      if (r.stop) break;
    }
    setBatch(null);
    if (done) setNote({ ok: true, text: t.done(done) });
    router.refresh();
  }

  const d = lead ? draftOf(lead) : null;
  const mailto = lead?.email && d ? `mailto:${lead.email}?subject=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(d.body)}` : undefined;
  const st = lead ? stOf(lead) : "ready";
  const rtlBody = writeLang === "ar";

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <h1 className="display font-display text-[30px] leading-[1.1] font-medium tracking-[-1px] text-ink">{t.title}</h1>
          <p className="max-w-[620px] text-[15px] text-muted">{t.sub}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[13px] text-subtle">{t.writeIn}</span>
          <nav className="flex gap-0.5 rounded-[12px] bg-surface p-1" aria-label={t.writeIn}>
            {(["en", "ar"] as const).map((L) => (
              <button key={L} type="button" aria-pressed={writeLang === L} onClick={() => setWriteLang(L)}
                className={cx("rounded-[9px] px-3 py-1.5 text-[13px] font-medium", L === "ar" ? "font-ar" : "font-latin", writeLang === L ? "bg-white text-ink shadow-[0_1px_2px_#0000001a]" : "text-muted hover:text-ink")}>
                {L === "en" ? "English" : "العربية"}
              </button>
            ))}
          </nav>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[320px_minmax(0,1fr)]">
        {/* ── The list ── */}
        <aside className="flex h-fit flex-col gap-2 rounded-[20px] bg-white p-3 outline outline-1 -outline-offset-1 outline-line">
          <h2 className="flex items-center justify-between px-1.5 pt-1 pb-1 text-[14.5px] font-semibold text-ink">
            {t.list}<span className="rounded-full bg-mint px-2 py-0.5 text-[12px] font-medium text-brand">{t.ready(sendable.length)}</span>
          </h2>
          <ul className="flex max-h-[60vh] flex-col gap-2 overflow-y-auto" data-testid="studio-list">
            {leads.map((l) => {
              const s = stOf(l);
              return (
                <li key={l.id}>
                  <button type="button" onClick={() => setCur(l.id)} aria-current={l.id === cur ? "true" : undefined}
                    className={cx("flex w-full flex-col items-stretch gap-0.5 rounded-[12px] px-3 py-2.5 text-start outline outline-1 -outline-offset-1",
                      l.id === cur ? "bg-surface-3 outline-2 outline-brand" : "outline-line hover:bg-surface-3")}>
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-[14px] font-semibold text-ink" dir="auto">{l.name}</span>
                      <span className={cx("shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium",
                        s === "sent" ? "bg-success-soft text-success-ink" : s === "failed" ? "bg-accent-soft text-accent-ink" : !l.email ? "bg-sand text-ink-2" : "bg-mint text-brand")}>
                        {s === "sent" ? t.sent : s === "failed" ? t.failed : !l.email ? t.needsEmail : t.draft}
                      </span>
                    </span>
                    <span className="truncate text-[12.5px] text-muted" dir="auto">{[l.title, l.company].filter(Boolean).join(" · ")}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* ── The message ── */}
        {lead && d && (
          <section className="flex min-w-0 flex-col overflow-hidden rounded-[20px] bg-white outline outline-1 -outline-offset-1 outline-line" data-testid="studio-composer">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface-3 px-4 py-3 text-[13px]">
              <span className="min-w-0 text-ink-2" dir="auto">{lead.signal ? <>{t.why}: <strong className="font-medium text-ink">{lead.signal}</strong></> : lead.company}</span>
              <span className="rounded-full bg-white px-2 py-0.5 text-[12px] text-ink-2 outline outline-1 -outline-offset-1 outline-line">{t.steps[lead.step] ?? t.steps[2]}</span>
            </div>
            <div className="grid grid-cols-[76px_minmax(0,1fr)] items-center gap-x-3 border-b border-line-2 px-4 py-2.5 text-[14px]">
              <span className="text-[13px] text-subtle">{t.to}</span>
              <span className="truncate text-ink" dir="auto">{lead.name}{lead.email && <span className="font-latin text-muted" dir="ltr"> &lt;{lead.email}&gt;</span>}</span>
            </div>
            <label className="grid grid-cols-[76px_minmax(0,1fr)] items-center gap-x-3 border-b border-line-2 px-4 py-2.5 text-[14px]">
              <span className="text-[13px] text-subtle">{t.subject}</span>
              <input value={d.subject} onChange={(e) => edit({ subject: e.target.value })} dir={rtlBody ? "rtl" : "auto"} className="min-w-0 bg-transparent text-[15px] text-ink outline-none" />
            </label>
            <textarea value={d.body} onChange={(e) => edit({ body: e.target.value })} aria-label={t.body} dir={rtlBody ? "rtl" : "auto"} rows={11}
              className={cx("min-h-[260px] w-full resize-y bg-transparent px-4 py-4 text-[15px] leading-[1.7] text-ink outline-none", rtlBody && "font-ar")} />
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line px-4 py-3">
              <button type="button" onClick={() => setEdits((e) => ({ ...e, [lead.id]: { ...e[lead.id], [writeLang]: undefined } }))}
                className="h-9 rounded-full px-3 text-[13px] text-muted hover:bg-surface hover:text-ink">{t.reset}</button>
              <div className="flex flex-wrap items-center gap-2">
                {!lead.email ? (
                  <a href={`/leads/${lead.id}?lang=${lang}`} className="flex h-10 items-center gap-1.5 rounded-full bg-brand px-4 text-[13.5px] font-medium text-white hover:bg-brand-2"><Icon name="lock" size={13} />{t.unlock}</a>
                ) : st === "sent" ? (
                  <span className="flex h-10 items-center gap-1.5 px-2 text-[13.5px] font-medium text-success-ink"><Icon name="check" size={14} />{t.sent}</span>
                ) : (
                  <>
                    {mailto && <a href={mailto} onClick={() => setStatus((s) => ({ ...s, [lead.id]: "opened" }))} className="flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-[13.5px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface"><Icon name="mail" size={14} />{t.open}</a>}
                    {st === "opened" && <button type="button" onClick={() => markSent(lead)} className="flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-[13.5px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface"><Icon name="check" size={14} />{t.markSent}</button>}
                    {canVia && <button type="button" disabled={st === "sending" || Boolean(batch)} onClick={() => sendOneVia(lead)} className="flex h-10 items-center gap-1.5 rounded-full bg-brand px-4 text-[13.5px] font-medium text-white hover:bg-brand-2 disabled:opacity-50"><Icon name="send" size={14} />{st === "sending" ? t.sending : t.via}</button>}
                  </>
                )}
              </div>
            </div>
          </section>
        )}
      </div>

      {/* ── The batch ── */}
      <div className="flex flex-wrap items-center gap-3 rounded-[16px] bg-surface px-4 py-3.5">
        {canVia ? (
          batch ? (
            <span role="status" className="text-[14px] font-medium text-ink">{t.progress(batch.done, batch.total)}</span>
          ) : confirming ? (
            <>
              <strong className="text-[14px] text-ink">{t.batchConfirm(sendable.length)}</strong>
              <span className="min-w-0 flex-1 basis-[240px] text-[13px] text-ink-2">{t.batchHint}</span>
              <button type="button" onClick={() => setConfirming(false)} className="h-10 rounded-full px-4 text-[13.5px] text-muted hover:text-ink">{t.cancel}</button>
              <button type="button" onClick={runBatch} data-testid="batch-go" className="h-10 rounded-full bg-brand px-4 text-[13.5px] font-medium text-white hover:bg-brand-2">{t.batchGo}</button>
            </>
          ) : (
            <>
              <span className="min-w-0 flex-1 basis-[240px] text-[13px] text-ink-2">{t.batchHint}</span>
              <button type="button" disabled={!sendable.length} onClick={() => setConfirming(true)} data-testid="batch-send" className="flex h-10 items-center gap-1.5 rounded-full bg-brand px-4 text-[13.5px] font-medium text-white hover:bg-brand-2 disabled:opacity-50"><Icon name="send" size={14} />{t.batch(sendable.length)}</button>
            </>
          )
        ) : (
          <>
            <span className="min-w-0 flex-1 basis-[240px] text-[13px] text-ink-2">{via.paused ? t.paused : t.batchOff}</span>
            {!via.paused && <a href={`/activate?lang=${lang}`} className="flex h-10 items-center rounded-full bg-white px-4 text-[13.5px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface">{t.activate}</a>}
          </>
        )}
      </div>

      {note && <p role="status" className={cx("rounded-[12px] px-4 py-3 text-[14px]", note.ok ? "bg-success-soft text-success-ink" : "bg-accent-soft text-accent-ink")}>{note.text}</p>}
    </div>
  );
}
