"use client";

import { useEffect, useState } from "react";
import { Icon, cx } from "@/components/site/ui";
import { Illustration } from "@/components/site/Illustration";
import { Spot } from "@/components/site/Spot";
import { PreviewList, type PreviewRow } from "./PreviewList";
import { SignalList, type SignalItem } from "./SignalList";

type Lang = "ar" | "en";
type Company = { name: string; domain: string; description?: string; industry?: string; size?: string; founded?: number; linkedinUrl?: string; logo?: string };

const C = {
  en: {
    loading: "Reading the company and who works there…", loadingSub: "Free. Previews don't use credits.",
    error: "We couldn't load this company right now.", retry: "Try again", none: "We couldn't find this company.", noneSub: "Check the website (for example qimma.sa), or search by name.",
    cap: "You've used today's free previews. They reset tomorrow, and unlocking still works.",
    people: (n: number, total: number) => (total > n ? `Who works there · ${n} of ${total}` : `Who works there · ${n}`),
    all: "All", leaders: "Decision makers", others: "Others", level: "Level",
    why: "Why now?", whyBtn: "Show news and open jobs", oneCredit: "1 credit", whyBusy: "Looking…", noSignals: "Nothing dated in the last months.", allSignals: (n: number) => `Show all ${n}`, less: "Show less",
    hiringN: (n: number) => `${n} open roles`, source: "Licensed business data · news and job boards", outOfCredits: "You're out of credits. Top up to see the news.",
    employees: (n: string) => `${n} employees`, founded: (y: number) => `Founded ${y}`, fullList: "Full list", listQ: (c: string) => `Decision makers at ${c} and companies like it`,
    free: "Free preview", noPeople: "No one listed here yet.",
    peopleRole: (r: string, c: string, n: number) => `${r.replace(/^\w/, (x) => x.toUpperCase())} at ${c} · ${n}`, everyone: "See everyone at this company",
    jobTip: "Write to the leaders of the team you want to join, not the recruiters. Check “Why now?” for open roles first.",
    similar: (n: number) => `Similar companies in Saudi Arabia · ${n.toLocaleString("en")}`,
  },
  ar: {
    loading: "نقرأ الشركة ومين يشتغل فيها…", loadingSub: "مجانًا، المعاينة ما تستهلك رصيد.",
    error: "ما قدرنا نفتح الشركة الحين.", retry: "جرّب مرة ثانية", none: "ما لقينا هذي الشركة.", noneSub: "تأكد من الموقع، مثل qimma.sa، أو ابحث بالاسم.",
    cap: "استخدمت المعاينات المجانية لليوم، وترجع بكرة. والكشف يشتغل عادي.",
    people: (n: number, total: number) => (total > n ? `مين يشتغل هناك · ${n} من ${total}` : `مين يشتغل هناك · ${n}`),
    all: "الكل", leaders: "أصحاب القرار", others: "غيرهم", level: "المستوى",
    why: "ليش الحين؟", whyBtn: "اعرض الأخبار والوظائف المفتوحة", oneCredit: "رصيد واحد", whyBusy: "نبحث…", noSignals: "ما فيه شيء بتاريخ حديث.", allSignals: (n: number) => `عرض الكل (${n})`, less: "أقل",
    hiringN: (n: number) => `${n} وظيفة مفتوحة`, source: "بيانات أعمال مرخّصة · أخبار ولوحات وظائف", outOfCredits: "رصيدك خلص. اشحن عشان تشوف الأخبار.",
    employees: (n: string) => `${n} موظف`, founded: (y: number) => `تأسست ${y}`, fullList: "قائمة كاملة", listQ: (c: string) => `أصحاب القرار في ${c} والشركات المشابهة لها`,
    free: "معاينة مجانية", noPeople: "ما فيه أحد مسجّل هنا للحين.",
    peopleRole: (r: string, c: string, n: number) => `فريق ${r} في ${c} · ${n}`, everyone: "شوف كل اللي في الشركة",
    jobTip: "اكتب لقادة الفريق اللي تبي تنضم له، مو لفريق التوظيف. وشوف «ليش الحين؟» للوظائف المفتوحة أول.",
    similar: (n: number) => `شركات مشابهة في السعودية · ${n.toLocaleString("en")}`,
  },
};

async function post<T>(path: string, body?: unknown): Promise<T> {
  const r = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body ?? {}) });
  const json = (await r.json().catch(() => ({}))) as T & { error?: string; balance?: number };
  if (!r.ok) throw new Error(json.error ?? "upstream");
  if (typeof json.balance === "number") document.querySelectorAll("[data-credits]").forEach((el) => { el.textContent = String(json.balance); });
  return json;
}

