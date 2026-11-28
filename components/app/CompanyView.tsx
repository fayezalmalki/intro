"use client";

import { useEffect, useMemo, useState } from "react";
import { Icon, cx } from "@/components/site/ui";
import { Illustration } from "@/components/site/Illustration";
import { Spot } from "@/components/site/Spot";
import { SignalList, type SignalItem } from "./SignalList";

type Lang = "ar" | "en";
type Person = { name: string; title: string; company: string; companyDomain: string; profileUrl?: string; location?: string; servedBy: string; seniority: string; leader: boolean; level?: string; department?: string };
type Company = { name: string; domain: string; description?: string; industry?: string; employees?: number; size?: string; location?: string; linkedinUrl?: string };
type Profile = { company: Company | null; signals: SignalItem[]; people: Person[] };
type Row = { leadId?: string; saving?: boolean; revealing?: boolean; email?: string | null; status?: string; error?: string };

const C = {
  en: {
    loading: "Reading the company — details, news, open jobs and who works there…", loadingSub: "Usually under 20 seconds. One credit, refunded if we find nothing.",
    error: "We couldn't load this company right now.", retry: "Try again", none: "We couldn't find this company.", noneSub: "Check the website — e.g. qimma.sa — or search by name.",
    people: (n: number) => `Who works there · ${n}`, why: "Why now?", noSignals: "Nothing dated in the last months.", all: "All", leaders: "Decision makers", managers: "Managers", others: "Others",
    save: "Save", saved: "Open lead", reveal: "Reveal email", revealing: "Looking up…", oneCredit: "1 credit", saveLeaders: (n: number) => `Save the ${n} decision makers`, savedN: (n: number) => `${n} saved to your leads`,
    level: "Level", dept: "Team", hiringN: (n: number) => `${n} open roles`, allSignals: (n: number) => `Show all ${n}`, less: "Show less", fullList: "Full list", listQ: (c: string) => `Decision makers at ${c} and companies like it`,
    inSaudi: "In Saudi Arabia", leader: "Decision maker", employees: (n: string) => `${n} employees`, website: "Website", source: "Licensed business data · news and job boards",
    status: { valid: "Verified", risky: "Unconfirmed", invalid: "Invalid", not_found: "Not found" } as Record<string, string>,
  },
  ar: {
    loading: "نقرأ الشركة: بياناتها، أخبارها، وظائفها، ومين يشتغل فيها…", loadingSub: "عادةً أقل من ٢٠ ثانية. رصيد واحد، ويرجع إذا ما لقينا شيء.",
    error: "ما قدرنا نفتح الشركة الحين.", retry: "جرّب مرة ثانية", none: "ما لقينا هذي الشركة.", noneSub: "تأكد من الموقع، مثل qimma.sa، أو ابحث بالاسم.",
    people: (n: number) => `مين يشتغل هناك · ${n}`, why: "ليش الحين؟", noSignals: "ما فيه شيء بتاريخ حديث.", all: "الكل", leaders: "أصحاب قرار", managers: "مدراء", others: "غيرهم",
    save: "احفظ", saved: "افتح", reveal: "اكشف البريد", revealing: "نبحث…", oneCredit: "رصيد واحد", saveLeaders: (n: number) => `احفظ أصحاب القرار (${n})`, savedN: (n: number) => `حفظنا ${n} في عملائك`,
    level: "المستوى", dept: "القسم", hiringN: (n: number) => `${n} وظيفة مفتوحة`, allSignals: (n: number) => `عرض الكل (${n})`, less: "أقل", fullList: "قائمة كاملة", listQ: (c: string) => `أصحاب القرار في ${c} والشركات المشابهة لها`,
    inSaudi: "في السعودية", leader: "صاحب قرار", employees: (n: string) => `${n} موظف`, website: "الموقع", source: "بيانات أعمال مرخّصة · أخبار ولوحات وظائف",
    status: { valid: "موثّق", risky: "غير مؤكد", invalid: "غير صالح", not_found: "ما لقيناه" } as Record<string, string>,
  },
};

