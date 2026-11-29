"use client";

import { useEffect, useState } from "react";
import type { GtmPlan } from "@/lib/gtm";
import { Icon, cx } from "./ui";

type Lang = "ar" | "en";

const C = {
  en: {
    steps: ["Read the website", "Who buys from you", "Competitors in Saudi Arabia", "Target companies", "Who decides", "First email"],
    working: ["Reading", "Naming who buys from", "Finding companies like", "Finding target companies for", "Ranking who decides for"],
    founded: (y: number) => `Founded ${y}`, people: (s: string) => `${s} people`,
    statSeg: "segments", statTargets: "target companies", statComp: "competitors in Saudi Arabia",
    whoBuys: (c: string) => `Who buys from ${c}`, pick: "Pick a segment to see its companies",
    companies: (n: string) => `${n} companies`, decides: "Who decides",
    targets: (s: string) => `Target companies: ${s}`, colCompany: "Company", colDoes: "What they do", colWho: "Who decides", colEmail: "Work email",
    locked: "After sign-up", competitors: (n: string) => `Competitors in Saudi Arabia · ${n}`,
    gate: (n: string) => `See ${n} target companies, full names and work emails, and this month's news and hiring. Free account, 20 credits included.`,
    gateCta: "Open the full plan", email: "First email, written for this plan", emailLocked: "Sign up to read the full draft and send it from your own email.",
    emailDraft: (who: string, co: string, why: string) => `Hi ${who}, ${why.charAt(0).toLowerCase() + why.slice(1)} We work with teams like ${co} on exactly that…`,
    noSegments: (c: string) => `We couldn't name who buys from ${c} yet. Meanwhile, here's who decides at ${c} and at companies like it.`,
    teamAt: (c: string) => `Who decides at ${c}`, teamAll: (n: string) => `See all ${n} people`, openCo: (c: string) => `Open ${c} in Intro`, like: (c: string) => `Companies like ${c}`, skipped: "Not available yet",
    notFound: "We couldn't read this website. Check the address, or try your company's main domain.",
    cap: "You've built today's free plans. Sign up free to build more, or come back tomorrow.", capCta: "Sign up free",
    error: "This plan didn't load. Try again.", retry: "Try again", another: "Build a plan for another website",
  },
  ar: {
    steps: ["قراءة الموقع", "مين يشتري منك", "المنافسون في السعودية", "الشركات المستهدفة", "صاحب القرار", "أول رسالة"],
    working: ["نقرأ", "نحدد مين يشتري من", "نلقى شركات تشبه", "نلقى الشركات المستهدفة لـ", "نرتّب أصحاب القرار لـ"],
    founded: (y: number) => `تأسست ${y}`, people: (s: string) => `${s} موظف`,
    statSeg: "شرائح", statTargets: "شركة مستهدفة", statComp: "منافس في السعودية",
    whoBuys: (c: string) => `مين يشتري من ${c}`, pick: "اختر شريحة عشان تشوف شركاتها",
    companies: (n: string) => `${n} شركة`, decides: "صاحب القرار",
    targets: (s: string) => `الشركات المستهدفة: ${s}`, colCompany: "الشركة", colDoes: "وش تسوي", colWho: "صاحب القرار", colEmail: "بريد العمل",
    locked: "بعد التسجيل", competitors: (n: string) => `المنافسون في السعودية · ${n}`,
    gate: (n: string) => `شوف ${n} شركة مستهدفة، والأسماء الكاملة وبريد العمل، وأخبار ووظائف هالشهر. حساب مجاني ومعه 20 رصيد.`,
    gateCta: "افتح الخطة كاملة", email: "أول رسالة، مكتوبة لهذي الخطة", emailLocked: "سجّل عشان تقرأ المسودة كاملة وترسلها من بريدك.",
    emailDraft: (who: string, co: string, why: string) => `هلا ${who}، ${why}. نشتغل مع فرق مثل ${co} على هذا بالضبط…`,
    noSegments: (c: string) => `ما قدرنا نحدد مين يشتري من ${c} للحين. بالمقابل، هذا صاحب القرار في ${c} وفي الشركات اللي تشبهها.`,
    teamAt: (c: string) => `صاحب القرار في ${c}`, teamAll: (n: string) => `شوف الـ ${n} شخص كلهم`, openCo: (c: string) => `افتح ${c} في انترو`, like: (c: string) => `شركات تشبه ${c}`, skipped: "غير متاح للحين",
    notFound: "ما قدرنا نقرأ هذا الموقع. تأكد من العنوان، أو جرّب الموقع الرئيسي لشركتك.",
    cap: "استخدمت الخطط المجانية لليوم. سجّل مجانًا عشان تبني أكثر، أو ارجع بكرة.", capCta: "سجّل مجانًا",
    error: "ما انفتحت الخطة. جرّب مرة ثانية.", retry: "جرّب مرة ثانية", another: "ابنِ خطة لموقع ثاني",
  },
};

