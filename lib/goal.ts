import { hasArabic, toProviderTerms } from "./search/arabic";

export type GoalKind = "job" | "sell" | "partner" | "invest" | "other";
export interface Goal { goal: GoalKind; domain?: string; titles: string[]; by: "rules" | "claude" }

/** Team words → the title fragment people search matches on. */
const FUNCTIONS: [RegExp, string][] = [
  [/\bproduct\b|المنتج|منتج/, "product"],
  [/\bengineer|\bdeveloper|\bsoftware\b|هندس|مطور|برمج/, "engineering"],
  [/\bdesign|تصميم|مصمم/, "design"],
  [/\bmarketing\b|تسويق/, "marketing"],
  [/\bsales\b|مبيعات/, "sales"],
  [/\bfinance\b|\bcfo\b|مالي|المالية/, "finance"],
  [/\boperations?\b|عمليات/, "operations"],
  [/\bdata\b|\banalytics\b|بيانات/, "data"],
  [/\bhr\b|\bhuman resources\b|\bpeople\b|\btalent\b|موارد بشرية|توظيف/, "talent"],
  [/\blegal\b|قانون/, "legal"],
  [/\bpartnerships?\b|شراكات/, "partnerships"],
  [/\bprocurement\b|مشتريات/, "procurement"],
  [/\bcustomer (success|experience|service)\b|خدمة العملاء|تجربة العميل/, "customer"],
  [/\bcompliance\b|\brisk\b|امتثال|مخاطر/, "compliance"],
];

const GOALS: [RegExp, GoalKind][] = [
  [/\b(hired|hire me|job|role|join|work (at|for)|career|apply)\b|وظيف|أتوظف|اتوظف|انضم|أشتغل|اشتغل/, "job"],
  [/\b(sell|customers?|clients?|leads?)\b|نبيع|أبيع|عملاء/, "sell"],
  [/\bpartner(s|ship)?\b|شراك|شريك/, "partner"],
  [/\b(invest|investors?|raise|funding)\b|مستثمر|استثمار|تمويل/, "invest"],
];

/** Rules-only reading of a goal line: free and instant; Claude fills gaps (lib/understand.ts). */
export function goalFromRules(text: string): Goal {
  const t = text.toLowerCase();
  const domain = /\b([a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:ai|com|sa|io|co|net|org|app|tech|me)(?:\.[a-z]{2})?)\b/.exec(t)?.[1];
  const titles = [...new Set(FUNCTIONS.filter(([rx]) => rx.test(t)).map(([, title]) => title))];
  const arabicTitles = hasArabic(text) ? toProviderTerms(text).titles : [];
  return {
    goal: GOALS.find(([rx]) => rx.test(t))?.[1] ?? "other",
    domain,
    titles: [...new Set([...titles, ...arabicTitles])].slice(0, 4),
    by: "rules",
  };
}

const FREE_MAIL = /@(gmail|googlemail|hotmail|outlook|live|msn|yahoo|ymail|icloud|me|mac|aol|proton|protonmail|pm|gmx|mail|yandex|zoho)\.[a-z.]+$/i;

/** A work address we may look up; personal mailboxes are refused (people, not companies). */
export function isWorkEmail(email: string): boolean {
  const e = email.trim().toLowerCase();
  return /^[^\s@]+@[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(e) && !FREE_MAIL.test(e);
}

/** Provider seniority → the same band for "people at the same level" (Apollo seniorities). */
export function sameLevel(seniority?: string, title = ""): string[] {
  const s = (seniority ?? "").toLowerCase();
  if (/owner|founder|c_?level|c_suite|cxo|chief|executive/.test(s) || /\bchief\b|\bc[a-z]o\b|founder/i.test(title)) return ["c_suite", "founder", "owner"];
  if (/vp|vice/.test(s) || /\bvp\b|vice president/i.test(title)) return ["vp"];
  if (/head/.test(s) || /\bhead\b/i.test(title)) return ["head"];
  if (/director/.test(s) || /director/i.test(title)) return ["director"];
  if (/manager|lead/.test(s) || /manager|lead/i.test(title)) return ["manager"];
  if (/senior/.test(s) || /senior/i.test(title)) return ["senior"];
  return ["entry", "senior"];
}
