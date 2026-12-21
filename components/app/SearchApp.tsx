"use client";
import { creditsAr } from "@/lib/app-copy";
import { SignalList } from "./SignalList";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Illustration } from "@/components/site/Illustration";
import { PreviewList, type PreviewRow } from "./PreviewList";
import { SearchTop } from "./SearchTop";
import { Icon, cx, type IconKey } from "@/components/site/ui";
import { DICTIONARY, starterById } from "@/lib/search/dictionary";
import { MARKETS, SECTOR_OPTIONS, SENIORITY_OPTIONS, isMarket, type Market } from "@/lib/search/markets";
import { CITIES } from "@/lib/campaigns/goals";
import { SIZE_OPTIONS } from "@/lib/campaigns/targeting";
import type { SearchMode } from "@/lib/search/presets";

type Lang = "ar" | "en";
type Company = { name: string; domain: string; industry?: string; size?: string; linkedinUrl?: string };
type Person = { name: string; title: string; company: string; companyDomain: string; profileUrl?: string; location?: string; servedBy: string; seniority: string; leader: boolean };
type Signal = { url: string; title: string; source: string; date?: string; kind?: "news" | "hiring"; snippet?: string };
type Outcome = { billing: string; cached: boolean; balance: number };
type LeadState = { leadId?: string; saving?: boolean; revealing?: boolean; email?: string | null; status?: string; error?: string };

