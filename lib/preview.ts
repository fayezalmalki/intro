import { hasArabic, toProviderTerms } from "./search/arabic";
import { MARKETS, type Market } from "./search/markets";
import { LEADERSHIP, seniorityOf } from "./sourcing/vocabulary";
import type { PreviewPerson } from "./sourcing/treg";

/**
 * Free previews: who's there (masked surname, title, company), at no cost to
 * the user and almost none to us (Apollo's free people search). Capped so it
 * stays that way. Unlocking a person is the paid step.
 */
export const PREVIEW_CAPS = { account: 25, ip: 3, anon: 300 } as const;
/** Rows shown to a logged-out visitor; the rest are behind sign-up. */
export const LANDING_ROWS = 5;

const SENIOR_FIRST = ["c_suite", "owner", "founder", "partner", "vp", "head", "director"];

/**
 * Job titles a free preview can search with, from a role or a sentence.
 * `industry` is set when the sentence names a sector — Apollo's free search
 * can't filter by industry, so those go to the paid semantic search.
 */
export function previewTitles(text: string): { titles: string[]; industry?: string } {
  const t = text.trim();
  if (!t) return { titles: [] };
  if (hasArabic(t)) {
    const p = toProviderTerms(t);
    return { titles: [...new Set(p.titles)].slice(0, 4), industry: p.industry };
  }
  // "heads of procurement at private hospitals in Riyadh" → "head of procurement".
  const role = t.toLowerCase().split(/\s+(?:at|in|for|from|with|within|across|inside)\s+/)[0]
    .replace(/^(the|all|any|some)\s+/, "")
    .replace(/\b(heads|directors|managers|chiefs|leads|officers|partners|founders|vps|engineers|recruiters)\b/g, (w) => (w === "vps" ? "vp" : w.replace(/s$/, "")))
    .replace(/[^a-z0-9&/, -]/g, " ").replace(/\s+/g, " ").trim();
  const rest = t.toLowerCase().slice(role.length);
  const industry = /\b(hospital|health|bank|insur|retail|logistic|telecom|energy|oil|gas|government|real estate|fintech|education|school|universit|restaurant|hotel)\w*/.exec(rest)?.[0];
  const titles = role.split(/\s*(?:,|\/|\bor\b|\band\b)\s*/).map((x) => x.trim()).filter((x) => x && x.split(" ").length <= 6);
  return { titles: [...new Set(titles)].slice(0, 4), industry };
}

export const orgLocations = (market: Market) => [MARKETS[market].location];

/** Leaders first, then everyone else; each row says whether they decide. */
export function rankPreview(rows: PreviewPerson[]): (PreviewPerson & { leader: boolean })[] {
  // "HR Business Partner" is a role, not a partner of the firm.
  const level = (title: string) => (/business partner/i.test(title) ? "manager" : seniorityOf(title));
  const RANK = ["cxo", "vp", "head", "director", "partner", "manager", "other"];
  return rows
    .map((p) => ({ ...p, leader: LEADERSHIP.includes(level(p.title)), r: RANK.indexOf(level(p.title)) }))
    .sort((a, b) => a.r - b.r || Number(b.hasEmail) - Number(a.hasEmail))
    .map(({ r: _r, ...p }) => p);
}

export { SENIOR_FIRST };

/** Start of today (UTC) as ISO, for daily caps. */
export const dayStart = (now = new Date()) => `${now.toISOString().slice(0, 10)}T00:00:00.000Z`;

/** A stable, private key for an IP: never stored raw. */
export async function ipScope(ip: string, salt: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt}:${ip}`));
  return `ip:${[...new Uint8Array(d)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("")}`;
}

/**
 * Where the one search box sends what was typed: a website opens the company,
 * a goal ("we sell…", «نبيع…», or a long sentence) opens Full list, anything
 * else is a people search (free preview first).
 */
export function routeQuery(text: string): { kind: "company"; domain: string } | { kind: "email"; email: string } | { kind: "understand" } | { kind: "list" } | { kind: "people" } | null {
  const t = text.trim();
  if (!t) return null;
  if (!/\s/.test(t)) {
    if (/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(t)) return { kind: "email", email: t.toLowerCase() };
    const d = t.toLowerCase().replace(/^[a-z]+:\/\//, "").replace(/^www\./, "").split(/[/?#]/)[0];
    if (/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d)) return { kind: "company", domain: d };
  }
  // A goal aimed at one company ("get hired at tabby.ai in product", «أبي وظيفة في تابي») — read it properly.
  const names = /\b[a-z0-9-]+\.(ai|com|sa|io|co|net|org|app|tech)\b/i.test(t) || /\b(at|in|for|join)\s+[A-Z][\w&.-]+/.test(t) || /(في|عند|مع)\s+\S+/.test(t);
  const aim = /\b(hired|job|join|work at|sell to|partner with|meet|reach)\b|وظيف|أتوظف|اتوظف|انضم|أشتغل|اشتغل|أبيع|نبيع|أوصل|اوصل/i.test(t);
  if (names && aim) return { kind: "understand" };
  const goal = /^(we|i|our|my)\s+(sell|offer|build|want|need|are|'re|run|help)|^(looking for|introduce|help me)|^(نبيع|نقدم|نبي|نبغى|ابغى|أبغى|أبي|ابي|عندنا|نشتغل|أدور|ادور)/i;
  if (goal.test(t) || t.split(/\s+/).length >= 9) return { kind: "list" };
  return { kind: "people" };
}

/**
 * Who a work address most likely belongs to, from the company's masked
 * people: the local part's first token against first names ("thamer@",
 * "thamer.alharbi@"), or an initial plus surname ("t.alharbi@") against the
 * visible letters of the masked surname. Null when nothing is clear.
 */
export function likelyOwner<T extends { firstName: string; lastMasked: string }>(email: string, people: T[]): T | null {
  const local = email.split("@")[0]?.toLowerCase() ?? "";
  const parts = local.split(/[._-]+/).filter(Boolean);
  if (!parts.length) return null;
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z]/g, "");
  const surnameFits = (p: T, last?: string) => {
    if (!last) return true;
    const [head = "", tail = ""] = p.lastMasked.split(/\*+/).map(norm);
    const l = norm(last);
    const bare = l.replace(/^al/, "");
    const fits = (x: string) => (!head || x.startsWith(head)) && (!tail || x.endsWith(tail));
    return Boolean(head || tail) && (fits(l) || fits(`al${bare}`) || (head.startsWith("al") && fits(`al${l}`)));
  };
  const [first, last] = parts;
  if (first.length >= 3) {
    const byFirst = people.filter((p) => norm(p.firstName) === first);
    const best = byFirst.filter((p) => surnameFits(p, last));
    if (best.length === 1) return best[0];
    if (byFirst.length === 1 && !last) return byFirst[0];
  }
  if (first.length === 1 && last) {
    const hits = people.filter((p) => norm(p.firstName).startsWith(first) && surnameFits(p, last));
    if (hits.length === 1) return hits[0];
  }
  return null;
}
