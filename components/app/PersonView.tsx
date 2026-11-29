"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/site/ui";
import { Illustration } from "@/components/site/Illustration";
import { PreviewList, type PreviewRow } from "./PreviewList";

type Lang = "ar" | "en";
type Person = { name: string; title: string; company: string; companyDomain: string; industry?: string; seniority?: string; department?: string; decisionMaker: boolean };

const C = {
  en: {
    loading: "Looking up this email…", personal: "That's a personal address. We only look up work emails, so we find companies, not private people.",
    none: "We don't have a record of this address.", noneSub: (d: string) => `Here are the people we have at ${d}. Unlock the one you mean.`, likely: "Most likely them", people: (d: string, n: number) => `People at ${d} · ${n}`, openCo: (d: string) => `Open ${d}`, another: "Look up another email", error: "Our data provider didn't answer. Try again in a moment.", retry: "Try again", cap: "You've used today's free lookups. They reset tomorrow.",
    decides: "Decision maker", open: "Open the company", unlockSelf: "Unlock their full name, LinkedIn and work email",
    team: (c: string, n: number) => `Same level at ${c} · ${n}`, free: "Free preview", noTeam: "No one else at this level is listed.",
  },
  ar: {
    loading: "نبحث عن صاحب هذا البريد…", personal: "هذا بريد شخصي. نبحث ببريد العمل فقط، عشان نلقى الشركات مو الأشخاص في حياتهم الخاصة.",
    none: "ما عندنا سجل لهذا البريد.", noneSub: (d: string) => `هذولا الأشخاص اللي عندنا في ${d}. اكشف اللي تقصده.`, likely: "الأغلب إنه هو", people: (d: string, n: number) => `أشخاص في ${d} · ${n}`, openCo: (d: string) => `افتح ${d}`, another: "ابحث عن بريد ثاني", error: "مزوّد البيانات ما ردّ. جرّب بعد لحظة.", retry: "جرّب مرة ثانية", cap: "استخدمت البحث المجاني لليوم، ويرجع بكرة.",
    decides: "صاحب قرار", open: "افتح الشركة", unlockSelf: "اكشف اسمه الكامل ولينكدإن وبريد عمله",
    team: (c: string, n: number) => `بنفس المستوى في ${c} · ${n}`, free: "معاينة مجانية", noTeam: "ما فيه غيره بهذا المستوى.",
  },
};