const C = {
  en: {
    full: { title: "Want them ranked and explained?", body: "A full list picks the best people for your goal, with why each fits, why now, and a first line. 5 credits, refunded if we find nobody.", cta: "Turn this into a full list" },
    twoModes: "Search is instant and you pick. A full list is ranked and explained for you.",
    title: "Find the right people",
    sub: "Search companies, decision makers and news across the Gulf. Save leads and reveal verified emails.",
    modes: { companies: "Companies", people: "People", person: "A specific person", news: "News & signals" } as Record<SearchMode, string>,
    modeHint: {
      companies: "By sector, keywords or name",
      people: "By company + role, or describe them",
      person: "Look someone up by name",
      news: "What's happening at a company",
    } as Record<SearchMode, string>,
    city: "City (headquarters)", size: "Company size (employees)",
    market: "Market", sector: "Sector", anySector: "Any sector", keywords: "Keywords", keywordsPh: "e.g. claims platform, cold chain, BNPL",
    companyName: "Or a company name", companyNamePh: "e.g. Lumen Pay",
    companyDomain: "Company website", companyDomainPh: "company.sa",
    role: "Role", rolePh: "e.g. Head of Procurement",
    describe: "Or describe who you need", describePh: "e.g. Procurement heads at private hospital groups in Riyadh",
    fullName: "Full name", fullNamePh: "e.g. Noura Alsaud", company: "Company (optional)", companyPh: "name or website",
    topic: "Company or topic", topicPh: "e.g. Lumen Pay, or 'insurance tenders'",
    search: "Search", searching: "Searching…",
    found: (n: number) => `${n} result${n === 1 ? "" : "s"}`,
    none: "Nothing matched. Try a broader sector, fewer keywords, or another market.",
    noneArabic: "Nothing matched these Arabic words. Company data is indexed in English. Pick a sector above, or try English keywords (e.g. software, logistics, fintech).",
    start: "Pick a way to search, set the market, and go.",
    decision: "Decision makers", news: "News", website: "Website",
    dict: {
      mine: "Your criteria", starter: "Start from a sector", subs: "Narrow it down", roles: "Who decides", signals: "Look for", own: "Add your own terms",
      ownPh: "e.g. claims platform, cold chain", save: "Save as my criteria", saveName: "Name it", saved: "Saved", remove: "Remove", limit: "You can keep up to 30. Remove one first.",
      starterHint: "A starter from our sector dictionary. Pick what fits, add your own terms, and save it.",
    },
    ws: {
      to: "To", find: (c: string) => <>Find <b>who decides</b> at {c}</>, findBtn: "Find", whoLabel: "Who",
      roles: { decision: "Decision maker", hiring: "Hiring", procurement: "Procurement", partnerships: "Partnerships", sales: "Sales" } as Record<string, string>,
      happening: "What's happening", happeningBtn: "Check the news", noPeople: "No one found for this role. Try another.", noNews: "No recent news.",
      edit: "Edit search", results: (n: number) => (n === 1 ? "1 company" : `${n} companies`), people: (n: number) => (n === 1 ? "1 person" : `${n} people`), pick: "Pick a company to see who to talk to.",
      steps: ["Reading your search", "Searching business data", "Ranking who decides"],
    },
    bulk: { saveAll: (n: number) => `Save all ${n}`, saveLeaders: (n: number) => `Save the ${n} decision makers`, saving: "Saving…", done: (n: number) => `${n} saved to your leads`, csv: "Download CSV", hint: "Saving and downloading are free and contact no one." },
    why: { ask: "Why now?", busy: "Checking news…", none: "No recent news about this company.", hint: "1 credit · refunded if nothing found" },
    save: "Save lead", saved: "Saved", reveal: "Reveal email", revealing: "Looking up…", openLead: "Open lead",
    leader: "Decision maker", copy: "Copy",
    status: { valid: "Verified", risky: "Unconfirmed", invalid: "Invalid", not_found: "Not found, credit refunded" } as Record<string, string>,
    errors: {
      unavailable: "Live data isn't connected yet. Try again in a few minutes.",
      budget: "You've reached today's search limit. It resets at midnight UTC.",
      bad_query: "Add a bit more to search with.",
      upstream: "Our data providers didn't answer. Try again in a moment.",
      insufficient_credits: "You're out of credits. Top up to keep searching.",
      unauthenticated: "Your session ended. Sign in again.",
    } as Record<string, string>,
    peopleAt: (c: string) => `Decision makers at ${c}`,
    newsAt: (c: string) => `Latest at ${c}`,
    roles: "Quick roles",
    credits: (n: number) => `${n} credit${n === 1 ? "" : "s"} left`,
    cost: "1 credit per search · refunded if nothing is found · repeats are free", costPeople: "A role or a company previews free · a sentence naming a sector uses 1 credit · unlock a person for 1 credit", topUp: "Top up",
    outcome: {
      charged: (n: number) => `1 credit used · ${n} left`,
      refunded: (n: number) => `Nothing found, so your credit was refunded. ${n} left`,
      free: (n: number) => `You ran this search recently, so it was free. ${n} left`,
      internal: (n: number) => `${n} credits left`,
    } as Record<string, (n: number) => string>,
    cachedNote: "from recent results",
    oneCredit: "1 credit", free: "Free", previewHead: (n: number, total: number) => (total > n ? `${n} of ${total} people` : `${n} people`),
  },
  ar: {
    full: { title: "تبيهم مرتّبين ومشروحين؟", body: "القائمة الكاملة تختار أنسب الأشخاص لهدفك، ومع كل واحد ليش يناسبك وليش الحين وأول سطر. ٥ أرصدة، وترجع إذا ما لقينا أحد.", cta: "حوّلها لقائمة كاملة" },
    twoModes: "البحث فوري وأنت تختار. القائمة الكاملة نرتّبها ونشرحها لك.",
    title: "اعثر على الأشخاص الصح",
    sub: "ابحث عن الجهات وأصحاب القرار والأخبار في الخليج، واحفظ العملاء المحتملين واكشف بريدهم الموثّق.",
    modes: { companies: "الجهات", people: "الأشخاص", person: "شخص محدد", news: "الأخبار والمؤشرات" } as Record<SearchMode, string>,
    modeHint: {
      companies: "حسب القطاع أو الكلمات أو الاسم",
      people: "حسب الجهة والمنصب، أو صفهم",
      person: "ابحث عن شخص باسمه",
      news: "وش الجديد في جهة معيّنة",
    } as Record<SearchMode, string>,
    city: "المدينة (المقر الرئيسي)", size: "حجم الشركة (الموظفين)",
    market: "السوق", sector: "القطاع", anySector: "كل القطاعات", keywords: "كلمات مفتاحية", keywordsPh: "مثال: منصة مطالبات، سلاسل تبريد، اشترِ الآن وادفع لاحقًا",
    companyName: "أو اسم الجهة", companyNamePh: "مثال: لومن باي",
    companyDomain: "موقع الجهة", companyDomainPh: "company.sa",
    role: "المنصب", rolePh: "مثال: Head of Procurement",
    describe: "أو صف الأشخاص اللي تحتاجهم", describePh: "مثال: رؤساء المشتريات في مجموعات المستشفيات الخاصة بالرياض",
    fullName: "الاسم الكامل", fullNamePh: "مثال: Noura Alsaud", company: "الجهة (اختياري)", companyPh: "الاسم أو الموقع",
    topic: "الجهة أو الموضوع", topicPh: "مثال: لومن باي، أو منافسات التأمين",
    search: "ابحث", searching: "نبحث…",
    dict: {
      mine: "معاييرك المحفوظة", starter: "ابدأ من قطاع", subs: "حدّد أكثر", roles: "مين صاحب القرار", signals: "دوّر على", own: "أضف كلماتك",
      ownPh: "مثال: منصة مطالبات، سلاسل تبريد", save: "احفظها كمعاييري", saveName: "سمّها", saved: "انحفظت", remove: "احذف", limit: "تقدر تحفظ 30 بحد أقصى، احذف وحدة أول.",
      starterHint: "نقطة بداية من قاموس القطاعات. اختر اللي يناسبك، أضف كلماتك، واحفظها.",
    },
    ws: {
      to: "إلى", find: (c: string) => <>لاقِ <b>صاحب القرار</b> في {c}</>, findBtn: "ابحث", whoLabel: "مين",
      roles: { decision: "صاحب القرار", hiring: "التوظيف", procurement: "المشتريات", partnerships: "الشراكات", sales: "المبيعات" } as Record<string, string>,
      happening: "وش الجديد عندهم", happeningBtn: "شوف الأخبار", noPeople: "ما لقينا أحد بهذا الدور، جرّب دور ثاني.", noNews: "ما فيه أخبار حديثة.",
      edit: "عدّل البحث", results: (n: number) => `${n} جهة`, people: (n: number) => `${n} شخص`, pick: "اختر جهة عشان تشوف مين تكلّم.",
      steps: ["نقرأ بحثك", "نبحث في بيانات الأعمال", "نرتّب حسب صاحب القرار"],
    },
    found: (n: number) => `${n} نتيجة`,
    none: "ما لقينا تطابق. جرّب قطاعًا أوسع، أو كلمات أقل، أو سوقًا آخر.",
    noneArabic: "ما لقينا تطابق لهذي الكلمات. بيانات الشركات مفهرسة بالإنجليزي، فاختر قطاعًا من فوق، أو جرّب كلمات إنجليزية (مثل software أو logistics أو fintech).",
    start: "اختر طريقة البحث، وحدد السوق، وابدأ.",
    decision: "أصحاب القرار", news: "الأخبار", website: "الموقع",
    bulk: { saveAll: (n: number) => `احفظ الكل (${n})`, saveLeaders: (n: number) => `احفظ أصحاب القرار (${n})`, saving: "نحفظ…", done: (n: number) => `حفظنا ${n} في عملائك`, csv: "تنزيل CSV", hint: "مجاني، الحفظ والتنزيل ما يتواصل مع أحد." },
    why: { ask: "ليش الحين؟", busy: "نبحث في الأخبار…", none: "ما فيه أخبار حديثة عن هذي الشركة.", hint: "رصيد واحد، ويرجع إذا ما لقينا شيء" },
    save: "احفظ", saved: "محفوظ", reveal: "اكشف البريد", revealing: "نبحث عن البريد…", openLead: "افتح",
    leader: "صاحب قرار", copy: "نسخ",
    status: { valid: "موثّق", risky: "غير مؤكد", invalid: "غير صالح", not_found: "ما لقيناه، واسترجعنا الرصيد" } as Record<string, string>,
    errors: {
      unavailable: "البحث يتجهّز، والبيانات الحية ما تفعّلت بعد. جرّب بعد قليل.",
      budget: "وصلت لحد البحث اليومي، ويتجدد منتصف الليل بتوقيت غرينتش.",
      bad_query: "أضف تفاصيل أكثر عشان نبحث.",
      upstream: "مزوّدو البيانات ما ردّوا. جرّب بعد لحظات.",
      insufficient_credits: "خلص رصيدك. اشحن رصيدك عشان تكمل البحث.",
      unauthenticated: "انتهت جلستك. سجّل دخولك مرة ثانية.",
    } as Record<string, string>,
    peopleAt: (c: string) => `أصحاب القرار في ${c}`,
    newsAt: (c: string) => `آخر أخبار ${c}`,
    roles: "مناصب سريعة",
    credits: (n: number) => `باقي ${creditsAr(n)}`,
    cost: "رصيد واحد لكل بحث، ويُسترجع إذا ما لقينا شيئًا، والبحث المكرر مجاني", costPeople: "المنصب أو الشركة معاينتهم مجانية · الجملة اللي فيها قطاع برصيد واحد · وكشف الشخص برصيد واحد", topUp: "اشحن رصيدك",
    outcome: {
      charged: (n: number) => `خُصم رصيد واحد · باقي ${n}`,
      refunded: (n: number) => `ما لقينا شيئًا، واسترجعنا رصيدك · باقي ${n}`,
      free: (n: number) => `سويت نفس البحث قبل شوي، فما خصمنا شيئًا · باقي ${n}`,
      internal: (n: number) => `باقي ${creditsAr(n)}`,
    } as Record<string, (n: number) => string>,
    cachedNote: "من نتائج حديثة",
    oneCredit: "رصيد واحد", free: "مجانًا", previewHead: (n: number, total: number) => (total > n ? `${n} من ${total} شخص` : `${n} شخص`),
  },
};