/** A company page from its website: who they are and who works there (free), why now (1 credit), unlock per person. */
export function CompanyView({ lang, domain, market = "SA", credits, role, goal }: { lang: Lang; domain: string; market?: string; credits?: number; role?: string; goal?: string }) {
  const t = C[lang];
  const [state, setState] = useState<"loading" | "ready" | "error" | "cap">("loading");
  const [company, setCompany] = useState<Company | null>(null);
  const [people, setPeople] = useState<PreviewRow[]>([]);
  const [total, setTotal] = useState(0);
  const [filter, setFilter] = useState<"all" | "leaders" | "others">("all");
  const [signals, setSignals] = useState<{ busy?: boolean; items?: SignalItem[]; error?: string }>({});
  const [allSignals, setAllSignals] = useState(false);
  const [similar, setSimilar] = useState<{ items?: { name: string; domain: string; keywords: string[] }[]; total?: number; error?: boolean }>({});

  async function load() {
    setState("loading");
    try {
      const r = await post<{ people: PreviewRow[]; total: number; company: Company | null }>("/api/preview", { kind: "company", domain, market, ...(role ? { role } : {}) });
      setCompany(r.company); setPeople(r.people); setTotal(r.total); setState("ready");
      // Companies like this one in the market: free, after the page is up.
      post<{ companies: { name: string; domain: string; keywords: string[] }[]; total: number }>("/api/similar", { domain, market })
        .then((s) => setSimilar({ items: s.companies, total: s.total })).catch(() => setSimilar({ error: true }));
    } catch (e) { setState((e as Error).message === "preview_cap" ? "cap" : "error"); }
  }
  useEffect(() => { void load(); }, [domain]); // eslint-disable-line react-hooks/exhaustive-deps

  async function whyNow() {
    setSignals({ busy: true });
    try {
      const r = await post<{ results: SignalItem[] }>("/api/search", { kind: "news", market, company: company?.name ?? domain, domain });
      setSignals({ items: r.results });
    } catch (e) { setSignals({ error: (e as Error).message }); }
  }

  if (state === "loading") return (
    <div className="flex flex-col items-center gap-3 rounded-[20px] bg-white p-7 text-center outline outline-1 -outline-offset-1 outline-line" data-testid="company-loading">
      <Illustration kind="signals" width={260} className="-my-2" />
      <strong className="text-[17px] font-semibold text-ink">{t.loading}</strong>
      <span className="text-[14px] text-muted">{t.loadingSub}</span>
    </div>
  );
  if (state !== "ready" || (!company && !people.length)) return (
    <div className="flex flex-col items-start gap-4 rounded-[20px] bg-white p-7 outline outline-1 -outline-offset-1 outline-line">
      <Spot kind="search" />
      <strong className="text-[17px] font-semibold text-ink">{state === "cap" ? t.cap : state === "error" ? t.error : t.none}</strong>
      {state !== "cap" && <span className="text-[14px] text-muted">{t.noneSub}</span>}
      {state === "error" && <button type="button" onClick={() => void load()} className="h-10 cursor-pointer rounded-full bg-brand px-4 text-[14px] font-medium text-white">{t.retry}</button>}
    </div>
  );

  const c = company;
  const facts = [c?.industry, c?.size ? t.employees(c.size) : undefined, c?.founded ? t.founded(c.founded) : undefined].filter(Boolean) as string[];
  const shown = people.filter((p) => filter === "all" || (filter === "leaders" ? p.leader : !p.leader));
  const chip = (on: boolean) => cx("cursor-pointer rounded-full px-3 py-1.5 text-[13px] font-medium", on ? "bg-brand text-white" : "bg-white text-ink-2 outline outline-1 -outline-offset-1 outline-line hover:bg-surface");
  const sigs = signals.items ?? [];
  const hiring = sigs.filter((x) => x.kind === "hiring").length;

  return (
    <div className="flex flex-col gap-5" data-testid="company-view">
      <section className="flex flex-col gap-4 rounded-[20px] bg-white p-5 outline outline-1 -outline-offset-1 outline-line sm:p-6">
        <div className="flex flex-wrap items-center gap-4">
          {c?.logo
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={c.logo} alt="" width={56} height={56} className="size-14 shrink-0 rounded-[16px] bg-mint object-contain" />
            : <span className="flex size-14 shrink-0 items-center justify-center rounded-[16px] bg-mint font-latin text-[22px] font-semibold text-brand">{(c?.name ?? domain)[0]?.toUpperCase()}</span>}
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h1 className="display font-display text-[28px] leading-[1.15] font-medium tracking-[-0.8px] text-ink" dir="auto">{c?.name ?? domain}</h1>
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13.5px] text-muted">
              {facts.map((f) => <span key={f} dir="auto" className="after:ms-2 after:text-faint after:content-['·']">{f}</span>)}
              <a href={`https://${domain}`} target="_blank" rel="noreferrer" className="flex items-center gap-1 font-latin text-brand" dir="ltr"><Icon name="globe" size={12} />{domain}</a>
              {c?.linkedinUrl && <a href={c.linkedinUrl} target="_blank" rel="noreferrer" className="text-brand">· LinkedIn ↗</a>}
            </p>
          </div>
          <a href={`/search?mode=list&lang=${lang}&q=${encodeURIComponent(t.listQ(c?.name ?? domain))}`} className="flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-white px-4 text-[13.5px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface"><Icon name="file-text" size={14} />{t.fullList}</a>
        </div>
        {c?.description && <p className="line-clamp-2 max-w-[860px] text-[14px] leading-[22px] text-ink-2 rtl:leading-[25px]" dir="auto">{c.description}</p>}
      </section>

      <section aria-label={t.why} className="flex flex-col gap-2.5" data-testid="signal-strip">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-[15px] font-semibold text-ink"><Icon name="pulse" size={14} className="text-accent" />{t.why}{hiring > 0 && <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11.5px] font-medium text-accent-ink">{t.hiringN(hiring)}</span>}</h2>
          {sigs.length > 3 && <button type="button" onClick={() => setAllSignals((v) => !v)} className="cursor-pointer text-[13px] font-medium text-brand">{allSignals ? t.less : t.allSignals(sigs.length)}</button>}
        </div>
        {!signals.items ? (
          <button type="button" disabled={signals.busy} onClick={() => void whyNow()} data-testid="why-now"
            className="flex h-11 w-fit cursor-pointer items-center gap-2 rounded-full bg-white px-4 text-[14px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface disabled:opacity-60">
            <Icon name="newspaper" size={15} className="text-brand" />{signals.busy ? t.whyBusy : t.whyBtn}{!signals.busy && <span className="rounded-full bg-surface px-1.5 text-[11px] text-subtle">{t.oneCredit}</span>}
          </button>
        ) : sigs.length === 0 ? <p className="rounded-[14px] bg-white px-4 py-3 text-[13.5px] text-muted outline outline-1 -outline-offset-1 outline-line">{t.noSignals}</p>
          : allSignals ? <div className="rounded-[18px] bg-white p-4 outline outline-1 -outline-offset-1 outline-line"><SignalList items={sigs} lang={lang} /></div>
          : <div className="grid gap-2.5 md:grid-cols-3">{sigs.slice(0, 3).map((x, i) => <div key={i} className="min-w-0 rounded-[16px] bg-white p-1 outline outline-1 -outline-offset-1 outline-line"><SignalList items={[x]} lang={lang} compact /></div>)}</div>}
        {signals.error && <p className="text-[13px] text-accent-ink">{signals.error === "insufficient_credits" ? t.outOfCredits : t.noSignals}</p>}
        {signals.items && <p className="text-[11.5px] text-subtle">{t.source}</p>}
      </section>

      <section className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-[17px] font-semibold text-ink">{role ? t.peopleRole(role, c?.name ?? domain, total) : t.people(people.length, total)}</h2>
          <span className="rounded-full bg-mint px-2 py-0.5 text-[11.5px] font-medium text-brand">{t.free}</span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5" data-testid="people-filters">
          <span className="w-14 shrink-0 text-[12px] text-subtle">{t.level}</span>
          {(["all", "leaders", "others"] as const).map((f) => <button key={f} type="button" onClick={() => setFilter(f)} className={chip(filter === f)}>{t[f]} <span className="opacity-60">{f === "all" ? people.length : people.filter((p) => (f === "leaders" ? p.leader : !p.leader)).length}</span></button>)}
        </div>
        {goal === "job" && <p className="rounded-[14px] bg-mint/60 px-4 py-3 text-[13.5px] text-ink-2" data-testid="job-tip">{t.jobTip}</p>}
        {shown.length ? <PreviewList lang={lang} rows={shown} market={market} credits={credits} /> : <p className="text-[14px] text-muted">{t.noPeople}</p>}
        {role && <a href={`/company/${domain}?lang=${lang}`} className="w-fit text-[13px] font-medium text-brand">{t.everyone}</a>}
      </section>

      {similar.items && similar.items.length > 0 && (
        <section className="flex flex-col gap-3" data-testid="similar">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[17px] font-semibold text-ink">{t.similar(similar.total ?? similar.items.length)}</h2>
            <span className="rounded-full bg-mint px-2 py-0.5 text-[11.5px] font-medium text-brand">{t.free}</span>
          </div>
          <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {similar.items.map((x) => (
              <li key={x.domain} className="min-w-0">
                <a href={`/company/${x.domain}?lang=${lang}`} className="flex h-full flex-col gap-1 rounded-[16px] bg-white px-4 py-3 outline outline-1 -outline-offset-1 outline-line hover:bg-surface-3">
                  <span className="truncate text-[14.5px] font-semibold text-ink" dir="auto">{x.name}</span>
                  <span className="truncate font-latin text-[12.5px] text-brand" dir="ltr">{x.domain}</span>
                  {x.keywords.length > 0 && <span className="line-clamp-2 text-[12.5px] text-muted">{x.keywords.join(" · ")}</span>}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
