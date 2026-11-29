"use client";

import { useState, type FormEvent } from "react";
import { Icon, cx, type IconKey } from "@/components/site/ui";
import { routeQuery } from "@/lib/preview";

type Lang = "ar" | "en";
export type TopMode = "companies" | "people" | "person" | "news" | "list";

const C = {
  en: {
    title: "Search", sub: "Type a role, a company's website, a work email, or your goal, and we'll take it from there.",
    ph: "e.g. head of claims · foodics.com · name@company.com · get hired at tabby.ai in product", go: "Go", reading: "Reading…",
    modes: { people: "People", companies: "Companies", person: "A person", news: "News", list: "Full list" } as Record<TopMode, string>,
    hints: { people: "Free preview", companies: "1 credit", person: "1 credit", news: "1 credit", list: "5 credits" } as Record<TopMode, string>,
  },
  ar: {
    title: "البحث", sub: "اكتب منصبًا، أو موقع شركة، أو بريد عمل، أو هدفك، والباقي علينا.",
    ph: "مثال: رئيس المطالبات · foodics.com · name@company.com · أبي وظيفة في tabby.ai بفريق المنتج", go: "ابحث", reading: "نقرأ…",
    modes: { people: "أشخاص", companies: "شركات", person: "شخص محدد", news: "أخبار", list: "قائمة كاملة" } as Record<TopMode, string>,
    hints: { people: "معاينة مجانية", companies: "رصيد واحد", person: "رصيد واحد", news: "رصيد واحد", list: "٥ أرصدة" } as Record<TopMode, string>,
  },
};
const ICON: Record<TopMode, IconKey> = { people: "users", companies: "building", person: "user-search", news: "newspaper", list: "file-text" };
const ORDER: TopMode[] = ["people", "companies", "person", "news", "list"];

/**
 * The one search: a box that understands a role, a website or a goal, and the
 * five ways in as tabs (Full list included — /new lives here now).
 */
export function SearchTop({ lang, active, onMode, heading = true }: { lang: Lang; active: TopMode; onMode?: (m: Exclude<TopMode, "list">) => void; heading?: boolean }) {
  const t = C[lang];
  const [q, setQ] = useState("");
  const href = (m: TopMode, extra: Record<string, string> = {}) => `/search?${new URLSearchParams({ mode: m, lang, ...extra })}`;

  const [busy, setBusy] = useState(false);

  async function go(e: FormEvent) {
    e.preventDefault();
    const r = routeQuery(q);
    if (!r) return;
    const text = q.trim();
    if (r.kind === "understand") {
      // A goal aimed at one company: work out which company and which team, then open it there.
      setBusy(true);
      try {
        const res = await fetch("/api/understand", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text }) });
        const g = (await res.json()) as { goal?: string; domain?: string; titles?: string[] };
        if (g.domain) { window.location.href = `/company/${g.domain}?${new URLSearchParams({ lang, ...(g.titles?.length ? { role: g.titles.join(", ") } : {}), ...(g.goal ? { goal: g.goal } : {}) })}`; return; }
        window.location.href = g.goal === "job" && g.titles?.length ? href("people", { q: g.titles.join(", "), run: "1" }) : href("list", { q: text });
      } catch { window.location.href = href("list", { q: text }); }
      return;
    }
    window.location.href = r.kind === "company" ? `/company/${r.domain}?lang=${lang}`
      : r.kind === "email" ? `/person?${new URLSearchParams({ email: r.email, lang })}`
      : r.kind === "list" ? href("list", { q: text })
      : href("people", { q: text, run: "1" });
  }

  return (
    <div className="flex flex-col gap-4" data-testid="search-top">
      {heading && <div className="flex flex-col gap-1.5">
        <h1 className="display font-display text-[30px] leading-[1.1] font-medium tracking-[-1px] text-ink">{t.title}</h1>
        <p className="max-w-[640px] text-[15px] text-muted rtl:leading-[26px]">{t.sub}</p>
      </div>}
      <form onSubmit={go} className="flex gap-2 rounded-[18px] bg-white p-2 shadow-[0_18px_48px_-30px_#14161340] outline outline-1 -outline-offset-1 outline-line">
        <label className="flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-[12px] bg-surface-2 px-3.5">
          <Icon name="search" className="shrink-0 text-subtle" />
          <input value={q} onChange={(e) => setQ(e.target.value)} dir="auto" placeholder={t.ph} aria-label={t.title} data-testid="smart-q"
            className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-subtle" />
        </label>
        <button type="submit" disabled={busy} data-testid="smart-go" className="h-12 shrink-0 cursor-pointer rounded-[12px] bg-brand px-5 text-[15px] font-medium text-white hover:bg-brand-2 disabled:opacity-70">{busy ? t.reading : t.go}</button>
      </form>
      <nav role="tablist" aria-label={t.title} className="flex flex-wrap gap-1.5">
        {ORDER.map((m) => {
          const cls = cx("flex items-center gap-2 rounded-full px-3.5 py-2 text-[13.5px] font-medium transition-colors", active === m ? "bg-ink text-white" : "bg-white text-ink-2 outline outline-1 -outline-offset-1 outline-line hover:bg-surface");
          const inner = <><Icon name={ICON[m]} size={14} />{t.modes[m]}<span className={cx("rounded-full px-1.5 text-[10.5px]", active === m ? "bg-white/15" : "bg-surface text-subtle")}>{t.hints[m]}</span></>;
          return onMode && m !== "list"
            ? <button key={m} type="button" role="tab" aria-selected={active === m} data-testid={`tab-${m}`} onClick={() => onMode(m)} className={cx(cls, "cursor-pointer")}>{inner}</button>
            : <a key={m} role="tab" aria-selected={active === m} data-testid={`tab-${m}`} href={href(m)} className={cls}>{inner}</a>;
        })}
      </nav>
    </div>
  );
}
