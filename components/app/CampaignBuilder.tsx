"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Icon, cx } from "@/components/site/ui";
import { SECTORS, type DirectoryCompany, type KindKey } from "@/lib/campaigns/directory";
import { CAMPAIGN_GOALS, CITIES, CUSTOM_GOAL, GOAL_GROUPS, goalById, type CampaignGoal } from "@/lib/campaigns/goals";
import { KIND_OPTIONS, SIZE_OPTIONS, describeTargeting, isEmptyTargeting, type Targeting } from "@/lib/campaigns/targeting";
import { PURPOSES, composeCampaignMessage, type Purpose } from "@/lib/campaigns/message";

type Lang = "ar" | "en";
type Step = "goal" | "companies" | "reach";
type Targets = { companies: DirectoryCompany[]; total: number; unknownCity?: number };
/** One of the account's own lists, as the page lists them. */
export type ListSummary = { id: string; name: string; goal: string | null; targeting: Targeting; companies: number; leads: number; expected: number | null };

/** The review list starts with this many companies ticked. */
const START_PICKED = 25;
const STORE = "intro-campaign-v1";

const KIND: Record<KindKey, { en: string; ar: string }> = {
  listed: { en: "Listed", ar: "مدرجة" },
  nomu: { en: "Nomu", ar: "نمو" },
  pif: { en: "PIF", ar: "صندوق الاستثمارات" },
  startup: { en: "Startup", ar: "ناشئة" },
  multinational: { en: "Multinational", ar: "عالمية" },
  government: { en: "Government", ar: "حكومية" },
};
const SIZE = { large: { en: "1,000+", ar: "+١٠٠٠" }, mid: { en: "200–1,000", ar: "٢٠٠–١٠٠٠" }, small: { en: "Small", ar: "صغيرة" }, unknown: null } as const;