/** The provider's job functions, in Arabic for the Arabic page. Unknown ones stay as given. */
const DEPT_AR: Record<string, string> = {
  "Finance & Accounting": "المالية والمحاسبة", "Operations": "العمليات", "Customer/Client Service": "خدمة العملاء",
  "Information Technology": "تقنية المعلومات", "General Business & Management": "الإدارة العامة", "Sales": "المبيعات",
  "Marketing": "التسويق", "Human Resources": "الموارد البشرية", "Engineering": "الهندسة", "Legal": "الشؤون القانونية",
  "Product Management": "إدارة المنتج", "Research": "البحث", "Purchasing": "المشتريات", "Procurement": "المشتريات",
  "Business Development": "تطوير الأعمال", "Consulting": "الاستشارات", "Design": "التصميم", "Education": "التعليم",
  "Healthcare": "الرعاية الصحية", "Administrative": "الشؤون الإدارية", "Supply Chain": "سلاسل الإمداد", "Other": "أخرى",
};
const deptLabel = (d: string, lang: Lang) => (lang === "ar" ? DEPT_AR[d] ?? d : d);

async function post<T>(path: string, body?: unknown): Promise<T> {
  const r = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body ?? {}) });
  const json = (await r.json().catch(() => ({}))) as T & { error?: string; balance?: number };
  if (!r.ok) throw new Error(json.error ?? "upstream");
  if (typeof json.balance === "number") document.querySelectorAll("[data-credits]").forEach((el) => { el.textContent = String(json.balance); });
  return json;
}

const key = (p: Person) => p.profileUrl ?? `${p.name}@${p.companyDomain}`;
const band = (p: Person) => (p.leader ? "leaders" : /manager|lead/i.test(p.title) ? "managers" : "others");

