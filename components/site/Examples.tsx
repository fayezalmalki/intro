"use client";

import { useMemo, useState } from "react";
import { EXAMPLE_CATEGORIES, EXAMPLES, EXAMPLES_PAGE, exampleHref, type Example, type ExampleCategory } from "@/lib/site/examples";
import type { ToolLang } from "@/lib/site/tools";
import { Icon, cx } from "./ui";

/** Lowercase, accents dropped ("cafe" finds "Cafés"), Arabic letter variants folded ("قهوة" finds "قهوه"). */
const fold = (v: string) =>
  v.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u064B-\u065F\u0640]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");

/**
 * /examples: every starter, searchable (both languages, so "cafe" finds
 * مقاهي on the Arabic page too), with category chips. Each card links to the
 * tool that runs it, prefilled.
 */
export function Examples({ lang }: { lang: ToolLang }) {
  const t = EXAMPLES_PAGE[lang];
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<ExampleCategory | null>(null);
  const shown = useMemo(() => {
    const words = fold(q).split(/\s+/).filter(Boolean);
    return EXAMPLES.filter((e) => {
      if (cat && e.cat !== cat) return false;
      if (!words.length) return true;
      const text = fold([e.title.en, e.title.ar, e.q.en, e.q.ar, t.tool[e.tool]].join(" "));
      return words.every((w) => text.includes(w));
    });
  }, [q, cat, t]);

  const chip = (on: boolean) => cx("shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-[13.5px] whitespace-nowrap transition-colors", on ? "bg-brand text-white" : "bg-white text-ink outline outline-1 -outline-offset-1 outline-rule hover:bg-wash");

  return (
    <section data-testid="examples">
      <label className="flex h-12 items-center gap-2.5 rounded-[14px] bg-white px-4 outline outline-1 -outline-offset-1 outline-rule">
        <Icon name="search" size={16} className="shrink-0 opacity-50" />
        <span className="sr-only">{t.search}</span>
        <input
          type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t.search} autoComplete="off" data-testid="examples-search"
          className="min-w-0 flex-1 bg-transparent text-[15.5px] text-ink outline-none placeholder:text-[#8a877e]"
        />
      </label>

      <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group">
        <button type="button" onClick={() => setCat(null)} className={chip(cat === null)} aria-pressed={cat === null}>{t.all}</button>
        {EXAMPLE_CATEGORIES.map((c) => (
          <button key={c.id} type="button" onClick={() => setCat(cat === c.id ? null : c.id)} className={chip(cat === c.id)} aria-pressed={cat === c.id} data-testid={`examples-cat-${c.id}`}>
            {c[lang]}
          </button>
        ))}
      </div>

      <p className="mt-5 text-[13.5px]" style={{ color: "#5f5c54" }} aria-live="polite" data-testid="examples-count">{t.count(shown.length)}</p>

      {shown.length ? (
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((e) => <li key={e.id}><ExampleCard e={e} lang={lang} /></li>)}
        </ul>
      ) : (
        <p className="mt-6 text-[15px]" style={{ color: "#5f5c54" }}>{t.none}</p>
      )}
    </section>
  );
}

export function ExampleCard({ e, lang }: { e: Example; lang: ToolLang }) {
  const t = EXAMPLES_PAGE[lang];
  const site = e.tool === "company" || e.tool === "similar" || e.tool === "gtm";
  return (
    <a
      href={exampleHref(e, lang)} data-testid={`example-${e.id}`}
      className="group flex h-full flex-col gap-2 rounded-[16px] bg-white p-5 outline outline-1 -outline-offset-1 outline-rule transition-colors hover:outline-brand"
    >
      <span className="text-[13px] text-success-ink">{t.tool[e.tool]}</span>
      <span className="text-[16px] font-medium text-ink">{e.title[lang]}</span>
      <span className={cx("line-clamp-2 text-start text-[14px] leading-[1.6] text-muted", site && "font-latin")} dir={site ? "ltr" : undefined}>{e.q[lang]}</span>
      <span className="mt-auto flex items-center gap-1 pt-1 text-[14px] font-medium text-brand">
        {t.run}<Icon name="arrow-right" size={13} flip={lang === "ar"} className="transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
      </span>
    </a>
  );
}
