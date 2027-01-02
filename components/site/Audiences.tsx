"use client";

import { LANDING } from "@/lib/site/landing";
import type { ToolLang } from "@/lib/site/tools";
import { runHero } from "./HeroSearch";
import { Icon } from "./ui";

/**
 * Who a visitor can reach, right after the hero: one card per kind of deal
 * (a large company, a partner, a retail chain), each with its own companies
 * and its own deciders. A role runs in the hero's search box, free; the link
 * at the foot opens the ready list of companies.
 */
export function Audiences({ lang }: { lang: ToolLang }) {
  const t = LANDING[lang].who;
  return (
    <ul className="grid gap-4 lg:grid-cols-3" data-testid="audiences">
      {t.items.map((a) => (
        <li key={a.id} className="flex flex-col rounded-[24px] bg-white p-6 outline outline-1 -outline-offset-1 outline-rule sm:p-7">
          <span className="flex size-12 items-center justify-center rounded-[14px] bg-wash text-brand"><Icon name={a.icon} size={22} /></span>
          <h3 className="mt-5 text-[22px] leading-[1.3] font-medium text-balance text-ink">{a.title}</h3>
          <p className="mt-2 text-[15.5px] leading-[1.65] text-muted rtl:leading-[1.9]">{a.body}</p>
          <ul className="mt-5 flex flex-col gap-2 text-[15px] text-ink">
            {a.kinds.map((k) => <li key={k} className="flex items-center gap-2.5"><Icon name="check" size={14} className="text-success-ink" />{k}</li>)}
          </ul>
          <p className="mt-6 border-t border-rule pt-5 text-[14px] text-muted">{t.deciders}</p>
          <ul className="mt-2.5 mb-6 flex flex-wrap gap-2">
            {a.roles.map((r) => (
              <li key={r.q}><button type="button" onClick={() => runHero(r.q)} data-track="Audience role tried" className="flex h-9 cursor-pointer items-center rounded-full bg-wash px-3.5 text-[14px] text-ink hover:bg-wash-2">{r.label}</button></li>
            ))}
          </ul>
          <div className="mt-auto flex flex-col gap-3">
            <button type="button" onClick={() => runHero(a.go.q)} data-testid={`audience-${a.id}`} data-track="Audience search run" className="flex h-12 cursor-pointer items-center justify-center rounded-[12px] px-5 text-[15.5px] font-medium text-brand outline outline-1 -outline-offset-1 outline-brand/40 hover:bg-wash">{a.go.label}</button>
            <a href={`/campaigns?t=${a.list.goal}&lang=${lang}`} data-track="Ready list opened" className="flex min-h-9 items-center justify-center gap-2 text-[14.5px] text-muted hover:text-ink">{t.list}: {a.list.label}<Icon name="arrow-right" size={13} flip /></a>
          </div>
        </li>
      ))}
    </ul>
  );
}