/** A company page from its website: who they are, why now, who works there. */
export function CompanyView({ lang, domain, market = "SA" }: { lang: Lang; domain: string; market?: string }) {
  const t = C[lang];
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");
  const [profile, setProfile] = useState<Profile | null>(null);
  const [allSignals, setAllSignals] = useState(false);
  const [filter, setFilter] = useState<"all" | "leaders" | "managers" | "others">("all");
  const [dept, setDept] = useState<string | null>(null);
  const [rows, setRows] = useState<Record<string, Row>>({});
  const [bulk, setBulk] = useState<{ busy: boolean; done?: number }>({ busy: false });

  async function load() {
    setState("loading");
    try {
      const r = await post<{ results: Profile }>("/api/search", { kind: "company", domain, market });
      setProfile(r.results); setState("ready");
    } catch { setState("error"); }
  }
  useEffect(() => { void load(); }, [domain]); // eslint-disable-line react-hooks/exhaustive-deps

  const people = profile?.people ?? [];
  const depts = useMemo(() => [...new Set(people.map((p) => p.department).filter((d): d is string => Boolean(d)))].slice(0, 6), [people]);
  const shown = people.filter((p) => (filter === "all" || band(p) === filter) && (!dept || p.department === dept));

  async function save(p: Person): Promise<string | undefined> {
    const k = key(p);
    if (rows[k]?.leadId) return rows[k].leadId;
    setRows((x) => ({ ...x, [k]: { ...x[k], saving: true } }));
    try {
      const r = await post<{ leadId: string }>("/api/leads", { person: p, market });
      setRows((x) => ({ ...x, [k]: { ...x[k], saving: false, leadId: r.leadId } }));
      return r.leadId;
    } catch (e) { setRows((x) => ({ ...x, [k]: { ...x[k], saving: false, error: (e as Error).message } })); }
  }
  async function reveal(p: Person) {
    const k = key(p);
    const leadId = await save(p);
    if (!leadId) return;
    setRows((x) => ({ ...x, [k]: { ...x[k], revealing: true } }));
    try {
      const r = await post<{ email: string | null; status: string }>(`/api/leads/${leadId}/reveal`);
      setRows((x) => ({ ...x, [k]: { ...x[k], revealing: false, email: r.email, status: r.status } }));
    } catch (e) { setRows((x) => ({ ...x, [k]: { ...x[k], revealing: false, error: (e as Error).message } })); }
  }
  async function saveLeaders() {
    setBulk({ busy: true }); let n = 0;
    for (const p of people.filter((x) => x.leader && !rows[key(x)]?.leadId)) if (await save(p)) n++;
    setBulk({ busy: false, done: n });
  }

  if (state === "loading") return (
    <div className="flex flex-col items-center gap-3 rounded-[20px] bg-white p-7 text-center outline outline-1 -outline-offset-1 outline-line" data-testid="company-loading">
      <Illustration kind="signals" width={260} className="-my-2" />
      <strong className="text-[17px] font-semibold text-ink">{t.loading}</strong>
      <span className="text-[14px] text-muted">{t.loadingSub}</span>
    </div>
  );
  if (state === "error" || !profile || (!profile.company && !people.length && !profile.signals.length)) return (
    <div className="flex flex-col items-start gap-4 rounded-[20px] bg-white p-7 outline outline-1 -outline-offset-1 outline-line">
      <Spot kind="search" />
      <strong className="text-[17px] font-semibold text-ink">{state === "error" ? t.error : t.none}</strong>
      <span className="text-[14px] text-muted">{t.noneSub}</span>
      {state === "error" && <button type="button" onClick={() => void load()} className="h-10 cursor-pointer rounded-full bg-brand px-4 text-[14px] font-medium text-white">{t.retry}</button>}
    </div>
  );

  const c = profile.company;
  const leaders = people.filter((p) => p.leader && !rows[key(p)]?.leadId).length;
  const facts = [c?.industry, c?.employees ? t.employees(c.employees.toLocaleString("en")) : c?.size ? t.employees(c.size) : undefined, c?.location].filter(Boolean) as string[];
  const chip = (on: boolean) => cx("cursor-pointer rounded-full px-3 py-1.5 text-[13px] font-medium", on ? "bg-brand text-white" : "bg-white text-ink-2 outline outline-1 -outline-offset-1 outline-line hover:bg-surface");

  const sigs = profile.signals;
  const hiring = sigs.filter((x) => x.kind === "hiring").length;
  const ink = "flex h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-ink px-4 text-[13.5px] font-medium text-white hover:opacity-90 disabled:opacity-60";
  const line = "flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-white px-4 text-[13.5px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface";

  return (
    <div className="flex flex-col gap-5" data-testid="company-view">
      <section className="flex flex-col gap-4 rounded-[20px] bg-white p-5 outline outline-1 -outline-offset-1 outline-line sm:p-6">
        <div className="flex flex-wrap items-center gap-4">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-[16px] bg-mint font-latin text-[22px] font-semibold text-brand">{(c?.name ?? domain)[0]?.toUpperCase()}</span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h1 className="display font-display text-[28px] leading-[1.15] font-medium tracking-[-0.8px] text-ink" dir="auto">{c?.name ?? domain}</h1>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13.5px] text-muted">
              {facts.map((f) => <span key={f} dir="auto" className="after:ms-2 after:text-faint after:content-['·']">{f}</span>)}
              <a href={`https://${domain}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 font-latin text-brand" dir="ltr"><Icon name="globe" size={12} />{domain}</a>
              {c?.linkedinUrl && <a href={c.linkedinUrl} target="_blank" rel="noreferrer" className="text-brand">· LinkedIn ↗</a>}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <a href={`/new?lang=${lang}&q=${encodeURIComponent(t.listQ(c?.name ?? domain))}`} className={line}><Icon name="file-text" size={14} />{t.fullList}</a>
            {leaders > 0 && <button type="button" disabled={bulk.busy} data-testid="save-leaders" onClick={() => void saveLeaders()} className={ink}><Icon name="plus" size={14} />{t.saveLeaders(leaders)}</button>}
          </div>
        </div>
        {c?.description && <p className="line-clamp-2 max-w-[860px] text-[14px] leading-[22px] text-ink-2 rtl:leading-[25px]" dir="auto">{c.description}</p>}
        {bulk.done !== undefined && <p role="status" className="text-[13px] font-medium text-success-ink">{t.savedN(bulk.done)}</p>}
      </section>

      <section aria-label={t.why} className="flex flex-col gap-2.5" data-testid="signal-strip">
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-[15px] font-semibold text-ink"><Icon name="pulse" size={14} className="text-accent" />{t.why}{hiring > 0 && <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11.5px] font-medium text-accent-ink">{t.hiringN(hiring)}</span>}</h2>
          {sigs.length > 3 && <button type="button" onClick={() => setAllSignals((v) => !v)} className="cursor-pointer text-[13px] font-medium text-brand">{allSignals ? t.less : t.allSignals(sigs.length)}</button>}
        </div>
        {sigs.length === 0 ? <p className="rounded-[14px] bg-white px-4 py-3 text-[13.5px] text-muted outline outline-1 -outline-offset-1 outline-line">{t.noSignals}</p>
          : allSignals ? <div className="rounded-[18px] bg-white p-4 outline outline-1 -outline-offset-1 outline-line"><SignalList items={sigs} lang={lang} /></div>
          : <div className="grid gap-2.5 md:grid-cols-3">{sigs.slice(0, 3).map((x, i) => <div key={i} className="min-w-0 rounded-[16px] bg-white p-1 outline outline-1 -outline-offset-1 outline-line"><SignalList items={[x]} lang={lang} compact /></div>)}</div>}
        <p className="text-[11.5px] text-subtle">{t.source}</p>
      </section>

      <div className="flex flex-col gap-5">
        <section className="flex min-w-0 flex-col gap-3">
          <h2 className="text-[17px] font-semibold text-ink">{t.people(people.length)}</h2>
          <div className="flex flex-col gap-2" data-testid="people-filters">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="w-14 shrink-0 text-[12px] text-subtle">{t.level}</span>
              {(["all", "leaders", "managers", "others"] as const).map((f) => <button key={f} type="button" onClick={() => setFilter(f)} className={chip(filter === f)}>{t[f]} <span className="opacity-60">{f === "all" ? people.length : people.filter((p) => band(p) === f).length}</span></button>)}
            </div>
            {depts.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="w-14 shrink-0 text-[12px] text-subtle">{t.dept}</span>
                {depts.map((d) => <button key={d} type="button" onClick={() => setDept(dept === d ? null : d)} className={chip(dept === d)} dir="auto">{deptLabel(d, lang)}</button>)}
              </div>
            )}
          </div>
          <ul className="flex flex-col divide-y divide-line overflow-hidden rounded-[18px] bg-white outline outline-1 -outline-offset-1 outline-line">
            {shown.map((p) => {
              const r = rows[key(p)] ?? {};
              const saudi = (p.location ?? "").toLowerCase() === "sa" || /saudi/i.test(p.location ?? "");
              return (
                <li key={key(p)} className="flex flex-wrap items-center gap-3 px-4 py-3.5">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-avatar text-[13px] font-semibold text-ink">{p.name[0]}</span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="text-[14.5px] font-semibold text-ink" dir="auto">{p.name}</span>
                      {p.leader && <span className="rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-medium text-success-ink">{t.leader}</span>}
                      {saudi && <span className="flex items-center gap-1 text-[11.5px] text-subtle"><Icon name="map-pin" size={11} />{t.inSaudi}</span>}
                      {p.profileUrl && <a href={p.profileUrl} target="_blank" rel="noreferrer" className="text-[12px] font-medium text-brand" dir="ltr">LinkedIn ↗</a>}
                    </span>
                    <span className="truncate text-[13px] text-muted" dir="auto">{p.title}{p.department ? ` · ${deptLabel(p.department, lang)}` : ""}</span>
                    {r.email && <span className="font-latin text-[13px] font-medium text-ink" dir="ltr">{r.email} <span className="text-[11px] text-subtle">{t.status[r.status ?? "risky"]}</span></span>}
                    {r.email === null && <span className="text-[12px] text-subtle">{t.status[r.status ?? "not_found"]}</span>}
                  </span>
                  <span className="flex gap-1.5">
                    {r.leadId
                      ? <a href={`/leads/${r.leadId}?lang=${lang}`} className="flex h-9 items-center gap-1.5 rounded-full bg-mint px-3 text-[13px] font-medium text-brand"><Icon name="check" size={13} />{t.saved}</a>
                      : <button type="button" disabled={r.saving} onClick={() => void save(p)} className="flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-surface px-3 text-[13px] font-medium text-ink hover:bg-hover"><Icon name="plus" size={13} />{t.save}</button>}
                    {r.email === undefined && (
                      <button type="button" disabled={r.revealing} onClick={() => void reveal(p)} className="flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-white px-3 text-[13px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface disabled:opacity-60">
                        <Icon name="mail" size={13} />{r.revealing ? t.revealing : t.reveal}{!r.revealing && <span className="rounded-full bg-surface px-1.5 text-[10.5px] text-subtle">{t.oneCredit}</span>}
                      </button>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}
