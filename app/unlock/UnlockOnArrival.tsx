"use client";

import { useEffect, useRef, useState } from "react";
import type { UnlockRow } from "@/lib/unlock-row";

const C = {
  en: {
    working: (n: string) => `Unlocking ${n}…`, sub: "Your account is ready with 20 credits. This unlock uses one.",
    out: "You're out of credits.", outCta: "Top up", failed: "We couldn't unlock them right now.", retry: "Try again", search: "Go to search",
    done: "Unlocked", noEmail: "No work email on file. Name and LinkedIn are saved.", refunded: "We couldn't find them, so your credit is back.", open: "Open the lead", left: (n: number) => `${n} credits left`,
  },
  ar: {
    working: (n: string) => `نكشف ${n}…`, sub: "حسابك جاهز ومعه 20 رصيد، والكشف برصيد واحد.",
    out: "انتهى رصيدك.", outCta: "اشحن رصيدك", failed: "لم نتمكن من كشفه الآن.", retry: "حاول مرة أخرى", search: "اذهب إلى البحث",
    done: "تم الكشف", noEmail: "لا يوجد له بريد عمل مسجّل، وحفظنا الاسم ولينكدإن.", refunded: "لم نجده، فرجع لك الرصيد.", open: "افتح العميل", left: (n: number) => `المتبقي من رصيدك: ${n}`,
  },
};

/** Runs the unlock the visitor asked for before signing in, then opens the lead. */
export function UnlockOnArrival({ lang, row }: { lang: "ar" | "en"; row: UnlockRow }) {
  const t = C[lang];
  const [state, setState] = useState<"working" | "out" | "failed" | "done">("working");
  const [res, setRes] = useState<{ leadId: string; name?: string; title?: string; email?: string | null; linkedinUrl?: string | null; found: boolean; balance?: number } | null>(null);
  const started = useRef(false);

  async function run() {
    setState("working");
    try {
      const r = await fetch("/api/unlock", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ preview: row, market: row.market ?? "SA" }) });
      const j = (await r.json().catch(() => ({}))) as { leadId?: string; person?: { name: string; title: string; linkedinUrl?: string | null } | null; email?: string | null; balance?: number };
      if (r.status === 402) { setState("out"); return; }
      if (!r.ok || !j.leadId) { setState("failed"); return; }
      setRes({ leadId: j.leadId, name: j.person?.name, title: j.person?.title, email: j.email, linkedinUrl: j.person?.linkedinUrl, found: Boolean(j.person), balance: j.balance });
      setState("done");
    } catch {
      setState("failed");
    }
  }
  useEffect(() => { if (!started.current) { started.current = true; void run(); } }); // eslint-disable-line react-hooks/exhaustive-deps

  const name = `${row.firstName} ${row.lastMasked}`.trim();
  if (state === "done" && res) return (
    <div className="flex flex-col gap-4" data-testid="unlock-done">
      <span className="w-fit rounded-full bg-mint px-2.5 py-1 text-[12.5px] font-semibold text-brand">{t.done}</span>
      <div className="flex flex-col gap-1">
        <h1 className="display font-display text-[26px] leading-[1.15] font-medium text-ink" dir="auto">{res.name ?? name}</h1>
        <p className="text-[14px] text-muted" dir="auto">{res.title ?? row.title}{row.company ? ` · ${row.company}` : ""}</p>
      </div>
      {res.found && res.email && <p className="font-latin text-[15px] font-medium text-ink" dir="ltr">{res.email}</p>}
      {res.found && !res.email && <p className="text-[14px] text-muted">{t.noEmail}</p>}
      {!res.found && <p className="text-[14px] text-muted">{t.refunded}</p>}
      {res.linkedinUrl && <a href={res.linkedinUrl} target="_blank" rel="noreferrer" className="w-fit text-[14px] font-medium text-brand" dir="ltr">LinkedIn ↗</a>}
      <div className="flex flex-wrap items-center gap-3">
        <a href={`/leads/${res.leadId}?lang=${lang}`} className="flex h-11 items-center rounded-full bg-brand px-5 text-[14.5px] font-medium text-white" data-testid="unlock-open">{t.open}</a>
        {typeof res.balance === "number" && <span className="text-[13px] text-subtle">{t.left(res.balance)}</span>}
      </div>
    </div>
  );
  return (
    <div className="flex flex-col gap-4" data-testid="unlock-arrival">
      <h1 className="display font-display text-[24px] leading-[1.2] font-medium text-ink" dir="auto">{state === "working" ? t.working(name) : state === "out" ? t.out : t.failed}</h1>
      {state === "working" && <p className="text-[14.5px] text-muted">{t.sub}</p>}
      {state === "working" && <span className="size-6 animate-spin rounded-full border-2 border-line border-t-brand" aria-hidden />}
      {state !== "working" && (
        <div className="flex flex-wrap gap-2">
          {state === "out" ? <a href={`/billing?lang=${lang}`} className="flex h-11 items-center rounded-full bg-brand px-5 text-[14.5px] font-medium text-white">{t.outCta}</a>
            : <button type="button" onClick={() => void run()} className="h-11 cursor-pointer rounded-full bg-brand px-5 text-[14.5px] font-medium text-white">{t.retry}</button>}
          <a href={`/search?lang=${lang}`} className="flex h-11 items-center rounded-full px-5 text-[14.5px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line">{t.search}</a>
        </div>
      )}
    </div>
  );
}
