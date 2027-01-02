"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { routeAsk } from "@/lib/site/ask";
import { BUY_FIRST, LANDING } from "@/lib/site/landing";
import type { ToolLang } from "@/lib/site/tools";
import { AnswerPanel } from "./AnswerPanel";
import { PeopleField } from "./PeopleField";
import { useTool } from "./use-tool";
import { Icon, cx } from "./ui";

const EVENT = "intro:hero-search";

/** Runs a line in the hero's box from elsewhere on the page (the closing search box). */
export const runHero = (q: string) => window.dispatchEvent(new CustomEvent<string>(EVENT, { detail: q }));

/**
 * The front door's one search box. Whatever is typed (a kind of place, a role
 * or a website) goes to the free tool that answers it (lib/site/ask.ts) and
 * the answer opens right here, before any account. A line that needs the full
 * search says so and keeps the text through sign-in. Without JavaScript it is
 * a plain GET to /start.
 */
export function HeroSearch({ lang, signedIn }: { lang: ToolLang; signedIn: boolean }) {
  const t = LANDING[lang].hero;
  const [q, setQ] = useState("");
  const { busy, answer, run, clear } = useTool(lang);
  const top = useRef<HTMLDivElement>(null);

  const go = (text: string) => {
    setQ(text);
    const ask = routeAsk(text);
    void run(ask.tool, ask.tool === "company" ? ask.domain : text);
  };
  const goRef = useRef(go);
  goRef.current = go;
  useEffect(() => {
    const on = (e: Event) => {
      top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      goRef.current((e as CustomEvent<string>).detail);
    };
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);

  // On a phone the answer would open below the fold: bring the box up so it shows.
  useEffect(() => {
    if (answer && window.innerWidth < 640 && top.current && top.current.getBoundingClientRect().top > 120) {
      top.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [answer]);

  const submit = (e: FormEvent) => { e.preventDefault(); if (q.trim()) go(q); };
  const chip = "flex h-10 cursor-pointer items-center rounded-full px-4 text-[14px] whitespace-nowrap transition-colors";

  return (
    <>
      <div ref={top} className="mx-auto flex w-full max-w-[1152px] scroll-mt-24 flex-col items-center px-4 sm:px-6">
        {BUY_FIRST && <p className="mb-3 text-[15px] font-medium text-ink">{t.orFree}</p>}
        <form action="/start" method="get" onSubmit={submit} role="search"
          className="flex w-full max-w-[720px] items-center gap-2 rounded-[18px] bg-white p-2 ps-4 shadow-[0_18px_44px_-24px_rgb(29_61_51/0.45)] outline outline-1 -outline-offset-1 outline-rule focus-within:outline-2 focus-within:outline-brand">
          <input type="hidden" name="lang" value={lang} />
          <input type="hidden" name="to" value="new" />
          <Icon name="search" size={18} className="hidden text-subtle sm:block" />
          <input
            name="q" required value={q} onChange={(e) => setQ(e.target.value)} dir="auto" maxLength={300} autoComplete="off" enterKeyHint="search"
            placeholder={t.placeholder} aria-label={t.placeholder} data-testid="hero-q"
            className="h-12 min-w-0 flex-1 bg-transparent text-[16px] text-ink outline-none placeholder:text-subtle sm:text-[17px] rtl:text-right"
          />
          <button type="submit" disabled={busy} data-testid="hero-go" className={cx("flex h-12 shrink-0 cursor-pointer items-center rounded-[12px] px-5 text-[15.5px] font-medium disabled:opacity-70 sm:px-7", BUY_FIRST ? "bg-wash-2 text-brand hover:bg-wash" : "bg-brand text-white hover:bg-brand-2")}>{t.go}</button>
        </form>
        <p className="mt-4 text-center text-[13.5px] leading-[22px] text-muted">{t.note}</p>

        <div className="-mx-4 mt-5 flex w-[calc(100%+2rem)] items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:w-auto sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0" data-testid="hero-examples">
          <span className="shrink-0 pe-1 text-[14px] text-muted">{t.tryLabel}</span>
          {t.examples.map((e) => (
            <button key={e.q} type="button" disabled={busy} onClick={() => go(e.q)} className={cx(chip, q === e.q ? "bg-brand text-white" : "bg-white text-ink outline outline-1 -outline-offset-1 outline-rule hover:bg-wash")}>{e.label}</button>
          ))}
          {t.lists.map((l) => (
            <a key={l.goal} href={`/campaigns?t=${l.goal}&lang=${lang}`} data-track="Ready list opened" className={cx(chip, "gap-1.5 text-brand hover:bg-white/70")}>{l.label}<Icon name="arrow-right" size={13} flip /></a>
          ))}
        </div>

        {busy && (
          <div role="status" data-testid="hero-busy" className="mt-8 flex w-full max-w-[960px] flex-col gap-3 rounded-[20px] bg-white p-6 outline outline-1 -outline-offset-1 outline-rule">
            <span className="sr-only">{LANDING[lang].hero.go}</span>
            {[72, 54, 63].map((w) => <span key={w} className="h-10 animate-pulse rounded-[10px] bg-wash" style={{ width: `${w}%` }} />)}
          </div>
        )}
        {answer && <AnswerPanel answer={answer} lang={lang} signedIn={signedIn} onClose={clear} testId="hero-answer" className="mt-8 w-full max-w-[960px]" />}
      </div>
      {/* The example people make way for real ones. */}
      {!busy && !answer && <PeopleField lang={lang} />}
    </>
  );
}

/** The closing section's box: the same search, run back at the top where the answer opens. */
export function CloseSearch({ lang }: { lang: ToolLang }) {
  const t = LANDING[lang];
  const [q, setQ] = useState("");
  return (
    <form action="/start" method="get" onSubmit={(e) => { e.preventDefault(); if (q.trim()) runHero(q); }}
      className="flex w-full max-w-[640px] items-center gap-2 rounded-[18px] bg-white/10 p-2 ps-4 outline outline-1 -outline-offset-1 outline-white/25 focus-within:outline-2 focus-within:outline-white">
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="to" value="new" />
      <input name="q" required value={q} onChange={(e) => setQ(e.target.value)} dir="auto" maxLength={300} autoComplete="off" placeholder={t.close.placeholder} aria-label={t.close.placeholder} data-testid="close-q"
        className="h-12 min-w-0 flex-1 bg-transparent text-[16px] text-white outline-none placeholder:text-white/65 rtl:text-right" />
      <button type="submit" data-testid="close-go" className="flex h-12 shrink-0 cursor-pointer items-center rounded-[12px] bg-white px-5 text-[15.5px] font-medium text-brand hover:bg-wash sm:px-7">{t.hero.go}</button>
    </form>
  );
}
