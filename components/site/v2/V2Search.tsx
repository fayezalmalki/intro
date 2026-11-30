"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { PreviewList, type PreviewRow } from "@/components/app/PreviewList";
import { MARKETS } from "@/lib/search/markets";
import { v2Ar, v2En, type V2Copy } from "@/lib/site/v2";
import { packRow } from "@/lib/unlock-row";
import { Icon, cx } from "../ui";

/**
 * The v2 hero search: a free people or company preview right here, no
 * account. Unlock on a row signs the visitor in and unlocks that person on
 * arrival (/start?to=unlock → /login → /unlock). Without JavaScript it is a
 * plain GET form to /start.
 */
export function V2Search({ locale, signedIn, id }: { locale: V2Copy["locale"]; signedIn: boolean; id: string }) {
  // Copied here rather than passed in: the copy holds functions, which cannot cross from a server component.
  const s = (locale === "ar" ? v2Ar : v2En).search;
  const [mode, setMode] = useState<"people" | "company">("people");
  const [q, setQ] = useState("");
  const [market, setMarket] = useState("SA");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<{ rows: PreviewRow[]; total: number; more: number } | null>(null);
  const startUrl = () => `/start?${new URLSearchParams(mode === "company" ? { lang: locale, to: "company", domain: q } : { lang: locale, mode: "people", q, market })}`;
  const unlockUrl = (p: PreviewRow) => `/start?${new URLSearchParams({ lang: locale, to: "unlock", row: packRow({ ...p, market }) })}`;

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setResult(null);
    try {
      const r = await fetch("/api/preview", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(mode === "company" ? { kind: "company", domain: q, market } : { kind: "people", describe: q, market }) });
      if (!r.ok) { window.location.href = startUrl(); return; }
      const j = (await r.json()) as { people: PreviewRow[]; total: number; more: number };
      setResult({ rows: j.people, total: j.total, more: j.more });
    } catch {
      window.location.href = startUrl();
    } finally {
      setBusy(false);
    }
  }

  const input = useRef<HTMLInputElement>(null);
  // "Open a company" links to #company: switch the hero search to that tab.
  useEffect(() => {
    if (id !== "search") return;
    const go = () => {
      if (window.location.hash !== "#company") return;
      setMode("company"); setResult(null);
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "center" });
      setTimeout(() => input.current?.focus(), 300);
    };
    go();
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, [id]);
  const tab = mode === "company" ? s.company : s.people;
  return (
    <div className="flex w-full flex-col gap-3" id={id}>
      <form action="/start" method="get" onSubmit={(e) => void submit(e)} className="flex w-full flex-col gap-2.5 rounded-[20px] bg-white p-2.5 text-start shadow-[0_30px_80px_-30px_#000000a0]">
        <input type="hidden" name="lang" value={locale} />
        <div role="radiogroup" aria-label={s.label} className="flex gap-1 px-1 pt-1">
          {(["people", "company"] as const).map((m) => (
            <label key={m} className="flex cursor-pointer items-center rounded-full px-3 py-1.5 text-[13.5px] font-medium text-muted has-[:checked]:bg-[#0f2a20] has-[:checked]:text-white has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand">
              <input type="radio" name="mode" value={m} checked={mode === m} onChange={() => { setMode(m); setResult(null); }} className="sr-only" />
              {m === "company" ? s.company.label : s.people.label}
            </label>
          ))}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="flex h-[52px] w-full min-w-0 shrink-0 items-center gap-2.5 sm:w-auto sm:flex-1 sm:shrink rounded-[14px] bg-surface-2 px-3.5 focus-within:outline focus-within:outline-2 focus-within:outline-brand/50">
            <Icon name={mode === "company" ? "globe" : "search"} className="shrink-0 text-subtle" />
            <span className="sr-only">{s.label}</span>
            <input ref={input} name="q" required value={q} onChange={(e) => setQ(e.target.value)} dir={mode === "company" ? "ltr" : "auto"} inputMode={mode === "company" ? "url" : undefined} maxLength={300} placeholder={tab.placeholder} data-testid="v2-q"
              className={cx("min-w-0 flex-1 bg-transparent text-[15.5px] text-ink outline-none placeholder:text-subtle", mode === "company" && "font-latin")} />
          </label>
          {mode === "people" && (
            <>
              <label className="sr-only" htmlFor={`${id}-market`}>{s.market}</label>
              <select id={`${id}-market`} name="market" value={market} onChange={(e) => setMarket(e.target.value)} className="h-[52px] rounded-[14px] bg-surface-2 px-3 text-[14.5px] text-ink outline-none sm:w-[150px]">
                {(Object.keys(MARKETS) as (keyof typeof MARKETS)[]).map((m) => <option key={m} value={m}>{MARKETS[m][locale]}</option>)}
              </select>
            </>
          )}
          <button type="submit" disabled={busy} data-testid="v2-go" className="flex h-[52px] cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-brand px-6 text-[15.5px] font-medium text-white transition-colors hover:bg-brand-2 disabled:opacity-70">
            {busy ? s.busy : s.submit}
          </button>
        </div>
      </form>
      <p className="text-[13px] text-white/70">{s.note}</p>

      {result && (
        <div className="flex flex-col gap-2.5 rounded-[18px] bg-white/95 p-3 text-start" data-testid="v2-preview">
          {result.rows.length === 0 ? <p className="px-1 py-1 text-[14px] text-muted">{s.none}</p> : (
            <>
              <span className="px-1 text-[12.5px] font-medium text-subtle">{s.free}</span>
              <PreviewList lang={locale} rows={result.rows} market={market} locked signedOutUnlock={signedIn ? undefined : unlockUrl} />
              {result.more > 0 && <span className="px-1 text-[13px] text-muted">{s.more(result.more)}</span>}
            </>
          )}
          <a href={startUrl()} className="flex h-11 w-fit items-center gap-2 rounded-full bg-[#0f2a20] px-5 text-[14px] font-medium text-white hover:opacity-90">{s.seeAll(result.total)}</a>
        </div>
      )}
    </div>
  );
}
