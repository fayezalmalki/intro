"use client";

import { useRef, useState } from "react";
import { Icon, cx } from "@/components/site/ui";
import type { WsLead } from "./LeadsWorkspace";

type Lang = "ar" | "en";

/** What one lead came back with, as the table shows it. */
export interface EnrichUpdate { id: string; email: string | null; emailStatus: string; domain: string | null; hasNews: boolean }

type RowState = "queued" | "working" | "found" | "missing" | "failed" | "stopped";

const C = {
  en: {
    title: (n: number) => `Enrich ${n} ${n === 1 ? "lead" : "leads"}`,
    intro: "We find each company's website, then a verified work email for each person. Anyone who already has an email is skipped.",
    emails: (n: number) => `${n} need an email · 1 credit each, refunded if we find none`,
    newsLabel: "Also find recent news about each company",
    newsCost: (n: number) => `${n} without news · 1 credit each, refunded if there's none`,
    upTo: (n: number) => `Up to ${n} ${n === 1 ? "credit" : "credits"}`,
    have: (n: number) => `You have ${n}.`,
    short: "We'll stop when your credits run out.",
    nothing: "Everyone you picked already has an email. Tick news to look for that instead.",
    start: "Start", cancel: "Cancel", stop: "Stop", close: "Done",
    progress: (d: number, n: number) => `${d} of ${n}`,
    found: "Email found", missing: "No email found, credit refunded", failed: "Couldn't check, try again later", stopped: "Not run",
    news: (n: number) => (n ? `${n} news` : "no news"),
    summary: (f: number, n: number, c: number) => `Found ${f} of ${n} emails. ${c} ${c === 1 ? "credit" : "credits"} used.`,
    outOf: "You ran out of credits, so the rest weren't checked.",
    topUp: "Top up",
  },
  ar: {
    title: (n: number) => `أكمل بيانات ${n}`,
    intro: "نلقى موقع كل شركة، بعدها بريد عمل موثّق لكل شخص. اللي عنده بريد من قبل نتخطاه.",
    emails: (n: number) => `${n} يحتاجون بريد · رصيد واحد لكل شخص، ويرجع إذا ما لقينا`,
    newsLabel: "دوّر كمان على آخر أخبار كل شركة",
    newsCost: (n: number) => `${n} بدون أخبار · رصيد واحد لكل شركة، ويرجع إذا ما فيه أخبار`,
    upTo: (n: number) => `حتى ${n} رصيد`,
    have: (n: number) => `رصيدك ${n}.`,
    short: "نوقف إذا خلص رصيدك.",
    nothing: "كل اللي اخترتهم عندهم بريد. علّم على الأخبار إذا تبي ندور عليها.",
    start: "ابدأ", cancel: "إلغاء", stop: "إيقاف", close: "تم",
    progress: (d: number, n: number) => `${d} من ${n}`,
    found: "لقينا البريد", missing: "ما لقينا بريد، ورجع الرصيد", failed: "ما قدرنا نتحقق، جرّب بعدين", stopped: "ما اشتغل",
    news: (n: number) => (n ? `${n} خبر` : "ما فيه أخبار"),
    summary: (f: number, n: number, c: number) => `لقينا ${f} من ${n} بريد. استخدمنا ${c} رصيد.`,
    outOf: "خلص رصيدك، فالباقي ما تحققنا منه.",
    topUp: "اشحن",
  },
};

const needsEmail = (r: WsLead) => !r.email || r.emailStatus === "not_found";

/**
 * Enriches the selected leads, one request per person so each charge and
 * refund stays per person and the run stops the moment credits run out.
 * Shows the most it can cost before it starts, and each result as it lands.
 */
