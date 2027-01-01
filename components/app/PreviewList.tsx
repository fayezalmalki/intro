"use client";

import { useState } from "react";
import { Icon, cx } from "@/components/site/ui";

type Lang = "ar" | "en";
export type PreviewRow = { id: string; firstName: string; lastMasked: string; title: string; company: string; companyDomain?: string; hasEmail: boolean; leader: boolean };
type Unlocked = { leadId?: string; busy?: boolean; name?: string; linkedinUrl?: string | null; email?: string | null; status?: string; error?: string };

const C = {
  en: {
    unlock: "Unlock", oneCredit: "1 credit", unlocking: "Unlocking…", topUp: "Top up to unlock", leader: "Decision maker",
    hasEmail: "Work email available", open: "Open lead", notFound: "No work email on file", refunded: "Couldn't find them. Credit returned.",
    status: { valid: "Verified", risky: "Unconfirmed", not_found: "No email" } as Record<string, string>,
    hint: "Unlock shows the full name, LinkedIn and a work email when there is one, and saves them to your leads.",
    failed: "Couldn't unlock right now. Try again.",
  },
  ar: {
    unlock: "اكشف", oneCredit: "رصيد واحد", unlocking: "نكشف…", topUp: "اشحن رصيدك عشان تكشف", leader: "صاحب قرار",
    hasEmail: "بريد عمل متوفر", open: "افتح العميل", notFound: "ما عنده بريد عمل مسجّل", refunded: "ما لقيناه، ورجّعنا رصيدك",
    status: { valid: "موثّق", risky: "غير مؤكد", not_found: "بدون بريد" } as Record<string, string>,
    hint: "الكشف يعرض الاسم الكامل ولينكدإن وبريد العمل إذا وُجد، ويحفظه في عملائك.",
    failed: "ما قدرنا نكشفه الحين. جرّب مرة ثانية.",
  },
};

function syncCredits(balance: unknown) {
  if (typeof balance !== "number") return;
  document.querySelectorAll("[data-credits]").forEach((el) => { el.textContent = String(balance); });
}

/**
 * Free preview rows (masked surname, title, company) with a paid Unlock per
 * person. At zero credits the button becomes "top up" — the preview itself
 * never stops working.
 */
export function PreviewList({ lang, rows, market = "SA", credits, onCredits, locked, signedOutUnlock }: {
  lang: Lang; rows: PreviewRow[]; market?: string; credits?: number; onCredits?: (n: number) => void;
  /** Logged-out (landing): no unlock, just the rows. */
  locked?: boolean;
  /** With `locked`: an Unlock link per row that signs the visitor in and unlocks that person on arrival. */
  signedOutUnlock?: (p: PreviewRow) => string;
}) {
  const t = C[lang];
  const [state, setState] = useState<Record<string, Unlocked>>({});
  const [balance, setBalance] = useState<number | undefined>(credits);

  async function unlock(p: PreviewRow) {
    setState((x) => ({ ...x, [p.id]: { busy: true } }));
    try {
      const r = await fetch("/api/unlock", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ preview: p, market }) });
      const j = (await r.json().catch(() => ({}))) as { leadId?: string; person?: { name: string; linkedinUrl?: string | null } | null; email?: string | null; status?: string; balance?: number; error?: string };
      if (r.status === 402) { setBalance(0); setState((x) => ({ ...x, [p.id]: {} })); return; }
      if (!r.ok) throw new Error(j.error ?? "upstream");
      if (typeof j.balance === "number") { setBalance(j.balance); onCredits?.(j.balance); syncCredits(j.balance); }
      setState((x) => ({ ...x, [p.id]: { leadId: j.leadId, name: j.person?.name, linkedinUrl: j.person?.linkedinUrl, email: j.email, status: j.person ? j.status : "refunded" } }));
    } catch {
      setState((x) => ({ ...x, [p.id]: { error: t.failed } }));
    }
  }

  const out = balance !== undefined && balance <= 0;
  return (
    <div className="flex flex-col gap-2">
      <ul className="flex flex-col divide-y divide-line overflow-hidden rounded-[18px] bg-white outline outline-1 -outline-offset-1 outline-line" data-testid="preview-list">
        {rows.map((p) => {
          const s = state[p.id] ?? {};
          const done = Boolean(s.name);
          return (
            <li key={p.id} className="flex flex-wrap items-center gap-3 px-4 py-3.5" data-testid="preview-row">
              <span className={cx("flex size-9 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold", done ? "bg-mint text-brand" : "bg-avatar text-ink")}>{p.firstName[0]}</span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-[14.5px] font-semibold text-ink" dir="auto">{done ? s.name : `${p.firstName} ${p.lastMasked}`}</span>
                  {p.leader && <span className="rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-medium text-success-ink">{t.leader}</span>}
                  {done && s.linkedinUrl && <a href={s.linkedinUrl} target="_blank" rel="noreferrer" className="text-[12px] font-medium text-brand" dir="ltr">LinkedIn ↗</a>}
                </span>
                <span className="truncate text-[13px] text-muted" dir="auto">{p.title}{p.company ? ` · ${p.company}` : ""}</span>
                {done && s.email && <span className="font-latin text-[13px] font-medium text-ink" dir="ltr">{s.email} <span className="text-[11px] text-subtle">{t.status[s.status ?? "risky"]}</span></span>}
                {done && !s.email && <span className="text-[12px] text-subtle">{t.notFound}</span>}
                {s.status === "refunded" && <span className="text-[12px] text-subtle">{t.refunded}</span>}
                {!done && !locked && p.hasEmail && <span className="flex items-center gap-1 text-[11.5px] text-subtle"><Icon name="at-sign" size={11} />{t.hasEmail}</span>}
                {s.error && <span className="text-[12px] text-accent-ink">{s.error}</span>}
              </span>
              {locked && signedOutUnlock && (
                <a href={signedOutUnlock(p)} data-testid="unlock-signed-out" data-track="Unlock clicked" className="flex h-9 items-center gap-1.5 rounded-full bg-white px-3 text-[13px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface">
                  <Icon name="lock" size={13} />{t.unlock}
                </a>
              )}
              {!locked && (done && s.leadId
                ? <a href={`/leads/${s.leadId}?lang=${lang}`} className="flex h-9 items-center gap-1.5 rounded-full bg-mint px-3 text-[13px] font-medium text-brand"><Icon name="check" size={13} />{t.open}</a>
                : out
                  ? <a href={`/billing?lang=${lang}`} className="flex h-9 items-center gap-1.5 rounded-full bg-ink px-3 text-[13px] font-medium text-white" data-testid="topup-to-unlock"><Icon name="sparkles" size={13} />{t.topUp}</a>
                  : s.status !== "refunded" && (
                    <button type="button" disabled={s.busy} onClick={() => void unlock(p)} data-testid="unlock"
                      className="flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-white px-3 text-[13px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface disabled:opacity-60">
                      <Icon name="lock" size={13} />{s.busy ? t.unlocking : t.unlock}{!s.busy && <span className="rounded-full bg-surface px-1.5 text-[10.5px] text-subtle">{t.oneCredit}</span>}
                    </button>
                  ))}
            </li>
          );
        })}
      </ul>
      {!locked && <p className="text-[12px] text-subtle">{t.hint}</p>}
    </div>
  );
}