async function postJsonMethod<T>(method: string, path: string, body: unknown): Promise<{ ok: boolean; status: number; data: T }> {
  const r = await fetch(path, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  return { ok: r.ok, status: r.status, data: (await r.json().catch(() => ({}))) as T };
}
const postJson = <T,>(path: string, body: unknown) => postJsonMethod<T>("POST", path, body);

/**
 * The campaign builder: a ready list for a goal, the companies to keep, then
 * who to reach at each and one message for all of them. The same three steps
 * as careers.sa's campaign page, for every kind of outreach Intro serves.
 * Nothing here sends: people are found on each company's page (or sourced as
 * a full list), and messages go out through Outreach and its send gate.
 */
export function CampaignBuilder({
  lang, suggested, goalId, cityId, initial, counts, lists, openList, initialFilter, purpose: startPurpose, sender,
}: {
  lang: Lang;
  suggested: string[];
  goalId: string | null;
  cityId: string;
  initial: Targets | null;
  /** How many companies each ready-made list holds right now. */
  counts: Record<string, number>;
  lists: ListSummary[];
  /** The list opened with ?list=, if any. */
  openList: { id: string; name: string; companies: string[]; expected: number | null } | null;
  initialFilter: Targeting;
  purpose: Purpose;
  sender: { name: string; company: string };
}) {
  const L = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const pick = (v: { en: string; ar: string }) => (lang === "ar" ? v.ar : v.en);
  const goal = goalById(goalId);
  const [step, setStep] = useState<Step>(goal ? "companies" : "goal");
  const [city, setCity] = useState(cityId);
  const [targets, setTargets] = useState<Targets | null>(initial);
  const [picked, setPicked] = useState<Set<string>>(() => new Set(openList ? openList.companies : (initial?.companies ?? []).slice(0, START_PICKED).map((c) => c.domain)));
  const [filter, setFilter] = useState<Targeting>(initialFilter);
  const [listId, setListId] = useState<string | null>(openList?.id ?? null);
  const [listName, setListName] = useState(openList?.name ?? "");
  /** How many companies fit on treg, from the last "find more" (the list's expected size). */
  const [expected, setExpected] = useState<number | null>(openList?.expected ?? null);
  const [saveNote, setSaveNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [purpose, setPurpose] = useState<Purpose>(startPurpose);
  const [offer, setOffer] = useState("");
  const [edited, setEdited] = useState<{ subject: string; body: string } | null>(null);
  const [copied, setCopied] = useState(false);

  // The message and its inputs survive a reload, per goal.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) ?? "{}") as Record<string, { purpose?: Purpose; offer?: string; edited?: { subject: string; body: string } | null }>;
      const s = goal ? saved[goal.id] : undefined;
      if (s?.purpose) setPurpose(s.purpose);
      if (s?.offer) setOffer(s.offer);
      if (s?.edited) setEdited(s.edited);
    } catch { /* private mode */ }
  }, [goal]);
  useEffect(() => {
    if (!goal) return;
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) ?? "{}") as Record<string, unknown>;
      saved[goal.id] = { purpose, offer, edited };
      localStorage.setItem(STORE, JSON.stringify(saved));
    } catch { /* private mode */ }
  }, [goal, purpose, offer, edited]);

  const composed = useMemo(
    () => composeCampaignMessage({ purpose, lang, senderName: sender.name, senderCompany: sender.company, offer }),
    [purpose, lang, sender.name, sender.company, offer],
  );
  const message = edited ?? composed;
  const chosen = (targets?.companies ?? []).filter((c) => picked.has(c.domain));
  const cityRow = CITIES.find((c) => c.id === city) ?? CITIES[0];

  const href = (id: string, extra: Record<string, string> = {}) =>
    `/campaigns?${new URLSearchParams({ t: id, lang, ...extra }).toString()}`;

  async function reload(nextCity = city, nextFilter = filter) {
    if (!goal) return;
    const r = await postJson<Targets & { error?: string }>("/api/campaigns/targets", { goal: goal.id, filter: nextFilter, city: goal.query.places ? (CITIES.find((c) => c.id === nextCity) ?? CITIES[0]).en : undefined });
    if (r.ok) {
      const before = new Set((targets?.companies ?? []).map((c) => c.domain));
      setTargets(r.data);
      setPicked((prev) => {
        const next = new Set([...prev].filter((d) => r.data.companies.some((c) => c.domain === d)));
        // Newly found companies come in ticked, up to the starting size.
        for (const c of r.data.companies) if (!before.has(c.domain) && next.size < START_PICKED) next.add(c.domain);
        return next;
      });
      return r.data.total - before.size;
    }
    return 0;
  }

  /**
   * More companies for this goal: a company search by the goal's sector
   * (one search credit, refunded when nothing comes back), or Find places in
   * the chosen city. Either way the results join the shared directory, and
   * the list is read again.
   */
  async function findMore() {
    if (!goal) return;
    setBusy(true);
    setNote(null);
    let error: string | undefined;
    if (goal.query.places) {
      const q = `${pick(goal.query.places)} ${L("in", "في")} ${pick(cityRow)}`;
      const r = await postJson<{ error?: string }>("/api/places", { q, market: "SA", lang });
      error = r.ok ? undefined : r.data.error ?? "upstream";
    } else {
      // By city, size and sector through treg; the goal's own sectors and sizes when none are picked.
      const r = await postJson<{ error?: string; total?: number }>("/api/campaigns/more", { goal: goal.id, filter });
      error = r.ok ? undefined : r.data.error ?? "upstream";
      if (r.ok && typeof r.data.total === "number") setExpected(r.data.total);
    }
    const added = error ? 0 : await reload();
    setBusy(false);
    setNote(error
      ? error === "insufficient_credits" ? L("You need a credit to search for more companies.", "تحتاج رصيدًا للبحث عن شركات أكثر.")
        : error === "preview_cap" || error === "signup_for_more" || error === "budget" ? L("You've reached today's search limit. Try again tomorrow.", "وصلت حد البحث اليوم. جرّب بكرة.")
          : error === "bad_query" ? L("Pick a city, sector or size first, so we know what to look for.", "اختر مدينة أو قطاعًا أو حجمًا أولًا، عشان نعرف وش ندور.")
            : L("The search didn't answer. Try again in a minute.", "البحث ما رد. جرّب بعد دقيقة.")
      : added && added > 0 ? L(`${added} more companies added to this list.`, `أضفنا ${added} شركة إلى القائمة.`)
        : L("No new companies this time. The list already has what we found.", "ما فيه شركات جديدة هالمرة. القائمة فيها كل اللي لقيناه."));
  }

  const canWiden = Boolean(goal && (goal.query.places || goal.query.sectors?.length || goal.query.sizes?.length || !isEmptyTargeting(filter)));

  /** City lookups already run by the page itself, so each runs once. */
  const looked = useRef(new Set<string>());

  async function changeFilter(next: Targeting) {
    setFilter(next);
    await reload(city, next);
    // A newly picked city with few companies yet: ask treg for that city's
    // companies straight away (free for the person), then read the list again.
    const added = (next.cities ?? []).filter((c) => !(filter.cities ?? []).includes(c) && !looked.current.has(c));
    if (!goal || goal.query.places || !added.length) return;
    const fresh = await postJson<Targets>("/api/campaigns/targets", { goal: goal.id, filter: next });
    if (!fresh.ok || fresh.data.total >= 25) return;
    for (const c of added) looked.current.add(c);
    setBusy(true);
    setNote(L("Looking up companies in this city…", "نجيب شركات هذه المدينة…"));
    const r = await postJson<{ error?: string; total?: number }>("/api/campaigns/more", { goal: goal.id, filter: { ...next, cities: added }, auto: true });
    if (r.ok && typeof r.data.total === "number") setExpected(r.data.total);
    await reload(city, next);
    setBusy(false);
    setNote(r.ok ? null : r.data.error === "budget"
      ? L("You've reached today's search limit. Try again tomorrow.", "وصلت حد البحث اليوم. جرّب بكرة.")
      : L("The city lookup didn't answer. Use Find more below to try again.", "البحث عن المدينة ما رد. جرّب «ابحث عن المزيد» تحت."));
  }

  /** Keep this targeting and the ticked companies as one of the account's lists (or update the open one). */
  async function saveList() {
    if (!goal) return;
    setSaveNote(null);
    const body = { goal: goal.id === CUSTOM_GOAL.id ? null : goal.id, targeting: filter, companies: [...picked], expected: expected ?? targets?.total ?? null };
    if (listId) {
      const r = await postJsonMethod("PATCH", `/api/lists/${listId}`, { ...body, name: listName || pick(goal) });
      setSaveNote(r.ok ? L("List saved.", "حفظنا القائمة.") : L("Couldn't save the list. Try again.", "ما قدرنا نحفظ القائمة. جرّب مرة ثانية."));
      return;
    }
    const name = (listName || [pick(goal), describeTargeting(filter, lang)].filter(Boolean).join(" · ")).slice(0, 80);
    const r = await postJson<{ id?: string; error?: string }>("/api/lists", { ...body, name });
    if (r.ok && r.data.id) {
      setListId(r.data.id);
      setListName(name);
      history.replaceState(null, "", `/campaigns?${new URLSearchParams({ list: r.data.id, lang })}`);
      setSaveNote(L("Saved to your lists. Leads you add to it get their own board.", "حفظناها في قوائمك. العملاء اللي تضيفهم لها لهم لوحة خاصة."));
    } else {
      setSaveNote(r.data.error === "limit" ? L("You can keep up to 50 lists. Delete one first.", "تقدر تحتفظ بـ٥٠ قائمة. احذف وحدة أولًا.") : L("Couldn't save the list. Try again.", "ما قدرنا نحفظ القائمة. جرّب مرة ثانية."));
    }
  }
  const seed = goal
    ? L(
      `${PURPOSES.find((x) => x.id === purpose)!.en}: ${goal.en}. Reach the ${goal.role.toLowerCase()} level at: ${chosen.slice(0, 20).map((c) => c.name).join(", ")}${offer ? `. About: ${offer}` : ""}`,
      `${PURPOSES.find((x) => x.id === purpose)!.ar}: ${goal.ar}. أبي أوصل لأصحاب القرار في: ${chosen.slice(0, 20).map((c) => c.nameAr ?? c.name).join("، ")}${offer ? `. الموضوع: ${offer}` : ""}`,
    )
    : "";

  return (
    <div className="flex flex-col gap-6">
      {/* The account's own lists: one targeting and one board of leads each */}
      {lists.length > 0 && (
        <section className="flex flex-col gap-3" data-testid="my-lists">
          <h2 className="text-[17px] font-medium text-ink">{L("Your lists", "قوائمك")}</h2>
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {lists.map((l) => {
              const g = goalById(l.goal);
              const what = [g ? pick(g) : null, describeTargeting(l.targeting, lang)].filter(Boolean).join(" · ");
              return (
                <li key={l.id} className={cx("flex flex-col gap-1 rounded-[16px] p-4 outline outline-1 -outline-offset-1", l.id === listId ? "bg-mint outline-brand" : "bg-white outline-line")}>
                  <a href={`/campaigns?${new URLSearchParams({ list: l.id, lang })}`} className="text-[15px] font-medium text-ink hover:text-brand">{l.name}</a>
                  {what && <span className="text-[12.5px] text-muted">{what}</span>}
                  <span className="text-[12.5px] text-subtle">
                    {L(`${l.companies} companies kept`, `${l.companies} شركة محفوظة`)}
                    {l.expected ? L(` · about ${l.expected.toLocaleString("en")} fit`, ` · تقريبًا ${l.expected.toLocaleString("en")} تناسب`) : ""}
                  </span>
                  <span className="mt-2 flex gap-2">
                    <a href={`/campaigns?${new URLSearchParams({ list: l.id, lang })}`} className="h-8 rounded-full bg-surface px-3 text-[13px] leading-8 font-medium text-brand hover:bg-mint">{L("Open", "افتح")}</a>
                    <a href={`/leads?${new URLSearchParams({ list: l.id, lang })}`} className="h-8 rounded-full bg-surface px-3 text-[13px] leading-8 font-medium text-ink hover:bg-mint">{L(`Leads · ${l.leads}`, `العملاء · ${l.leads}`)}</a>
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Ready bundles */}
      <section className="flex flex-col gap-3" data-testid="campaign-bundles">
        <h2 className="text-[17px] font-medium text-ink">{L("Ready lists: pick one and start", "قوائم جاهزة: اختر واحدة وابدأ")}</h2>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {suggested.map((id, i) => {
            const g = goalById(id)!;
            const on = goal?.id === id;
            return (
              <li key={id}>
                <a href={href(id)} data-goal={id}
                  className={cx("flex h-full flex-col rounded-[18px] p-4 outline outline-1 -outline-offset-1 transition-colors", on ? "bg-mint outline-brand" : "bg-white outline-line hover:outline-brand")}>
                  <span className="flex items-center justify-between">
                    <span className="flex size-9 items-center justify-center rounded-full bg-surface text-brand"><Icon name={g.icon} size={16} /></span>
                    {i === 0 && <span className="rounded-full bg-brand px-2.5 py-0.5 text-[11.5px] font-medium text-white">{L("Best for you", "الأنسب لك")}</span>}
                  </span>
                  <span className="mt-3 text-[15px] font-medium text-ink">{pick(g)}</span>
                  <span className="mt-1 flex-1 text-[13px] leading-6 text-muted">{L(g.hintEn, g.hintAr)}</span>
                  <CountLine lang={lang} goal={g} n={counts[g.id]} />
                  <span className="mt-3 text-[13px] font-medium text-brand">{on ? L("Picked ✓ review it below", "مختارة ✓ راجعها تحت") : L("Start this list →", "ابدأ هذه القائمة ←")}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Steps */}
      <nav className="flex flex-wrap gap-2" aria-label={L("Steps", "الخطوات")}>
        {([["goal", L("1. Goal", "١. الهدف")], ["companies", L("2. Companies", "٢. الشركات")], ["reach", L("3. People and message", "٣. الأشخاص والرسالة")]] as [Step, string][]).map(([key, label]) => {
          const enabled = key === "goal" || Boolean(goal);
          return (
            <button key={key} type="button" disabled={!enabled} onClick={() => setStep(key)} aria-current={step === key ? "step" : undefined}
              className={cx("h-9 cursor-pointer rounded-full px-4 text-[13.5px] font-medium disabled:cursor-default disabled:opacity-50", step === key ? "bg-brand text-white" : "bg-white text-ink-2 outline outline-1 -outline-offset-1 outline-line hover:bg-surface")}>
              {label}
            </button>
          );
        })}
      </nav>

      <section className="rounded-[18px] bg-white p-5 outline outline-1 -outline-offset-1 outline-line sm:p-6">
        {step === "goal" && (
          <div className="flex flex-col gap-6">
            <div>
              <h2 className="text-[20px] font-medium text-ink">{L("What is this campaign for?", "وش هدف الحملة؟")}</h2>
              <p className="mt-1 text-[14px] text-muted">{L("Each goal is a ready list of companies and one message that fits them all, so you never write one per company.", "كل هدف له قائمة شركات جاهزة ورسالة واحدة تناسبها كلها، فما تكتب رسالة لكل شركة.")}</p>
            </div>
            <a href={href(CUSTOM_GOAL.id)} data-goal="custom" className={cx("flex items-center gap-3 rounded-[14px] p-3.5 outline outline-1 -outline-offset-1", goal?.id === CUSTOM_GOAL.id ? "bg-mint outline-brand" : "outline-line hover:outline-brand")}>
              <Icon name="search" size={15} className="text-brand" />
              <span className="flex flex-col">
                <span className="text-[14px] font-medium text-ink">{L("Build your own list", "ابنِ قائمتك بنفسك")}</span>
                <span className="text-[12.5px] text-muted">{L("Pick the cities, sectors, company sizes and types you want", "اختر المدن والقطاعات وأحجام الشركات وأنواعها")}</span>
              </span>
            </a>
            {GOAL_GROUPS.map((group) => (
              <details key={group.id} open={group.id === "segment" || CAMPAIGN_GOALS.some((g) => g.group === group.id && g.id === goal?.id)} className="group">
                <summary className="cursor-pointer list-none text-[15px] font-medium text-ink"><span className="inline-block transition-transform group-open:rotate-90 rtl:group-open:-rotate-90">▸</span> {pick(group)}</summary>
                <ul className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {CAMPAIGN_GOALS.filter((g) => g.group === group.id).map((g) => (
                    <li key={g.id}>
                      <a href={href(g.id)} className={cx("flex h-full items-start gap-3 rounded-[14px] p-3.5 outline outline-1 -outline-offset-1", goal?.id === g.id ? "bg-mint outline-brand" : "outline-line hover:outline-brand")}>
                        <Icon name={g.icon} size={15} className="mt-0.5 text-brand" />
                        <span className="flex flex-col">
                          <span className="text-[14px] font-medium text-ink">{pick(g)}</span>
                          <span className="text-[12.5px] text-muted">{L(g.hintEn, g.hintAr)}</span>
                          <CountLine lang={lang} goal={g} n={counts[g.id]} />
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        )}

        {step === "companies" && goal && targets && (
          <>
            {!goal.query.places && <FilterBar lang={lang} filter={filter} onChange={(f) => void changeFilter(f)} />}
            <CompanyStep
              lang={lang} goal={goal} targets={targets} picked={picked} setPicked={setPicked}
              city={city} setCity={async (id) => { setCity(id); if (!listId) history.replaceState(null, "", href(goal.id, { city: id })); await reload(id); }}
              canWiden={canWiden} busy={busy} note={note} onMore={findMore} onNext={() => setStep("reach")}
              expected={expected} cityFiltered={Boolean(filter.cities?.length)}
            />
            <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4" data-testid="save-list">
              <input value={listName} onChange={(e) => setListName(e.target.value.slice(0, 80))} placeholder={L("Name this list", "سمّ القائمة")} aria-label={L("List name", "اسم القائمة")}
                className="h-9 min-w-0 flex-1 basis-[200px] rounded-[10px] bg-white px-3 text-[14px] text-ink outline outline-1 -outline-offset-1 outline-line focus:outline-brand sm:max-w-[320px]" />
              <button type="button" onClick={() => void saveList()} disabled={!picked.size}
                className="h-9 cursor-pointer rounded-full bg-white px-4 text-[13.5px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-mint disabled:opacity-50">
                {listId ? L("Save changes to this list", "احفظ تعديلات القائمة") : L(`Save as a list (${picked.size})`, `احفظها كقائمة (${picked.size})`)}
              </button>
              {listId && <a href={`/leads?${new URLSearchParams({ list: listId, lang })}`} className="h-9 rounded-full px-3 text-[13.5px] leading-9 font-medium text-brand hover:bg-mint">{L("Open its leads", "افتح عملاءها")}</a>}
              {saveNote && <span className="w-full text-[13px] text-ink-2" role="status">{saveNote}</span>}
            </div>
          </>
        )}

        {step === "reach" && goal && (
          <div className="flex flex-col gap-6">
            <div>
              <h2 className="text-[20px] font-medium text-ink">{L("One message for the whole list", "رسالة واحدة للقائمة كلها")}</h2>
              <p className="mt-1 text-[14px] text-muted">{L("{name} and {company} are filled in for each person. Make the first line personal before you send: Outreach refuses near-identical messages.", "{name} و{company} تتعبأ لكل شخص. خلّ أول سطر شخصي قبل الإرسال: التواصل يرفض الرسائل المتطابقة تقريبًا.")}</p>
            </div>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={L("Purpose", "الغرض")}>
              {PURPOSES.map((p) => (
                <button key={p.id} type="button" role="radio" aria-checked={purpose === p.id} onClick={() => { setPurpose(p.id); setEdited(null); }}
                  className={cx("h-9 cursor-pointer rounded-full px-3.5 text-[13.5px] font-medium", purpose === p.id ? "bg-brand text-white" : "bg-surface text-ink-2 hover:bg-mint")}>
                  {pick(p)}
                </button>
              ))}
            </div>
            <label className="flex flex-col gap-1.5 text-[13.5px] font-medium text-ink-2">
              {L("What you offer or do, in a few words", "وش تقدم أو تسوي، بكلمات قليلة")}
              <input value={offer} onChange={(e) => { setOffer(e.target.value.slice(0, 120)); setEdited(null); }} placeholder={L("e.g. fleet tracking for delivery teams", "مثال: تتبع أساطيل التوصيل")}
                className="h-11 rounded-[12px] bg-white px-3.5 text-[15px] font-normal text-ink outline outline-1 -outline-offset-1 outline-line focus:outline-brand" />
            </label>
            <div className="flex flex-col gap-2">
              <input value={message.subject} onChange={(e) => setEdited({ ...message, subject: e.target.value })} aria-label={L("Subject", "العنوان")}
                className="h-11 rounded-[12px] bg-white px-3.5 text-[15px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line focus:outline-brand" />
              <textarea value={message.body} onChange={(e) => setEdited({ ...message, body: e.target.value })} rows={9} aria-label={L("Message", "الرسالة")}
                className="rounded-[12px] bg-white p-3.5 text-[15px] leading-7 text-ink outline outline-1 -outline-offset-1 outline-line focus:outline-brand" />
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={async () => { await navigator.clipboard?.writeText(`${message.subject}\n\n${message.body}`).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
                  className="h-9 cursor-pointer rounded-full bg-surface px-3.5 text-[13.5px] font-medium text-ink hover:bg-mint">
                  {copied ? L("Copied ✓", "نسخناها ✓") : L("Copy message", "انسخ الرسالة")}
                </button>
                {edited && <button type="button" onClick={() => setEdited(null)} className="h-9 cursor-pointer rounded-full px-3.5 text-[13.5px] font-medium text-brand hover:bg-mint">{L("Back to the template", "رجّع القالب")}</button>}
              </div>
            </div>

            <div className="flex flex-col gap-3 border-t border-line pt-5">
              <h3 className="text-[16px] font-medium text-ink">{L(`Who to reach at your ${chosen.length} companies`, `من تتواصل معه في ${chosen.length} شركة`)}</h3>
              <div className="grid gap-3 lg:grid-cols-2">
                <div className="rounded-[14px] bg-mint p-4">
                  <p className="text-[14px] font-medium text-ink">{L("Have it sourced for you", "خلّنا نجهزها لك")}</p>
                  <p className="mt-1 text-[13px] leading-6 text-ink-2">{L("A full list finds the right people at these companies, with why now and a first line for each.", "القائمة الكاملة تلقى الأشخاص المناسبين في هذه الشركات، ومع كل واحد ليش الحين وأول سطر.")}</p>
                  <a href={`/search?mode=list&lang=${lang}&q=${encodeURIComponent(seed)}`} className="mt-3 inline-flex h-9 items-center rounded-full bg-brand px-4 text-[13.5px] font-medium text-white hover:bg-brand-2">{L("Start a full list", "ابدأ قائمة كاملة")}</a>
                </div>
                <div className="rounded-[14px] bg-surface p-4">
                  <p className="text-[14px] font-medium text-ink">{L("Or pick people yourself", "أو اختر الأشخاص بنفسك")}</p>
                  <p className="mt-1 text-[13px] leading-6 text-ink-2">{L("Open each company, save who decides, then write to them all from Outreach.", "افتح كل شركة، احفظ أصحاب القرار، ثم راسلهم كلهم من صفحة التواصل.")}</p>
                  <a href={`/outreach?lang=${lang}`} className="mt-3 inline-flex h-9 items-center rounded-full bg-white px-4 text-[13.5px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-mint">{L("Open Outreach", "افتح التواصل")}</a>
                </div>
              </div>
              <ul className="flex flex-col divide-y divide-line">
                {chosen.map((c) => (
                  <li key={c.domain} className="flex items-center justify-between gap-3 py-2.5">
                    <span className="min-w-0">
                      <span className="block truncate text-[14px] font-medium text-ink">{lang === "ar" ? c.nameAr ?? c.name : c.name}</span>
                      <span className="block text-[12.5px] text-subtle" dir="ltr">{c.domain}</span>
                    </span>
                    <a href={`/company/${encodeURIComponent(c.domain)}?${new URLSearchParams({ lang, role: goal.role }).toString()}`}
                      className="h-8 shrink-0 rounded-full bg-surface px-3 text-[13px] leading-8 font-medium text-brand hover:bg-mint">
                      {L("Find who decides", "ابحث عن صاحب القرار")}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

/** How many companies a ready-made list holds now ("Places you've found" for a local list). */
function CountLine({ lang, goal, n }: { lang: Lang; goal: CampaignGoal; n?: number }) {
  if (n === undefined) return null;
  const L = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const text = goal.query.places
    ? n ? L(`${n.toLocaleString("en")} places found so far · more on Google Maps`, `${n.toLocaleString("en")} نشاط حتى الآن · والمزيد من خرائط Google`) : L("Found live on Google Maps, by city", "نجيبها مباشرة من خرائط Google حسب المدينة")
    : L(`${n.toLocaleString("en")} companies ready`, `${n.toLocaleString("en")} شركة جاهزة`);
  return <span className="mt-1 text-[12.5px] font-medium text-ink-2" data-count={n}>{text}</span>;
}

/** City, sector, size and type: narrow any list, or build one from these alone. */
function FilterBar({ lang, filter, onChange }: { lang: Lang; filter: Targeting; onChange: (f: Targeting) => void }) {
  const L = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const pick = (v: { en: string; ar: string }) => (lang === "ar" ? v.ar : v.en);
  const toggle = <K extends keyof Targeting>(key: K, id: NonNullable<Targeting[K]>[number]) => {
    const now = (filter[key] ?? []) as string[];
    const next = now.includes(id as string) ? now.filter((x) => x !== id) : [...now, id as string];
    onChange({ ...filter, [key]: next.length ? next : undefined });
  };
  const sectors = (Object.keys(SECTORS) as (keyof typeof SECTORS)[]).filter((k) => k !== "other");
  const row = (label: string, items: { id: string; label: string }[], key: keyof Targeting) => (
    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={label}>
      <span className="w-full text-[12.5px] font-medium text-subtle sm:w-20">{label}</span>
      {items.map((it) => {
        const on = ((filter[key] ?? []) as string[]).includes(it.id);
        return (
          <button key={it.id} type="button" aria-pressed={on} onClick={() => toggle(key, it.id as never)}
            className={cx("h-8 cursor-pointer rounded-full px-3 text-[12.5px] font-medium", on ? "bg-brand text-white" : "bg-surface text-ink-2 hover:bg-mint")}>
            {it.label}
          </button>
        );
      })}
    </div>
  );
  return (
    <div className="mb-5 flex flex-col gap-2.5 rounded-[14px] bg-white" data-testid="targeting">
      {row(L("City", "المدينة"), CITIES.map((c) => ({ id: c.id, label: pick(c) })), "cities")}
      {row(L("Sector", "القطاع"), sectors.map((k) => ({ id: k, label: pick(SECTORS[k]) })), "sectors")}
      {row(L("Size", "الحجم"), SIZE_OPTIONS.map((o) => ({ id: o.id, label: pick(o) })), "sizes")}
      {row(L("Type", "النوع"), KIND_OPTIONS.map((o) => ({ id: o.id, label: pick(o) })), "kinds")}
      {!isEmptyTargeting(filter) && (
        <button type="button" onClick={() => onChange({})} className="self-start text-[12.5px] font-medium text-brand hover:underline">{L("Clear filters", "امسح الفلاتر")}</button>
      )}
    </div>
  );
}

function CompanyStep({
  lang, goal, targets, picked, setPicked, city, setCity, canWiden, busy, note, onMore, onNext, expected, cityFiltered,
}: {
  lang: Lang; goal: CampaignGoal; targets: Targets; picked: Set<string>; setPicked: (f: (p: Set<string>) => Set<string>) => void;
  city: string; setCity: (id: string) => void; canWiden: boolean; busy: boolean; note: string | null; onMore: () => void; onNext: () => void;
  expected: number | null; cityFiltered: boolean;
}) {
  const L = (en: string, ar: string) => (lang === "ar" ? ar : en);
  const toggle = (domain: string) => setPicked((prev) => {
    const next = new Set(prev);
    if (next.has(domain)) next.delete(domain); else next.add(domain);
    return next;
  });
  return (
    <div className="flex flex-col gap-5">
      {/* Sticky so "Next" stays in reach while you scroll a long company list
          (below the phone top bar, which is 56px and hidden on desktop). */}
      <div className="sticky top-14 z-10 -mx-3 -mt-3 flex flex-wrap items-end justify-between gap-3 border-b border-line bg-white px-3 py-3 lg:top-0">
        <div>
          <h2 className="text-[20px] font-medium text-ink">{lang === "ar" ? goal.ar : goal.en}</h2>
          <p className="mt-1 text-[14px] text-muted">
            {L(`${targets.total} companies fit · ${picked.size} picked`, `${targets.total} شركة تناسب · اخترت ${picked.size}`)}
            {expected ? L(` · about ${expected.toLocaleString("en")} fit in all`, ` · تقريبًا ${expected.toLocaleString("en")} تناسب إجمالًا`) : ""}
          </p>
          {cityFiltered && targets.unknownCity ? (
            <p className="mt-1 text-[12.5px] text-subtle">{L(`${targets.unknownCity} more fit but we don't know their city yet. Find more below to fill in cities.`, `${targets.unknownCity} شركة ثانية تناسب لكن ما نعرف مدينتها بعد. ابحث عن المزيد تحت لتكتمل المدن.`)}</p>
          ) : null}
        </div>
        <button type="button" onClick={onNext} disabled={!picked.size}
          className="h-10 cursor-pointer rounded-full bg-brand px-5 text-[14px] font-medium text-white hover:bg-brand-2 disabled:opacity-50">
          {L("Next: people and message", "التالي: الأشخاص والرسالة")}
        </button>
      </div>

      {goal.query.places && (
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label={L("City", "المدينة")}>
          {CITIES.map((c) => (
            <button key={c.id} type="button" role="radio" aria-checked={city === c.id} onClick={() => setCity(c.id)}
              className={cx("h-8 cursor-pointer rounded-full px-3 text-[13px] font-medium", city === c.id ? "bg-brand text-white" : "bg-surface text-ink-2 hover:bg-mint")}>
              {lang === "ar" ? c.ar : c.en}
            </button>
          ))}
        </div>
      )}

      {targets.companies.length === 0 ? (
        <p className="rounded-[14px] bg-sand p-4 text-[14px] text-ink-2">
          {goal.query.places
            ? L("No businesses kept for this city yet. Find them on Google Maps below and they'll appear here.", "ما عندنا أنشطة محفوظة لهذه المدينة بعد. ابحث عنها في خرائط Google تحت وتظهر هنا.")
            : L("No companies on this list yet. Search for more below.", "ما فيه شركات في هذه القائمة بعد. ابحث عن المزيد تحت.")}
        </p>
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {targets.companies.map((c) => (
            <li key={c.domain}>
              <label className="flex cursor-pointer items-center gap-3 py-2.5">
                <input type="checkbox" checked={picked.has(c.domain)} onChange={() => toggle(c.domain)} className="size-4 accent-[#1d3d33]" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14.5px] font-medium text-ink">{lang === "ar" ? c.nameAr ?? c.name : c.name}</span>
                  <span className="block truncate text-[12.5px] text-muted">
                    {[c.category ?? (c.sector !== "other" ? (lang === "ar" ? SECTORS[c.sector].ar : SECTORS[c.sector].en) : null), SIZE[c.size] ? (lang === "ar" ? SIZE[c.size]!.ar : SIZE[c.size]!.en) : null, c.city].filter(Boolean).join(" · ")}
                  </span>
                </span>
                <span className="flex shrink-0 flex-wrap justify-end gap-1.5">
                  {c.kind && <span className="rounded-full bg-surface px-2 py-0.5 text-[11.5px] font-medium text-ink-2">{lang === "ar" ? KIND[c.kind].ar : KIND[c.kind].en}</span>}
                  {c.openJobs ? <span className="rounded-full bg-mint px-2 py-0.5 text-[11.5px] font-medium text-brand">{L(`Hiring · ${c.openJobs}`, `توظّف · ${c.openJobs}`)}</span> : null}
                </span>
              </label>
            </li>
          ))}
        </ul>
      )}

      {canWiden && (
        <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
          <button type="button" onClick={onMore} disabled={busy}
            className="h-9 cursor-pointer rounded-full bg-white px-4 text-[13.5px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-mint disabled:opacity-60">
            {busy ? L("Searching…", "نبحث…") : goal.query.places ? L("Find more on Google Maps", "ابحث عن المزيد في خرائط Google") : L("Find more by city, size and sector (1 credit)", "ابحث عن المزيد حسب المدينة والحجم والقطاع (رصيد واحد)")}
          </button>
          <span className="text-[12.5px] text-subtle">{L("What we find is kept, so the list grows for next time.", "اللي نلقاه نحفظه، فتكبر القائمة للمرة الجاية.")}</span>
          {note && <span className="w-full text-[13px] text-ink-2" role="status">{note}</span>}
        </div>
      )}
    </div>
  );
}
