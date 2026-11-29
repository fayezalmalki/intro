"use client";

import { useState, type FormEvent } from "react";
import { PreviewList, type PreviewRow } from "@/components/app/PreviewList";
import type { Pitch } from "@/lib/site/pitch";
import { MARKETS } from "@/lib/search/markets";
import { Icon, cx } from "./ui";

const C = {
  en: { busy: "Looking…", more: (n: number) => `+${n} more`, cta: (n: number) => (n > 0 ? `See all ${n} and unlock contacts — free account` : "Unlock contacts — free account"), none: "Nothing found for that. Try a different role.", example: "Free preview · surnames hidden until you unlock" },
  ar: { busy: "نبحث…", more: (n: number) => `+${n} غيرهم`, cta: (n: number) => (n > 0 ? `شوف الـ${n} كلهم واكشف التواصل، بحساب مجاني` : "اكشف التواصل، بحساب مجاني"), none: "ما لقينا شيئًا. جرّب منصبًا ثاني.", example: "معاينة مجانية · الأسماء الكاملة بعد الكشف" },
};

/**
 * The landing's search. People and a company preview right here, free and
 * without an account (capped per visitor); "Customers", or anything the
 * preview can't answer, goes to /start, which asks for an account first and
 * runs the search on arrival. Without JavaScript it's a plain GET form to /start.
 */
export function PitchSearch({ search: s, locale, compact }: { search: Pitch["search"]; locale: Pitch["locale"]; compact?: boolean }) {
  const t = C[locale];
  const [mode, setMode] = useState(s.tabs[0].mode);
  const [q, setQ] = useState("");
  const [market, setMarket] = useState("SA");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ rows: PreviewRow[]; total: number; more: number; none?: boolean } | null>(null);
  const tab = s.tabs.find((x) => x.mode === mode) ?? s.tabs[0];
  const startUrl = () => `/start?${new URLSearchParams(mode === "company" ? { lang: locale, to: "company", domain: q } : { lang: locale, mode, q, market })}`;

  async function submit(e: FormEvent<HTMLFormElement>) {
    if (mode !== "people" && mode !== "company") return; // the form posts to /start
    e.preventDefault();
    setBusy(true); setResult(null);
    try {
      const r = await fetch("/api/preview", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(mode === "company" ? { kind: "company", domain: q, market } : { kind: "people", describe: q, market }) });
      if (!r.ok) { window.location.href = startUrl(); return; }
      const j = (await r.json()) as { people: PreviewRow[]; total: number; more: number };
      setResult({ rows: j.people, total: j.total, more: j.more, none: j.people.length === 0 });
    } catch {
      window.location.href = startUrl();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={cx("flex w-full flex-col gap-3", compact ? "max-w-[680px]" : "max-w-[760px]")}>
      <form action="/start" method="get" onSubmit={(e) => void submit(e)} className="flex w-full flex-col gap-3 rounded-[22px] bg-white p-3 text-start shadow-[0_24px_60px_-28px_#1416134d] outline outline-1 -outline-offset-1 outline-line">
        <input type="hidden" name="lang" value={locale} />
        <fieldset className="flex flex-col gap-2 px-1 pt-1">
          <legend className="sr-only">{s.label}</legend>
          <div role="radiogroup" aria-label={s.label} className="grid grid-cols-3 gap-1 rounded-[14px] bg-surface p-1">
            {s.tabs.map((x) => (
              <label key={x.mode} className="flex cursor-pointer items-center justify-center rounded-[11px] px-2 py-2 text-center text-[13.5px] font-medium text-muted transition-colors has-[:checked]:bg-white has-[:checked]:text-ink has-[:checked]:shadow-[0_1px_2px_#0000001a] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand">
                <input type="radio" name="mode" value={x.mode} checked={mode === x.mode} onChange={() => { setMode(x.mode); setResult(null); }} className="sr-only" />
                {x.label}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="flex h-[52px] min-w-0 flex-1 items-center gap-2.5 rounded-[14px] bg-surface-2 px-3.5 outline outline-1 -outline-offset-1 outline-transparent focus-within:outline-brand/50">
            <Icon name={mode === "company" ? "globe" : "search"} className="shrink-0 text-subtle" />
            <span className="sr-only">{s.label}</span>
            <input name="q" required value={q} onChange={(e) => setQ(e.target.value)} dir={mode === "company" ? "ltr" : "auto"} inputMode={mode === "company" ? "url" : undefined} maxLength={300} placeholder={tab.placeholder} data-testid="pitch-q"
              className={cx("min-w-0 flex-1 bg-transparent text-[15.5px] text-ink outline-none placeholder:text-subtle", mode === "company" && "font-latin")} />
          </label>
          {mode !== "company" && (
            <>
              <label className="sr-only" htmlFor={`market-${compact ? "c" : "h"}`}>{s.market}</label>
              <select id={`market-${compact ? "c" : "h"}`} name="market" value={market} onChange={(e) => setMarket(e.target.value)} className="h-[52px] rounded-[14px] bg-surface-2 px-3 text-[14.5px] text-ink outline-none sm:w-[150px]">
                {(Object.keys(MARKETS) as (keyof typeof MARKETS)[]).map((m) => <option key={m} value={m}>{MARKETS[m][locale]}</option>)}
              </select>
            </>
          )}
          <button type="submit" disabled={busy} data-testid="pitch-go" className="flex h-[52px] cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-brand px-6 text-[15.5px] font-medium text-white transition-colors hover:bg-brand-2 disabled:opacity-70">
            {busy ? t.busy : s.submit}
            {!busy && <Icon name="arrow-right" size={15} flip />}
          </button>
        </div>
        <p className="px-1.5 pb-0.5 text-[12.5px] leading-[19px] text-subtle rtl:leading-[22px]">{s.note}</p>
      </form>

      {result && (
        <div className="flex flex-col gap-2.5 text-start" data-testid="pitch-preview">
          {result.none ? <p className="rounded-[14px] bg-white px-4 py-3 text-[14px] text-muted outline outline-1 -outline-offset-1 outline-line">{t.none}</p> : (
            <>
              <span className="text-[12.5px] font-medium text-subtle">{t.example}</span>
              <PreviewList lang={locale} rows={result.rows} locked />
              {result.more > 0 && <span className="text-[13px] text-muted">{t.more(result.more)}</span>}
            </>
          )}
          <a href={startUrl()} data-testid="pitch-signup" className="flex h-12 w-fit items-center gap-2 rounded-full bg-ink px-5 text-[14.5px] font-medium text-white hover:opacity-90">{t.cta(result.total)}<Icon name="arrow-right" size={14} flip /></a>
        </div>
      )}
    </div>
  );
}