const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "")}K` : String(n));

/** The GTM plan for a website, revealed step by step while it builds. */
export function GtmExplorer({ lang, domain, signupHref }: { lang: Lang; domain: string; signupHref: string }) {
  const t = C[lang];
  const [state, setState] = useState<"loading" | "ready" | "cap" | "error">("loading");
  const [plan, setPlan] = useState<GtmPlan | null>(null);
  const [tick, setTick] = useState(0);
  const [seg, setSeg] = useState(0);

  async function load() {
    setState("loading"); setTick(0);
    try {
      const r = await fetch("/api/gtm", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ domain, market: "SA" }) });
      const j = (await r.json().catch(() => ({}))) as { plan?: GtmPlan; error?: string };
      if (r.status === 429) { setState("cap"); return; }
      if (!r.ok || !j.plan) { setState("error"); return; }
      setPlan(j.plan); setState("ready");
    } catch { setState("error"); }
  }
  useEffect(() => { void load(); }, [domain]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (state !== "loading") return;
    const id = setInterval(() => setTick((x) => Math.min(x + 1, t.working.length - 1)), 2200);
    return () => clearInterval(id);
  }, [state, t.working.length]);

  const name = plan?.company?.name ?? domain;
  const segments = plan?.segments ?? [];
  const current = segments[seg];
  const totalTargets = segments.reduce((n, s) => n + s.total, 0);
  const fallback = state === "ready" && Boolean(plan?.company) && segments.length === 0;
  // Per step: done, skipped (no data), or pending. Step 6 (first email) stays locked.
  const stepState = (i: number): "done" | "skipped" | "todo" => {
    if (state !== "ready" || !plan?.company) return state === "loading" && i < tick ? "done" : "todo";
    const has = [true, segments.length > 0, plan.competitors.length > 0, segments.length > 0 || plan.competitors.length > 0, plan.people.length > 0 || plan.teamAt?.length > 0, false][i];
    return has ? "done" : i === 5 ? "todo" : "skipped";
  };
  const segName = (x: { name: string; nameAr?: string }) => (lang === "ar" && x.nameAr) || x.name;
  const segWhy = (x: { why: string; whyAr?: string }) => (lang === "ar" && x.whyAr) || x.why;
  const whoAt = (d: string) => plan?.people.find((p) => p.companyDomain === d);

  const targetTable = (title: string, rows: GtmPlan["competitors"], total: number) => (
    <section className="overflow-hidden rounded-[18px] bg-white outline outline-1 -outline-offset-1 outline-line" data-testid="gtm-targets">
      <div className="border-b border-line px-4 py-3 text-[14px] font-semibold text-ink" dir="auto">{title}</div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-[13.5px]">
          <thead className="bg-surface-3 text-start text-[12px] text-muted">
            <tr>{[t.colCompany, t.colDoes, t.colWho, t.colEmail].map((h) => <th key={h} scope="col" className="px-4 py-2.5 text-start font-semibold">{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((c) => {
              const p = whoAt(c.domain);
              return (
                <tr key={c.domain} className="border-t border-line">
                  <td className="px-4 py-3"><a href={`/login?lang=${lang}&next=${encodeURIComponent(`/company/${c.domain}?lang=${lang}`)}`} className="flex flex-col"><span className="font-semibold text-ink" dir="auto">{c.name}</span><span className="font-latin text-[12px] text-subtle" dir="ltr">{c.domain}</span></a></td>
                  <td className="px-4 py-3 text-ink-2" dir="auto">{c.keywords.slice(0, 2).join(lang === "ar" ? "، " : ", ") || "—"}</td>
                  <td className="px-4 py-3">{p ? <span className="flex flex-col"><span className="font-semibold text-ink" dir="auto">{p.firstName} {p.lastMasked}</span><span className="text-[12px] text-muted" dir="auto">{p.title}</span></span> : <span className="text-subtle">{t.locked}</span>}</td>
                  <td className="px-4 py-3"><span className="inline-flex items-center gap-1.5 rounded-[6px] bg-surface px-2 py-1 text-[12px] text-muted"><Icon name="lock" size={11} />{t.locked}</span></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-3 bg-mint px-4 py-3.5">
        <span className="min-w-0 flex-1 text-[13.5px] font-medium text-brand">{t.gate(fmt(total))}</span>
        <a href={signupHref} className="flex h-10 items-center rounded-full bg-brand px-4 text-[13.5px] font-medium text-white" data-testid="gtm-gate">{t.gateCta}</a>
      </div>
    </section>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)] lg:items-start">
      <ol className={cx("flex-col gap-1 rounded-[18px] bg-white p-3 outline outline-1 -outline-offset-1 outline-line lg:sticky lg:top-24", state === "ready" ? "hidden lg:flex" : "flex")} aria-label={t.steps.join(", ")}>
        {t.steps.map((s, i) => {
          const st = stepState(i); const done = st === "done"; const active = state === "loading" && i === tick;
          return (
            <li key={s} className={cx("flex items-center gap-2.5 rounded-[12px] px-3 py-2.5 text-[14px]", active && "bg-mint")}>
              <span className={cx("flex size-[22px] shrink-0 items-center justify-center rounded-full", done ? "bg-brand text-white" : active ? "bg-white text-brand" : "bg-surface text-subtle")}>
                {done ? <Icon name="check" size={12} /> : st === "skipped" ? <span className="h-0.5 w-2 rounded bg-subtle" /> : active ? <span className="size-3 animate-spin rounded-full border-2 border-line border-t-brand" /> : i === 5 ? <Icon name="lock" size={11} /> : <span className="text-[11px] font-semibold">{i + 1}</span>}
              </span>
              <span className="flex flex-col"><span className={cx(done || active ? "font-medium text-ink" : "text-muted")}>{s}</span>{st === "skipped" && <span className="text-[11.5px] text-subtle">{t.skipped}</span>}</span>
            </li>
          );
        })}
        {state === "loading" && <li className="mt-1 rounded-[12px] bg-surface-3 px-3 py-2.5 text-[12.5px] text-ink-2" aria-live="polite" dir="auto">{t.working[tick]} {domain}…</li>}
      </ol>

      <div className="flex min-w-0 flex-col gap-6">
        {state === "loading" && <div className="flex flex-col gap-3">{[0, 1, 2].map((i) => <div key={i} className="h-28 animate-pulse rounded-[20px] bg-white outline outline-1 -outline-offset-1 outline-line" />)}</div>}
        {(state === "cap" || state === "error") && (
          <div className="flex flex-col items-start gap-3 rounded-[20px] bg-white p-7 outline outline-1 -outline-offset-1 outline-line">
            <strong className="text-[17px] text-ink">{state === "cap" ? t.cap : t.error}</strong>
            {state === "cap" ? <a href={signupHref} className="flex h-11 items-center rounded-full bg-brand px-5 text-[14.5px] font-medium text-white">{t.capCta}</a>
              : <button type="button" onClick={() => void load()} className="h-11 cursor-pointer rounded-full bg-brand px-5 text-[14.5px] font-medium text-white">{t.retry}</button>}
          </div>
        )}
        {state === "ready" && plan && !plan.company && <p className="rounded-[20px] bg-white p-7 text-[16px] text-ink outline outline-1 -outline-offset-1 outline-line">{t.notFound}</p>}

        {state === "ready" && plan?.company && (
          <>
            <section className="flex flex-wrap items-center gap-5 rounded-[20px] bg-white p-6 outline outline-1 -outline-offset-1 outline-line" data-testid="gtm-company">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-[16px] bg-mint font-latin text-[22px] font-semibold text-brand">{name[0]?.toUpperCase()}</span>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <h1 className="display font-display text-[28px] leading-[1.15] font-medium tracking-[-0.8px] text-ink" dir="auto">{name}</h1>
                <p className="flex flex-wrap gap-x-3 gap-y-1 text-[14px] text-muted">{[plan.company.industry, plan.company.size ? t.people(plan.company.size) : undefined, plan.company.founded ? t.founded(plan.company.founded) : undefined].filter(Boolean).map((x) => <span key={x} dir="auto">{x}</span>)}</p>
              </div>
              <dl className="flex gap-7">
                {[[segments.length, t.statSeg], [totalTargets, t.statTargets], [plan.competitorTotal, t.statComp]].filter(([n]) => Number(n) > 0).map(([n, l]) => (
                  <div key={String(l)} className="flex flex-col"><dt className="order-2 text-[12.5px] text-muted">{l}</dt><dd className="font-display text-[24px] font-medium text-ink">{fmt(Number(n))}</dd></div>
                ))}
              </dl>
              {plan.company.description && <p className="w-full max-w-[780px] text-[14.5px] leading-[23px] text-ink-2 rtl:leading-[26px]" dir="auto">{plan.company.description}</p>}
            </section>

            {fallback && (
              <>
                <div className="flex flex-col items-start gap-3 rounded-[16px] bg-mint/60 px-5 py-4" data-testid="gtm-fallback">
                  <p className="text-[14.5px] text-ink-2" dir="auto">{t.noSegments(name)}</p>
                  <a href={signupHref} className="flex h-10 items-center gap-1.5 rounded-full bg-brand px-4 text-[13.5px] font-medium text-white"><Icon name="building" size={14} /><span dir="auto">{t.openCo(name)}</span></a>
                </div>
                {plan.teamAt?.length > 0 && (
                  <section className="flex flex-col gap-3">
                    <h2 className="text-[18px] font-semibold text-ink" dir="auto">{t.teamAt(name)}</h2>
                    <ul className="grid gap-2 sm:grid-cols-2">
                      {plan.teamAt.map((p) => (
                        <li key={`${p.firstName}${p.lastMasked}${p.title}`} className="flex items-center gap-3 rounded-[14px] bg-white px-4 py-3 outline outline-1 -outline-offset-1 outline-line">
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-mint text-[13px] font-semibold text-brand">{p.firstName[0]}</span>
                          <span className="flex min-w-0 flex-col"><span className="text-[14.5px] font-semibold text-ink" dir="auto">{p.firstName} {p.lastMasked}</span><span className="truncate text-[12.5px] text-muted" dir="auto">{p.title}</span></span>
                        </li>
                      ))}
                    </ul>
                    {plan.teamTotal > plan.teamAt.length && <a href={signupHref} className="w-fit text-[14px] font-medium text-brand">{t.teamAll(fmt(plan.teamTotal))}</a>}
                  </section>
                )}
                {plan.competitors.length > 0 && targetTable(t.like(name), plan.competitors, plan.competitorTotal)}
              </>
            )}

            {segments.length > 0 && current && (
              <>
                <section className="flex flex-col gap-3" data-testid="gtm-segments">
                  <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className="text-[18px] font-semibold text-ink">{t.whoBuys(name)}</h2><span className="text-[13px] text-muted">{t.pick}</span></div>
                  <div className="grid gap-3 md:grid-cols-3">
                    {segments.map((s, i) => (
                      <button key={s.name} type="button" onClick={() => setSeg(i)} aria-pressed={seg === i}
                        className={cx("flex cursor-pointer flex-col items-start justify-start gap-2 rounded-[18px] text-start bg-white p-4 text-start outline -outline-offset-1", seg === i ? "outline-2 outline-brand" : "outline-1 outline-line hover:bg-surface-3")}>
                        <span className="text-[15.5px] font-semibold text-ink" dir="auto">{segName(s)}</span>
                        {s.total > 0 && <span className="text-[13px] text-muted">{t.companies(fmt(s.total))}</span>}
                        <span className="text-[13.5px] leading-[20px] text-ink-2" dir="auto">{segWhy(s)}</span>
                        {s.roles.length > 0 && <span className="text-[12.5px] text-subtle" dir="auto">{t.decides}: {s.roles.join(lang === "ar" ? "، " : ", ")}</span>}
                      </button>
                    ))}
                  </div>
                </section>

                {targetTable(t.targets(segName(current)), current.targets, totalTargets)}

                {plan.people[0] && (
                  <section className="flex flex-col gap-2 rounded-[18px] bg-white p-5 outline outline-1 -outline-offset-1 outline-line">
                    <h2 className="flex items-center gap-2 text-[15px] font-semibold text-ink"><Icon name="mail" size={15} className="text-brand" />{t.email}</h2>
                    <p className="line-clamp-2 text-[14.5px] leading-[23px] text-ink-2 rtl:leading-[26px]" dir="auto">{t.emailDraft(plan.people[0].firstName, plan.people[0].company, segWhy(current))}</p>
                    <span className="flex items-center gap-1.5 text-[12.5px] text-muted"><Icon name="lock" size={12} />{t.emailLocked}</span>
                  </section>
                )}
              </>
            )}

            {!fallback && plan.competitors.length > 0 && (
              <section className="flex flex-col gap-3">
                <h2 className="text-[16px] font-semibold text-ink">{t.competitors(fmt(plan.competitorTotal))}</h2>
                <ul className="flex flex-wrap gap-2">
                  {plan.competitors.map((c) => <li key={c.domain}><a href={`/gtm/${c.domain}?lang=${lang}`} className="flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[13px] text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface"><span className="font-medium" dir="auto">{c.name}</span><span className="font-latin text-[12px] text-subtle" dir="ltr">{c.domain}</span></a></li>)}
                </ul>
              </section>
            )}
            <a href={`/gtm?lang=${lang}`} className="w-fit text-[14px] font-medium text-brand">{t.another}</a>
          </>
        )}
      </div>
    </div>
  );
}