const MODE_ICON: Record<SearchMode, IconKey> = { companies: "building", people: "users", person: "user-search", news: "file-text" };

export interface SearchDefaults {
  mode: SearchMode; market: Market; sector?: string; keywords?: string; role?: string; describe?: string;
  name?: string; fullName?: string; company?: string; topic?: string; run?: boolean; signal?: string;
}

export interface SavedCriteria { id: string; name: string; market: string; sector: string; keywords: string; role: string; signal: string }

function syncCredits(balance: unknown) {
  if (typeof balance !== "number") return;
  document.querySelectorAll("[data-credits]").forEach((el) => { el.textContent = String(balance); });
}

async function api<T>(path: string, body?: unknown): Promise<T> {
  const r = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body ?? {}) });
  const json = (await r.json().catch(() => ({}))) as T & { error?: string };
  if (!r.ok) throw new Error(json.error ?? "upstream");
  syncCredits((json as { balance?: number }).balance);
  return json;
}

export function SearchApp({ lang, defaults, initialCredits, saved: initialSaved = [] }: { lang: Lang; defaults: SearchDefaults; initialCredits: number; saved?: SavedCriteria[] }) {
  const t = C[lang];
  const [mode, setMode] = useState<SearchMode>(defaults.mode);
  const [market, setMarket] = useState<Market>(defaults.market);
  const [sector, setSector] = useState(defaults.sector ?? "");
  const [keywords, setKeywords] = useState(defaults.keywords ?? "");
  const [name, setName] = useState(defaults.name ?? "");
  const [domain, setDomain] = useState("");
  const [role, setRole] = useState(defaults.role ?? "");
  const [describe, setDescribe] = useState(defaults.describe ?? "");
  const [fullName, setFullName] = useState(defaults.fullName ?? "");
  const [company, setCompany] = useState(defaults.company ?? "");
  const [topic, setTopic] = useState(defaults.topic ?? "");
  const [subs, setSubs] = useState<string[]>([]);
  /** Saudi city ids and size bands: a company search by headquarters city and headcount. */
  const [cities, setCities] = useState<string[]>([]);
  const [sizes, setSizes] = useState<string[]>([]);
  const flip = (set: (f: (v: string[]) => string[]) => void, id: string) => set((v) => (v.includes(id) ? v.filter((x) => x !== id) : [...v, id]));
  const [signal, setSignal] = useState(defaults.signal ?? "");
  const [saved, setSaved] = useState<SavedCriteria[]>(initialSaved);
  const [naming, setNaming] = useState<string | null>(null);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);
  const starter = starterById(sector);
  /** The sub-sector terms picked from the starter, then the person's own words. */
  const searchKeywords = () => [...(starter?.sub.filter((x) => subs.includes(x.id)).map((x) => x.terms) ?? []), keywords.trim()].filter(Boolean).join(" ");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [companies, setCompanies] = useState<Company[] | null>(null);
  const [people, setPeople] = useState<Person[] | null>(null);
  const [preview, setPreview] = useState<{ rows: PreviewRow[]; total: number } | null>(null);
  const [news, setNews] = useState<Signal[] | null>(null);
  const [credits, setCredits] = useState(initialCredits);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const note = (o: Outcome | null) => o ? `${t.outcome[o.billing]?.(o.balance) ?? ""}${o.cached && o.billing !== "refunded" ? ` · ${t.cachedNote}` : ""}` : "";
  const [leads, setLeads] = useState<Record<string, LeadState>>({});
  const [detail, setDetail] = useState<Record<string, Detail>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [editing, setEditing] = useState(true);
  const ran = useRef(false);

  const say = (code: string) => t.errors[code] ?? t.errors.upstream;

  async function runSearch(event?: FormEvent) {
    event?.preventDefault();
    setBusy(true);
    setError(null);
    setCompanies(null); setPeople(null); setPreview(null); setNews(null); setDetail({}); setSelected(null); setOutcome(null);
    const track = (r: { billing?: string; cached?: boolean; balance?: number }) => {
      if (typeof r.balance === "number") { setCredits(r.balance); setOutcome({ billing: r.billing ?? "charged", cached: Boolean(r.cached), balance: r.balance }); }
    };
    try {
      if (mode === "companies") {
        const r = await api<{ results: Company[] } & Partial<Outcome>>("/api/search", { kind: "companies", market, sector, keywords: searchKeywords(), name, ...(market === "SA" && { cities, sizes }) });
        setCompanies(r.results); setSelected(r.results[0]?.domain ?? null); track(r);
      } else if (mode === "people") {
        // Free preview first (a role, or a company); a sector-specific sentence, or a used-up daily preview, goes to the paid search.
        const pr = keywords.trim() ? null : await api<{ people: PreviewRow[]; total: number }>("/api/preview", { kind: "people", market, domain, role, describe })
          .catch((e: Error) => { if (["needs_search", "bad_query", "preview_cap"].includes(e.message)) return null; throw e; });
        if (pr) setPreview({ rows: pr.people, total: pr.total });
        else {
          const r = await api<{ results: Person[] } & Partial<Outcome>>("/api/search", { kind: "people", market, companyDomain: domain, title: role, keywords, describe });
          setPeople(r.results); track(r);
        }
      } else if (mode === "person") {
        const r = await api<{ results: Person[] } & Partial<Outcome>>("/api/search", { kind: "person", market, fullName, company });
        setPeople(r.results); track(r);
      } else {
        const r = await api<{ results: Signal[] } & Partial<Outcome>>("/api/search", { kind: "news", market, company: topic });
        setNews(r.results); track(r);
      }
      setEditing(false);
    } catch (e) {
      setError(say((e as Error).message));
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (defaults.run && !ran.current) {
      ran.current = true;
      void runSearch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const ROLE_TITLE: Record<string, string> = { decision: "Chief", hiring: "Talent Acquisition", procurement: "Procurement", partnerships: "Partnerships", sales: "Sales" };

  async function findPeople(c: Company, who: string) {
    const key = c.domain;
    setDetail((x) => ({ ...x, [key]: { ...x[key], who, peopleBusy: true, peopleError: undefined } }));
    try {
      const title = who === "decision" ? role || ROLE_TITLE.decision : ROLE_TITLE[who];
      const r = await api<{ people: PreviewRow[] }>("/api/preview", { kind: "people", market, domain: c.domain, role: title });
      setDetail((x) => ({ ...x, [key]: { ...x[key], peopleBusy: false, preview: r.people, people: undefined } }));
    } catch (e) {
      setDetail((x) => ({ ...x, [key]: { ...x[key], peopleBusy: false, peopleError: say((e as Error).message) } }));
    }
  }

  async function findNews(c: Company) {
    const key = c.domain;
    setDetail((x) => ({ ...x, [key]: { ...x[key], newsBusy: true, newsError: undefined } }));
    try {
      const terms = starter?.signals.find((x) => x.id === signal)?.terms;
      const r = await api<{ results: Signal[] } & Partial<Outcome>>("/api/search", { kind: "news", market, company: terms ? `${c.name} ${terms}` : c.name, domain: terms ? undefined : c.domain });
      if (typeof r.balance === "number") setCredits(r.balance);
      setDetail((x) => ({ ...x, [key]: { ...x[key], newsBusy: false, news: r.results } }));
    } catch (e) {
      setDetail((x) => ({ ...x, [key]: { ...x[key], newsBusy: false, newsError: say((e as Error).message) } }));
    }
  }

  /** "Why now?" for a person: this week's news about their company, cached per company. */
  const [whyNow, setWhyNow] = useState<Record<string, { busy?: boolean; items?: Signal[]; error?: string }>>({});
  async function findWhyNow(p: Person) {
    const key = p.company.toLowerCase();
    if (!key || whyNow[key]?.busy || whyNow[key]?.items) return;
    setWhyNow((x) => ({ ...x, [key]: { busy: true } }));
    try {
      const r = await api<{ results: Signal[] } & Partial<Outcome>>("/api/search", { kind: "news", market, company: p.company, domain: p.companyDomain || undefined });
      if (typeof r.balance === "number") setCredits(r.balance);
      setWhyNow((x) => ({ ...x, [key]: { items: r.results.slice(0, 2) } }));
    } catch (e) {
      setWhyNow((x) => ({ ...x, [key]: { error: say((e as Error).message) } }));
    }
  }

  async function saveCriteria() {
    const label = (naming ?? "").trim();
    if (!label) return;
    try {
      const body = { name: label, market, sector, keywords: searchKeywords(), role, signal };
      const r = await api<{ id: string }>("/api/criteria", body);
      setSaved((x) => [{ id: r.id, ...body }, ...x]);
      setNaming(null); setSaveMsg(t.dict.saved);
    } catch (e) {
      setSaveMsg((e as Error).message === "limit" ? t.dict.limit : say((e as Error).message));
    }
  }

  function applyCriteria(c: SavedCriteria) {
    setMode("companies");
    if (isMarket(c.market)) setMarket(c.market);
    setSector(c.sector); setSubs([]); setKeywords(c.keywords); setRole(c.role); setSignal(c.signal); setName("");
    setEditing(true);
  }

  async function removeCriteria(id: string) {
    setSaved((x) => x.filter((c) => c.id !== id));
    await fetch(`/api/criteria/${id}`, { method: "DELETE" }).catch(() => undefined);
  }

  const personKey = (p: Person) => p.profileUrl ?? `${p.name}@${p.companyDomain}`;

  async function save(p: Person): Promise<string | undefined> {
    const key = personKey(p);
    if (leads[key]?.leadId) return leads[key].leadId;
    setLeads((x) => ({ ...x, [key]: { ...x[key], saving: true } }));
    try {
      const r = await api<{ leadId: string }>("/api/leads", { person: p, market });
      setLeads((x) => ({ ...x, [key]: { ...x[key], saving: false, leadId: r.leadId } }));
      return r.leadId;
    } catch (e) {
      setLeads((x) => ({ ...x, [key]: { ...x[key], saving: false, error: say((e as Error).message) } }));
    }
  }

  async function reveal(p: Person) {
    const key = personKey(p);
    const leadId = await save(p);
    if (!leadId) return;
    setLeads((x) => ({ ...x, [key]: { ...x[key], revealing: true, error: undefined } }));
    try {
      const r = await api<{ email: string | null; status: string; balance: number }>(`/api/leads/${leadId}/reveal`);
      setCredits(r.balance);
      // The header's balance lives outside this component; keep it in step.
      document.querySelectorAll("[data-credits]").forEach((el) => { el.textContent = String(r.balance); });
      setLeads((x) => ({ ...x, [key]: { ...x[key], revealing: false, email: r.email, status: r.status } }));
    } catch (e) {
      setLeads((x) => ({ ...x, [key]: { ...x[key], revealing: false, error: say((e as Error).message) } }));
    }
  }

  const input = "h-11 w-full rounded-xl bg-white px-3.5 text-[14.5px] text-ink outline outline-1 -outline-offset-1 outline-line placeholder:text-faint focus:outline-2 focus:outline-brand";
  const label = "text-[12.5px] font-medium text-subtle";
  const results = mode === "companies" ? companies : mode === "news" ? news : people;
  const summaryOf = () => {
    const sectorLabel = SECTOR_OPTIONS.find((x) => x.id === sector)?.[lang];
    const subLabels = starter?.sub.filter((x) => subs.includes(x.id)).map((x) => x[lang]).join(", ");
    const bits = mode === "companies" ? [sectorLabel, subLabels, keywords, name] : mode === "people" ? [domain, role, describe, keywords] : mode === "person" ? [fullName, company] : [topic];
    const text = bits.filter(Boolean).join(" · ");
    return text ? ` · ${text}` : "";
  };

  return (
    <div className="flex flex-col gap-6">
      <SearchTop lang={lang} active={mode} onMode={(m) => { setMode(m); setError(null); setEditing(true); }} />

      {results && !editing && !busy ? (
        <div className="flex flex-wrap items-center gap-3 rounded-[16px] bg-white px-4 py-3 outline outline-1 -outline-offset-1 outline-line">
          <Icon name={MODE_ICON[mode]} size={15} className="text-brand" />
          <span className="min-w-0 flex-1 truncate text-[14px] text-ink" dir="auto">
            <b className="font-semibold">{t.modes[mode]}</b> · {MARKETS[market][lang]}{summaryOf()}
          </span>
          <button type="button" onClick={() => setEditing(true)} className="flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-[13.5px] font-medium text-brand outline outline-1 -outline-offset-1 outline-line hover:bg-surface">{t.ws.edit}</button>
        </div>
      ) : (
      <form onSubmit={runSearch} className="flex flex-col gap-5 rounded-[22px] bg-white p-5 shadow-[0_18px_48px_-30px_#14161340] outline outline-1 -outline-offset-1 outline-line sm:p-6">
        <div className="flex flex-col gap-2">
          <span className={label}>{t.market}</span>
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(MARKETS) as Market[]).map((m) => (
              <button key={m} type="button" onClick={() => setMarket(m)} className={cx("cursor-pointer rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors", market === m ? "bg-brand text-white" : "bg-surface text-ink-2 hover:bg-hover")}>
                {MARKETS[m][lang]}
              </button>
            ))}
          </div>
        </div>

        {mode === "companies" && (
          <>
            {saved.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className={label}>{t.dict.mine}</span>
                <div className="flex flex-wrap gap-1.5">
                  {saved.map((c) => (
                    <span key={c.id} className="flex items-center rounded-full bg-sand text-[13px] font-medium text-ink">
                      <button type="button" onClick={() => applyCriteria(c)} className="cursor-pointer rounded-full py-1.5 ps-3 pe-1.5 hover:underline" dir="auto">{c.name}</button>
                      <button type="button" onClick={() => void removeCriteria(c.id)} aria-label={`${t.dict.remove} ${c.name}`} className="cursor-pointer rounded-full p-1.5 pe-2.5 text-subtle hover:text-ink"><Icon name="x" size={11} /></button>
                    </span>
                  ))}
                </div>
              </div>
            )}
            <div className="flex flex-col gap-2">
              <span className={label}>{t.dict.starter}</span>
              <div className="flex flex-wrap gap-1.5">
                <Chip on={!sector} onClick={() => { setSector(""); setSubs([]); }}>{t.anySector}</Chip>
                {DICTIONARY.map((d) => <Chip key={d.id} on={sector === d.id} onClick={() => { setSector(d.id); setSubs([]); setSignal(""); }}>{d[lang]}</Chip>)}
              </div>
            </div>
            {market === "SA" && (
              <div className="flex flex-col gap-2" data-testid="company-targeting">
                <span className={label}>{t.city}</span>
                <div className="flex flex-wrap gap-1.5">
                  {CITIES.map((c) => <Chip key={c.id} on={cities.includes(c.id)} onClick={() => flip(setCities, c.id)}>{c[lang]}</Chip>)}
                </div>
                <span className={label}>{t.size}</span>
                <div className="flex flex-wrap gap-1.5">
                  {SIZE_OPTIONS.map((o) => <Chip key={o.id} on={sizes.includes(o.id)} onClick={() => flip(setSizes, o.id)}>{o[lang]}</Chip>)}
                </div>
              </div>
            )}
            {starter && (
              <div className="flex flex-col gap-3.5 rounded-[16px] bg-surface-3 p-4 outline outline-1 -outline-offset-1 outline-line-2">
                <span className="flex items-center gap-2 text-[12.5px] text-subtle"><Icon name="sparkles" size={12} className="text-accent" />{t.dict.starterHint}</span>
                <div className="flex flex-col gap-2">
                  <span className={label}>{t.dict.subs}</span>
                  <div className="flex flex-wrap gap-1.5">
                    {starter.sub.map((x) => <Chip key={x.id} on={subs.includes(x.id)} onClick={() => setSubs((v) => (v.includes(x.id) ? v.filter((y) => y !== x.id) : [...v, x.id]))}>{x[lang]}</Chip>)}
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <span className={label}>{t.dict.roles}</span>
                  <div className="flex flex-wrap gap-1.5">
                    {starter.roles.map((x) => <Chip key={x.title} on={role === x.title} onClick={() => setRole(role === x.title ? "" : x.title)}>{x[lang]}</Chip>)}
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <span className={label}>{t.dict.signals}</span>
                  <div className="flex flex-wrap gap-1.5">
                    {starter.signals.map((x) => <Chip key={x.id} on={signal === x.id} onClick={() => setSignal(signal === x.id ? "" : x.id)}>{x[lang]}</Chip>)}
                  </div>
                </div>
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={starter ? t.dict.own : t.keywords}><input className={input} dir="auto" value={keywords} onChange={(e) => setKeywords(e.target.value)} placeholder={starter ? t.dict.ownPh : t.keywordsPh} /></Field>
              <Field label={t.companyName}><input className={input} value={name} onChange={(e) => setName(e.target.value)} placeholder={t.companyNamePh} /></Field>
            </div>
            {!starter && <RoleChips lang={lang} role={role} setRole={setRole} label={t.roles} />}
            {(starter || keywords.trim()) && (
              <div className="flex flex-wrap items-center gap-2">
                {naming === null ? (
                  <button type="button" onClick={() => { setSaveMsg(null); setNaming([starter?.[lang], ...(starter?.sub.filter((x) => subs.includes(x.id)).map((x) => x[lang]) ?? [])].filter(Boolean).join(" · ") || keywords.trim()); }}
                    className="flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium text-brand outline outline-1 -outline-offset-1 outline-line hover:bg-surface">
                    <Icon name="plus" size={13} />{t.dict.save}
                  </button>
                ) : (
                  <span className="flex items-center gap-1.5">
                    <input autoFocus value={naming} onChange={(e) => setNaming(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void saveCriteria(); } }} aria-label={t.dict.saveName} dir="auto"
                      className="h-9 w-56 rounded-full bg-white px-3.5 text-[13.5px] text-ink outline outline-1 -outline-offset-1 outline-line focus:outline-2 focus:outline-brand" />
                    <button type="button" onClick={() => void saveCriteria()} className="flex h-9 cursor-pointer items-center rounded-full bg-brand px-3.5 text-[13px] font-medium text-white">{t.dict.save}</button>
                  </span>
                )}
                {saveMsg && <span className="text-[12.5px] text-subtle">{saveMsg}</span>}
              </div>
            )}
          </>
        )}

        {mode === "people" && (
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label={t.companyDomain}><input className={`${input} font-latin`} dir="ltr" value={domain} onChange={(e) => setDomain(e.target.value)} placeholder={t.companyDomainPh} /></Field>
              <Field label={t.role}><input className={input} dir="auto" value={role} onChange={(e) => setRole(e.target.value)} placeholder={t.rolePh} /></Field>
            </div>
            <RoleChips lang={lang} role={role} setRole={setRole} label={t.roles} />
            <Field label={t.describe}><input className={input} dir="auto" value={describe} onChange={(e) => setDescribe(e.target.value)} placeholder={t.describePh} /></Field>
            <Field label={t.keywords}><input className={input} dir="auto" value={keywords} onChange={(e) => setKeywords(e.target.value)} placeholder={t.keywordsPh} /></Field>
          </>
        )}

        {mode === "person" && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t.fullName}><input className={input} dir="auto" value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder={t.fullNamePh} /></Field>
            <Field label={t.company}><input className={input} dir="auto" value={company} onChange={(e) => setCompany(e.target.value)} placeholder={t.companyPh} /></Field>
          </div>
        )}

        {mode === "news" && (
          <Field label={t.topic}><input className={input} dir="auto" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder={t.topicPh} /></Field>
        )}

        <div className="flex items-center justify-between gap-3">
          <span className="flex flex-col text-[13px] text-subtle">
            <span>{busy ? t.searching : results ? t.found(results.length) : t.start}</span>
            <span className="text-[12px] text-faint">{mode === "people" ? t.costPeople : t.cost}</span>
          </span>
          <button type="submit" disabled={busy} className="flex h-11 cursor-pointer items-center gap-2 rounded-full bg-brand px-6 text-[15px] font-medium text-white hover:bg-brand-2 disabled:opacity-60">
            <Icon name="search" size={15} />
            {busy ? t.searching : t.search}
          </button>
        </div>
      </form>
      )}

      {outcome && !busy && (
        <p data-testid="charge-note" className="flex items-center gap-2 text-[13px] text-muted"><Icon name="sparkles" size={12} className="text-accent" />{note(outcome)}</p>
      )}

      {error && (
        <p role="alert" className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-accent-soft px-4 py-3 text-[14px] text-accent-ink">
          {error}
          {error === t.errors.insufficient_credits && <a href={`/billing?lang=${lang}`} className="rounded-full bg-brand px-3.5 py-1.5 text-[13px] font-medium text-white">{t.topUp}</a>}
        </p>
      )}

      {busy && <Progress steps={t.ws.steps} summary={`${t.modes[mode]} · ${MARKETS[market][lang]}${summaryOf()}`} />}

      {!busy && results && results.length === 0 && <p className="rounded-xl bg-white px-4 py-6 text-center text-[14.5px] leading-[23px] text-muted outline outline-1 -outline-offset-1 outline-line">{/[\u0600-\u06FF]/.test(`${keywords} ${describe}`) ? t.noneArabic : t.none}</p>}

      {!busy && companies && companies.length > 0 && (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] lg:items-start">
          <div className="flex flex-col gap-1.5">
            <span className="px-1 pb-1 text-[12.5px] font-medium text-subtle">{t.ws.results(companies.length)}</span>
            <ul className="flex flex-col gap-1.5">
              {companies.map((c) => {
                const on = selected === c.domain;
                const d = detail[c.domain];
                return (
                  <li key={c.domain}>
                    <button type="button" onClick={() => setSelected(on ? null : c.domain)} aria-expanded={on}
                      className={cx("flex w-full cursor-pointer items-center gap-3 rounded-[14px] p-3 text-start transition-colors", on ? "bg-white shadow-[0_1px_3px_#0000001a] outline outline-1 -outline-offset-1 outline-brand/30" : "hover:bg-white")}>
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-[11px] bg-white text-[15px] font-bold text-brand outline outline-1 -outline-offset-1 outline-line">{c.name[0]}</span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="truncate text-[14.5px] font-semibold text-ink" dir="auto">{c.name}</span>
                        <span className="truncate text-[12.5px] text-subtle">{[c.industry, c.size].filter(Boolean).join(" · ") || c.domain}</span>
                      </span>
                      {d?.people && d.people.length > 0 && <span className="shrink-0 rounded-full bg-mint px-2 py-0.5 text-[11px] font-medium text-brand">{t.ws.people(d.people.length)}</span>}
                    </button>
                    {on && (
                      <div className="mt-1.5 lg:hidden">
                        <CompanyDetail c={c} d={d} t={t} lang={lang} leads={leads} personKey={personKey} onFind={(who) => void findPeople(c, who)} onNews={() => void findNews(c)} onSave={(p) => void save(p)} onReveal={(p) => void reveal(p)} market={market} credits={credits} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
          <div className="sticky top-6 hidden lg:block">
            {(() => {
              const c = companies.find((x) => x.domain === selected);
              return c
                ? <CompanyDetail c={c} d={detail[c.domain]} t={t} lang={lang} leads={leads} personKey={personKey} onFind={(who) => void findPeople(c, who)} onNews={() => void findNews(c)} onSave={(p) => void save(p)} onReveal={(p) => void reveal(p)} market={market} credits={credits} />
                : <p className="rounded-[18px] bg-white px-5 py-10 text-center text-[14.5px] text-muted outline outline-1 -outline-offset-1 outline-line">{t.ws.pick}</p>;
            })()}
          </div>
        </div>
      )}

      {!busy && preview && (
        <section className="flex flex-col gap-3" data-testid="people-preview">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-[16px] font-semibold text-ink">{t.previewHead(preview.rows.length, preview.total)}</h2>
            <span className="rounded-full bg-mint px-2 py-0.5 text-[11.5px] font-medium text-brand">{t.free}</span>
          </div>
          {preview.rows.length ? <PreviewList lang={lang} rows={preview.rows} market={market} credits={credits} /> : <p className="text-[14px] text-muted">{t.ws.noPeople}</p>}
        </section>
      )}
      {!busy && people && people.length > 0 && (
        <BulkBar t={t} people={people} leads={leads} personKey={personKey} save={save} />
      )}
      {!busy && ((people && people.length > 0) || (preview && preview.rows.length > 0)) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[16px] bg-mint px-4 py-3.5" data-testid="full-list-cta">
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <strong className="text-[14.5px] text-ink">{t.full.title}</strong>
            <span className="text-[13px] text-ink-2">{t.full.body}</span>
          </span>
          <a href={`/search?mode=list&lang=${lang}&q=${encodeURIComponent([describe, role, starter ? (lang === "ar" ? starter.ar : starter.en) : ""].filter(Boolean).join(" — "))}`}
            className="flex h-10 items-center gap-1.5 rounded-full bg-brand px-4 text-[13.5px] font-medium text-white hover:bg-brand-2">{t.full.cta}<Icon name="arrow-right" size={14} flip /></a>
        </div>
      )}
      {!busy && people && people.length > 0 && (
        <ul className="flex flex-col gap-2">{people.map((p) => <PersonRow key={personKey(p)} p={p} t={t} state={leads[personKey(p)]} onSave={() => void save(p)} onReveal={() => void reveal(p)} lang={lang} why={whyNow[p.company.toLowerCase()]} onWhy={() => void findWhyNow(p)} />)}</ul>
      )}

      {!busy && news && news.length > 0 && <NewsList items={news} lang={lang} />}
    </div>
  );
}

type Detail = { who?: string; preview?: PreviewRow[]; people?: Person[]; peopleBusy?: boolean; peopleError?: string; peopleNote?: string; news?: Signal[]; newsBusy?: boolean; newsError?: string };

/** One company, opened: who decides there (by role), with emails to reveal, and what's happening. */
function CompanyDetail({ c, d, t, lang, leads, personKey, onFind, onNews, onSave, onReveal, market, credits }: {
  c: Company; d?: Detail; t: (typeof C)["en"]; lang: Lang; leads: Record<string, LeadState>; personKey: (p: Person) => string; market: Market; credits: number;
  onFind: (who: string) => void; onNews: () => void; onSave: (p: Person) => void; onReveal: (p: Person) => void;
}) {
  const [who, setWho] = useState(d?.who ?? "decision");
  return (
    <section className="flex flex-col gap-4 rounded-[20px] bg-gradient-to-b from-mint to-white to-[140px] p-5 outline outline-1 -outline-offset-1 outline-line sm:p-6">
      <div className="flex items-start gap-3.5">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-[16px] bg-white text-[22px] font-bold text-brand outline outline-1 -outline-offset-1 outline-line">{c.name[0]}</span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h2 className="display font-display text-[26px] leading-[1.15] font-medium tracking-[-0.6px] text-ink" dir="auto">{c.name}</h2>
          <span className="flex flex-wrap gap-x-2 text-[13px] text-muted">
            <a href={`https://${c.domain}`} target="_blank" rel="noreferrer" className="font-latin hover:text-ink" dir="ltr">{c.domain} ↗</a>
            <a href={`/company/${c.domain}?lang=${lang}`} data-testid="open-company" className="font-medium text-brand hover:underline">· {lang === "ar" ? "ملف الشركة كامل" : "Full company page"}</a>
            {c.industry && <span>· {c.industry}</span>}
            {c.size && <span dir="ltr">· {c.size}</span>}
            {c.linkedinUrl && <a href={c.linkedinUrl} target="_blank" rel="noreferrer" className="font-medium text-brand" dir="ltr">· LinkedIn ↗</a>}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-[16px] bg-white p-4 outline outline-1 -outline-offset-1 outline-line">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13px] text-subtle">{t.ws.to}</span>
          <span className="min-w-0 flex-1 text-[14.5px] text-ink">{t.ws.find(c.name)}</span>
          <button type="button" disabled={d?.peopleBusy} onClick={() => onFind(who)} className="flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-accent px-4 text-[13.5px] font-medium text-white hover:opacity-90 disabled:opacity-60">
            <Icon name="search" size={13} />{d?.peopleBusy ? t.searching : t.ws.findBtn}<span className="rounded-full bg-white/20 px-1.5 text-[10.5px]">{t.free}</span>
          </button>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[12.5px] text-subtle">{t.ws.whoLabel}</span>
          {Object.entries(t.ws.roles).map(([id, label]) => (
            <button key={id} type="button" onClick={() => setWho(id)} className={cx("cursor-pointer rounded-full px-3 py-1 text-[12.5px] font-medium", who === id ? "bg-ink text-white" : "bg-surface text-ink-2 hover:bg-hover")}>{label}</button>
          ))}
        </div>
        {d?.peopleBusy && <div className="h-14 animate-pulse rounded-xl bg-surface-3" />}
        {d?.peopleError && <p className="text-[13.5px] text-accent-ink">{d.peopleError}</p>}
        {d?.peopleNote && <p data-testid="charge-note" className="flex items-center gap-1.5 text-[12.5px] text-subtle"><Icon name="sparkles" size={11} className="text-accent" />{d.peopleNote}</p>}
        {d?.preview && !d.peopleBusy && (d.preview.length ? <PreviewList lang={lang} rows={d.preview} market={market} credits={credits} /> : <p className="text-[13.5px] text-muted">{t.ws.noPeople}</p>)}
        {d?.people && !d.peopleBusy && (d.people.length ? (
          <ul className="flex flex-col gap-2">{d.people.map((p) => <PersonRow key={personKey(p)} p={p} t={t} state={leads[personKey(p)]} onSave={() => onSave(p)} onReveal={() => onReveal(p)} lang={lang} />)}</ul>
        ) : <p className="text-[13.5px] text-muted">{t.ws.noPeople}</p>)}
      </div>

      <div className="flex flex-col gap-2.5">
        <div className="flex items-center gap-2">
          <span className="flex-1 text-[13px] font-semibold text-ink-2">{t.ws.happening}</span>
          {!d?.news && <button type="button" disabled={d?.newsBusy} onClick={onNews} className="flex h-8 cursor-pointer items-center gap-1.5 rounded-full bg-surface px-3 text-[12.5px] font-medium text-ink hover:bg-hover disabled:opacity-60"><Icon name="file-text" size={13} />{d?.newsBusy ? t.searching : t.ws.happeningBtn}<span className="rounded-full bg-white px-1.5 text-[10.5px] text-subtle">{t.oneCredit}</span></button>}
        </div>
        {d?.newsError && <p className="text-[13.5px] text-accent-ink">{d.newsError}</p>}
        {d?.news && (d.news.length ? <NewsList items={d.news} lang={lang} /> : <p className="text-[13.5px] text-muted">{t.ws.noNews}</p>)}
      </div>
    </section>
  );
}

/** What is happening while a search runs, step by step — not a blank skeleton. */
/** Save many people as leads at once, or take the results away as a CSV. */
function BulkBar({ t, people, leads, personKey, save }: {
  t: (typeof C)["en"]; people: Person[]; leads: Record<string, LeadState>; personKey: (p: Person) => string; save: (p: Person) => Promise<string | undefined>;
}) {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<number | null>(null);
  const unsaved = people.filter((p) => !leads[personKey(p)]?.leadId);
  const leaders = unsaved.filter((p) => p.leader);
  async function saveMany(list: Person[]) {
    setBusy(true); let n = 0;
    for (const p of list) if (await save(p)) n++;
    setBusy(false); setDone(n);
  }
  function csv() {
    const cell = (v?: string) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = [["name", "title", "company", "company domain", "linkedin", "location"], ...people.map((p) => [p.name, p.title, p.company, p.companyDomain, p.profileUrl, p.location])];
    const blob = new Blob(["\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\r\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `intro-people-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
    URL.revokeObjectURL(a.href);
  }
  const btn = "flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium disabled:opacity-50";
  return (
    <div className="flex flex-wrap items-center gap-2" data-testid="bulk-bar">
      {leaders.length > 0 && leaders.length < unsaved.length && (
        <button type="button" disabled={busy} onClick={() => void saveMany(leaders)} className={`${btn} bg-brand text-white`}>{busy ? t.bulk.saving : t.bulk.saveLeaders(leaders.length)}</button>
      )}
      {unsaved.length > 0 && (
        <button type="button" disabled={busy} data-testid="save-all" onClick={() => void saveMany(unsaved)} className={`${btn} ${leaders.length > 0 && leaders.length < unsaved.length ? "bg-white text-ink outline outline-1 -outline-offset-1 outline-line" : "bg-brand text-white"}`}>{busy ? t.bulk.saving : t.bulk.saveAll(unsaved.length)}</button>
      )}
      <button type="button" onClick={csv} className={`${btn} bg-white text-ink outline outline-1 -outline-offset-1 outline-line`}>{t.bulk.csv}</button>
      <span className="text-[12.5px] text-subtle">{done !== null ? t.bulk.done(done) : t.bulk.hint}</span>
    </div>
  );
}

function Progress({ steps, summary }: { steps: string[]; summary: string }) {
  const [at, setAt] = useState(1);
  useEffect(() => {
    const a = setTimeout(() => setAt(2), 900);
    return () => clearTimeout(a);
  }, []);
  return (
    <div className="flex flex-col items-center gap-2 rounded-[20px] bg-white px-4 pt-4 pb-2 outline outline-1 -outline-offset-1 outline-line" data-testid="search-progress">
    <Illustration kind="searching" width={220} className="-mb-2" />
    <ol aria-live="polite" className="flex w-full flex-col divide-y divide-dashed divide-line overflow-hidden [&>li]:border-x-0">
      {steps.map((s, i) => {
        const state = i < at ? "done" : i === at ? "active" : "pending";
        return (
          <li key={s} className="flex items-center gap-3 px-4 py-3.5">
            <span className={cx("flex size-8 shrink-0 items-center justify-center rounded-[10px]", state === "done" ? "bg-mint text-brand" : state === "active" ? "bg-sand text-ink" : "bg-surface text-faint")}>
              <Icon name={state === "done" ? "check" : i === 1 ? "search" : i === 2 ? "users" : "file-text"} size={14} />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className={cx("text-[14px] font-medium", state === "pending" ? "text-faint" : "text-ink")}>{s}</span>
              {i === 0 && <span className="truncate text-[12.5px] text-subtle" dir="auto">{summary}</span>}
            </span>
            {state === "active" && <span className="size-4 shrink-0 animate-spin rounded-full border-2 border-line border-t-brand" />}
          </li>
        );
      })}
    </ol>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="flex flex-col gap-1.5"><span className="text-[12.5px] font-medium text-subtle">{label}</span>{children}</label>;
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={cx("cursor-pointer rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors", on ? "bg-mint text-brand outline outline-1 -outline-offset-1 outline-brand/40" : "bg-white text-ink-2 outline outline-1 -outline-offset-1 outline-line hover:bg-surface")}>
      {children}
    </button>
  );
}

function RoleChips({ lang, role, setRole, label }: { lang: Lang; role: string; setRole: (r: string) => void; label: string }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-[12.5px] font-medium text-subtle">{label}</span>
      <div className="flex flex-wrap gap-1.5">
        {SENIORITY_OPTIONS.map((s) => <Chip key={s.id} on={role === s.id} onClick={() => setRole(role === s.id ? "" : s.id)}>{s[lang]}</Chip>)}
      </div>
    </div>
  );
}

function PersonRow({ p, t, state, onSave, onReveal, lang, why, onWhy }: {
  p: Person; t: (typeof C)["en"]; state?: LeadState; onSave: () => void; onReveal: () => void; lang: Lang;
  why?: { busy?: boolean; items?: Signal[]; error?: string }; onWhy?: () => void;
}) {
  const status = state?.status;
  return (
    <li className="flex flex-wrap items-center gap-3 rounded-[14px] bg-white p-3.5 outline outline-1 -outline-offset-1 outline-line">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-avatar text-[13px] font-semibold text-ink">{p.name[0]}</span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex flex-wrap items-center gap-2">
          <span className="text-[14.5px] font-semibold text-ink" dir="auto">{p.name}</span>
          {p.leader && <span className="rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-medium text-success-ink">{t.leader}</span>}
          {p.profileUrl && <a href={p.profileUrl} target="_blank" rel="noreferrer" className="text-[12px] font-medium text-brand hover:underline" dir="ltr">LinkedIn ↗</a>}
        </span>
        <span className="truncate text-[13px] text-muted" dir="auto">{p.title}{p.company && p.companyDomain
          ? <> · <a href={`/company/${p.companyDomain}?lang=${lang}`} className="hover:text-brand hover:underline">{p.company}</a></>
          : p.company ? ` · ${p.company}` : ""}</span>
        {p.location && <span className="text-[12px] text-subtle" dir="auto">{p.location}</span>}
        {state?.email && (
          <span className="mt-1 flex flex-wrap items-center gap-2">
            <span className="font-latin text-[13.5px] font-medium text-ink" dir="ltr">{state.email}</span>
            <span className={cx("rounded-full px-2 py-0.5 text-[11px] font-medium", status === "valid" ? "bg-success-soft text-success-ink" : "bg-sand text-ink-2")}>{t.status[status ?? "risky"]}</span>
            <button type="button" className="cursor-pointer text-[12px] text-brand" onClick={() => void navigator.clipboard?.writeText(state.email!)}>{t.copy}</button>
          </span>
        )}
        {state && !state.email && status && <span className="mt-1 text-[12.5px] text-subtle">{t.status[status]}</span>}
        {state?.error && <span className="mt-1 text-[12.5px] text-accent-ink">{state.error}</span>}
        {onWhy && p.company && (
          why?.items ? (
            <span className="mt-2 flex flex-col gap-1.5" data-testid="why-now">
              <span className="text-[12px] font-semibold text-subtle">{t.why.ask}</span>
              {why.items.length ? <NewsList items={why.items} lang={lang} /> : <span className="text-[12.5px] text-subtle">{t.why.none}</span>}
            </span>
          ) : (
            <span className="mt-1.5 flex flex-wrap items-center gap-2">
              <button type="button" disabled={why?.busy} onClick={onWhy} data-testid="ask-why-now" className="cursor-pointer text-[12.5px] font-medium text-brand hover:underline disabled:opacity-60">{why?.busy ? t.why.busy : t.why.ask}</button>
              {!why?.busy && <span className="text-[11.5px] text-subtle">{t.why.hint}</span>}
              {why?.error && <span className="text-[12px] text-accent-ink">{why.error}</span>}
            </span>
          )
        )}
      </span>
      <span className="flex gap-1.5">
        {state?.leadId ? (
          <a href={`/leads/${state.leadId}?lang=${lang}`} className="flex h-9 items-center gap-1.5 rounded-full bg-mint px-3 text-[13px] font-medium text-brand"><Icon name="check" size={14} />{t.openLead}</a>
        ) : (
          <button type="button" disabled={state?.saving} onClick={onSave} className="flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-surface px-3 text-[13px] font-medium text-ink hover:bg-hover"><Icon name="plus" size={14} />{t.save}</button>
        )}
        {!state?.email && (
          <button type="button" disabled={state?.revealing} onClick={onReveal} className="flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-brand px-3 text-[13px] font-medium text-white hover:bg-brand-2 disabled:opacity-60">
            <Icon name="mail" size={14} />{state?.revealing ? t.revealing : t.reveal}{!state?.revealing && <span className="rounded-full bg-white/20 px-1.5 text-[10.5px]">{t.oneCredit}</span>}
          </button>
        )}
      </span>
    </li>
  );
}

function NewsList({ items, lang }: { items: Signal[]; lang: Lang }) {
  return <SignalList items={items} lang={lang} />;
}