/** A work email → who it belongs to, and people at the same level in their company. */
export function PersonView({ lang, email, credits }: { lang: Lang; email: string; credits?: number }) {
  const t = C[lang];
  const [state, setState] = useState<"loading" | "ready" | "none" | "personal" | "error" | "cap">("loading");
  const [person, setPerson] = useState<Person | null>(null);
  const [self, setSelf] = useState<PreviewRow | null>(null);
  const [team, setTeam] = useState<PreviewRow[]>([]);
  const [total, setTotal] = useState(0);
  const [miss, setMiss] = useState<{ domain: string; likely: PreviewRow | null; people: PreviewRow[]; total: number } | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    void (async () => {
      const r = await fetch("/api/person", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email }) }).catch(() => null);
      const j = (await r?.json().catch(() => ({}))) as { person?: Person | null; self?: PreviewRow | null; teammates?: PreviewRow[]; total?: number; error?: string; domain?: string; likely?: PreviewRow | null; people?: PreviewRow[] };
      if (!r || !r.ok) { setState(j?.error === "personal_email" ? "personal" : j?.error === "preview_cap" ? "cap" : "error"); return; }
      if (!j.person) { setMiss({ domain: j.domain ?? email.split("@")[1], likely: j.likely ?? null, people: j.people ?? [], total: j.total ?? 0 }); setState("none"); return; }
      setPerson(j.person); setSelf(j.self ?? null); setTeam(j.teammates ?? []); setTotal(j.total ?? 0); setState("ready");
    })();
  }, [email, attempt]);

  if (state === "loading") return (
    <div className="flex flex-col items-center gap-3 rounded-[20px] bg-white p-7 text-center outline outline-1 -outline-offset-1 outline-line" data-testid="person-loading">
      <Illustration kind="relationships" width={260} className="-my-2" />
      <strong className="text-[17px] font-semibold text-ink">{t.loading}</strong>
    </div>
  );
  const domain = miss?.domain ?? email.split("@")[1] ?? "";
  const actions = (
    <div className="flex flex-wrap gap-2">
      {state === "error" && <button type="button" onClick={() => { setState("loading"); setAttempt((a) => a + 1); }} className="flex h-10 cursor-pointer items-center gap-1.5 rounded-full bg-brand px-4 text-[13.5px] font-medium text-white"><Icon name="refresh" size={14} />{t.retry}</button>}
      {domain && state !== "personal" && <a href={`/company/${domain}?lang=${lang}`} className={`flex h-10 items-center gap-1.5 rounded-full px-4 text-[13.5px] font-medium ${state === "error" ? "bg-white text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface" : "bg-brand text-white"}`}><Icon name="building" size={14} /><span dir="auto">{t.openCo(domain)}</span></a>}
      <a href={`/search?lang=${lang}`} className="flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-[13.5px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface"><Icon name="search" size={14} />{t.another}</a>
    </div>
  );
  if (state !== "ready" || !person) return (
    <div className="flex flex-col gap-5" data-testid="person-empty">
      <div className="flex flex-col items-start gap-3 rounded-[20px] bg-white p-6 outline outline-1 -outline-offset-1 outline-line sm:p-7">
        <strong className="text-[17px] font-semibold text-ink">{state === "personal" ? t.personal : state === "cap" ? t.cap : state === "error" ? t.error : t.none}</strong>
        {state === "none" && miss && (miss.likely || miss.people.length > 0) && <span className="text-[14px] text-muted" dir="auto">{t.noneSub(domain)}</span>}
        {actions}
      </div>
      {state === "none" && miss?.likely && (
        <section className="flex flex-col gap-2">
          <h2 className="text-[15px] font-semibold text-ink">{t.likely}</h2>
          <PreviewList lang={lang} rows={[miss.likely]} credits={credits} />
        </section>
      )}
      {state === "none" && miss && miss.people.length > 0 && (
        <section className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[17px] font-semibold text-ink" dir="auto">{t.people(domain, miss.total)}</h2>
            <span className="rounded-full bg-mint px-2 py-0.5 text-[11.5px] font-medium text-brand">{t.free}</span>
          </div>
          <PreviewList lang={lang} rows={miss.people} credits={credits} />
        </section>
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-5" data-testid="person-view">
      <section className="flex flex-wrap items-center gap-4 rounded-[20px] bg-white p-5 outline outline-1 -outline-offset-1 outline-line sm:p-6">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-mint text-[22px] font-semibold text-brand">{person.name[0]}</span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="flex flex-wrap items-center gap-2">
            <h1 className="display font-display text-[26px] leading-[1.15] font-medium text-ink" dir="auto">{self ? `${self.firstName} ${self.lastMasked}` : person.name.split(" ")[0]}</h1>
            {person.decisionMaker && <span className="rounded-full bg-success-soft px-2 py-0.5 text-[11.5px] font-medium text-success-ink">{t.decides}</span>}
          </span>
          <p className="flex flex-wrap items-center gap-x-2 text-[14px] text-muted" dir="auto">{person.title}<span className="text-faint">·</span>{person.company}{person.industry && <><span className="text-faint">·</span>{person.industry}</>}</p>
        </div>
        <a href={`/company/${person.companyDomain}?lang=${lang}`} className="flex h-10 items-center gap-1.5 rounded-full bg-white px-4 text-[13.5px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface"><Icon name="building" size={14} />{t.open}</a>
      </section>
      {self && (
        <section className="flex flex-col gap-2">
          <span className="text-[13px] text-subtle">{t.unlockSelf}</span>
          <PreviewList lang={lang} rows={[self]} credits={credits} />
        </section>
      )}
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-[17px] font-semibold text-ink">{t.team(person.company, team.length)}</h2>
          <span className="rounded-full bg-mint px-2 py-0.5 text-[11.5px] font-medium text-brand">{t.free}</span>
        </div>
        {team.length ? <PreviewList lang={lang} rows={team} credits={credits} /> : <p className="text-[14px] text-muted">{t.noTeam}</p>}
        {total > team.length + (self ? 1 : 0) && <span className="text-[12.5px] text-subtle">+{total - team.length - (self ? 1 : 0)}</span>}
      </section>
    </div>
  );
}