export function EnrichRun({ lang, leads, credits, onUpdate, onClose }: {
  lang: Lang; leads: WsLead[]; credits: number;
  onUpdate: (u: EnrichUpdate) => void; onClose: (changed: boolean) => void;
}) {
  const t = C[lang];
  const [news, setNews] = useState(false);
  const [phase, setPhase] = useState<"confirm" | "running" | "done">("confirm");
  const [states, setStates] = useState<Record<string, { s: RowState; news?: number | null }>>({});
  const [used, setUsed] = useState(0);
  const [outOfCredits, setOutOfCredits] = useState(false);
  const stopRef = useRef(false);

  const emailCount = leads.filter(needsEmail).length;
  const newsCount = news ? leads.filter((r) => !r.signal).length : 0;
  const maxCost = emailCount + newsCount;
  const todo = leads.filter((r) => needsEmail(r) || (news && !r.signal));

  async function run() {
    setPhase("running");
    stopRef.current = false;
    const mark = (id: string, s: RowState, n?: number | null) => setStates((m) => ({ ...m, [id]: { s, news: n } }));
    todo.forEach((r) => mark(r.id, "queued"));
    for (const r of todo) {
      if (stopRef.current) break;
      mark(r.id, "working");
      try {
        const res = await fetch(`/api/leads/${r.id}/enrich`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ news }) });
        if (res.status === 402) { setOutOfCredits(true); mark(r.id, "stopped"); break; }
        if (!res.ok) { mark(r.id, "failed"); continue; }
        const d = await res.json() as { email: string | null; status: string; domain: string | null; news: number | null; spent: number };
        setUsed((u) => u + d.spent);
        mark(r.id, d.email ? "found" : "missing", d.news);
        onUpdate({ id: r.id, email: d.email, emailStatus: d.status, domain: d.domain, hasNews: Boolean(d.news) });
      } catch {
        mark(r.id, "failed");
      }
    }
    setStates((m) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v.s === "queued" ? { ...v, s: "stopped" as RowState } : v])));
    setPhase("done");
  }

  const done = Object.values(states).filter((v) => v.s !== "queued" && v.s !== "working").length;
  const found = Object.values(states).filter((v) => v.s === "found").length;

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="enrich-title" data-testid="enrich-run"
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 p-3 sm:items-center"
      onKeyDown={(e) => { if (e.key === "Escape" && phase !== "running") onClose(phase === "done"); }}>
      <div className="flex max-h-[85vh] w-full max-w-[560px] flex-col overflow-hidden rounded-[20px] bg-white shadow-[var(--shadow-note)]">
        <header className="flex items-start justify-between gap-3 border-b border-line px-5 py-4">
          <div className="flex flex-col gap-1">
            <h2 id="enrich-title" className="text-[17px] font-semibold text-ink">{t.title(leads.length)}</h2>
            {phase === "confirm" && <p className="text-[13.5px] leading-relaxed text-muted">{t.intro}</p>}
            {phase !== "confirm" && <p className="text-[13.5px] text-muted" aria-live="polite">{phase === "done" ? t.summary(found, todo.filter(needsEmail).length, used) : t.progress(done, todo.length)}</p>}
          </div>
          {phase !== "running" && (
            <button type="button" onClick={() => onClose(phase === "done")} aria-label={t.cancel} className="rounded-full p-1.5 text-muted hover:bg-surface hover:text-ink"><Icon name="x" size={16} /></button>
          )}
        </header>

        {phase === "confirm" ? (
          <div className="flex flex-col gap-3 px-5 py-4">
            <p className="flex items-center gap-2 text-[14px] text-ink"><Icon name="at-sign" size={15} />{t.emails(emailCount)}</p>
            <label className="flex cursor-pointer items-start gap-2.5 text-[14px] text-ink">
              <input type="checkbox" checked={news} onChange={(e) => setNews(e.target.checked)} className="mt-0.5 size-[18px] accent-[var(--color-brand)]" data-testid="enrich-news" />
              <span className="flex flex-col gap-0.5">{t.newsLabel}{news && <span className="text-[12.5px] text-muted">{t.newsCost(newsCount)}</span>}</span>
            </label>
            {todo.length === 0 ? (
              <p className="rounded-[12px] bg-surface px-3 py-2.5 text-[13.5px] text-ink-2">{t.nothing}</p>
            ) : (
              <p className={cx("rounded-[12px] px-3 py-2.5 text-[13.5px]", maxCost > credits ? "bg-accent-soft text-accent-ink" : "bg-mint text-brand")}>
                <strong className="font-semibold">{t.upTo(maxCost)}</strong> · {t.have(credits)} {maxCost > credits && t.short}
              </p>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-2 overflow-y-auto px-5 py-4">
            <div className="h-1.5 overflow-hidden rounded-full bg-surface" aria-hidden="true">
              <div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${todo.length ? (done / todo.length) * 100 : 100}%` }} />
            </div>
            <ul className="flex flex-col">
              {todo.map((r) => {
                const st = states[r.id];
                return (
                  <li key={r.id} className="flex items-center justify-between gap-3 border-b border-line-2 py-2 last:border-0">
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate text-[13.5px] font-medium text-ink" dir="auto">{r.name}</span>
                      <span className="truncate text-[12px] text-muted" dir="auto">{r.company}</span>
                    </span>
                    <span className={cx("shrink-0 text-[12.5px]",
                      st?.s === "found" ? "text-success-ink" : st?.s === "failed" ? "text-accent-ink" : "text-subtle")}>
                      {st?.s === "working" ? "…" : st?.s === "found" ? t.found : st?.s === "missing" ? t.missing : st?.s === "failed" ? t.failed : st?.s === "stopped" ? t.stopped : ""}
                      {typeof st?.news === "number" && ` · ${t.news(st.news)}`}
                    </span>
                  </li>
                );
              })}
            </ul>
            {outOfCredits && (
              <p className="flex items-center justify-between gap-3 rounded-[12px] bg-accent-soft px-3 py-2.5 text-[13.5px] text-accent-ink">
                {t.outOf}<a href={`/billing?lang=${lang}`} className="shrink-0 font-medium underline">{t.topUp}</a>
              </p>
            )}
          </div>
        )}

        <footer className="flex justify-end gap-2 border-t border-line px-5 py-3">
          {phase === "confirm" && (
            <>
              <button type="button" onClick={() => onClose(false)} className="h-10 rounded-full px-4 text-[13.5px] text-muted hover:text-ink">{t.cancel}</button>
              <button type="button" onClick={run} disabled={todo.length === 0} data-testid="enrich-start"
                className="flex h-10 items-center gap-1.5 rounded-full bg-brand px-4 text-[13.5px] font-medium text-white hover:bg-brand-2 disabled:opacity-50">
                <Icon name="sparkles" size={14} />{t.start}
              </button>
            </>
          )}
          {phase === "running" && <button type="button" onClick={() => { stopRef.current = true; }} className="h-10 rounded-full px-4 text-[13.5px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface">{t.stop}</button>}
          {phase === "done" && <button type="button" onClick={() => onClose(true)} data-testid="enrich-done" className="h-10 rounded-full bg-brand px-4 text-[13.5px] font-medium text-white hover:bg-brand-2">{t.close}</button>}
        </footer>
      </div>
    </div>
  );
}
