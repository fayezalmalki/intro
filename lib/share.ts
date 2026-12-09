import { hasArabic } from "./search/arabic";
import { maskSurname, type CompanyRead, type SimilarCompany } from "./sourcing/treg";

/**
 * Shareable answers from the front-door tools (/r/<id>).
 *
 * What is kept is what a signed-out visitor sees, and less: at most
 * SHARE_ROWS people, first name and masked surname only, no provider ids, no
 * contact data. Its social image carries roles, companies and counts only.
 *
 * Who sees a result beyond its link (listable, indexable) follows lib/seo.ts:
 * no personal names on any page search engines can index.
 */

export type ShareTool = "people" | "company" | "similar";
export const SHARE_TOOLS: ShareTool[] = ["people", "company", "similar"];
export const SHARE_ROWS = 6;

export interface SharedPerson { firstName: string; lastMasked: string; title: string; company: string; leader: boolean; hasEmail: boolean }
export interface SharedPeople { people: SharedPerson[]; total: number; company?: CompanyRead | null }
export interface SharedSimilar { companies: SimilarCompany[]; total: number }
export type SharedData = SharedPeople | SharedSimilar;

export interface SharedResult {
  id: string; tool: ShareTool; query: string; market: string; lang: "ar" | "en"; data: SharedData; views: number; updatedAt: string;
}

/** The same question (tool, input, market) always has the same link. */
export function normaliseQuery(query: string): string {
  return query.trim().toLowerCase().replace(/\s+/g, " ").slice(0, 120);
}

export async function shareId(tool: ShareTool, query: string, market: string): Promise<string> {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${tool}|${normaliseQuery(query)}|${market}`));
  return [...new Uint8Array(d)].slice(0, 6).map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Strips a preview down to what may be shared. */
export function sharePeople(rows: { firstName: string; lastMasked: string; title: string; company: string; leader?: boolean; hasEmail: boolean }[], total: number, company?: CompanyRead | null): SharedPeople {
  return {
    people: rows.slice(0, SHARE_ROWS).map((p) => ({ firstName: p.firstName, lastMasked: maskSurname(p.lastMasked), title: p.title, company: p.company, leader: Boolean(p.leader), hasEmail: p.hasEmail })),
    total,
    company: company ?? null,
  };
}

export function shareSimilar(companies: SimilarCompany[], total: number): SharedSimilar {
  return { companies: companies.slice(0, 12), total };
}

export const sharePath = (id: string) => `/r/${id}`;
export const isShareId = (id: string) => /^[0-9a-f]{12}$/.test(id);

/**
 * The Latin part of a name, for the social card (its font has no Arabic).
 * Bilingual names keep their English half: "نادي الهلال - Al-Hilal Club" and
 * "RUA AlHaram | رؤى الحرم" give "Al-Hilal Club" and "RUA AlHaram". Hyphens
 * inside a word ("Al-Hilal") are not separators. Arabic-only gives undefined.
 */
export function latinPart(s: string | undefined): string | undefined {
  if (!s) return undefined;
  if (!hasArabic(s)) return s.trim() || undefined;
  const kept = s
    .replace(/[(（][^)）]*[)）]/g, (m) => (hasArabic(m) ? " | " : m))
    .split(/\s+[-–—]\s+|\s*[|·/،,]\s*|\s*[–—]\s*/)
    .map((x) => x.trim())
    .filter((x) => x && !hasArabic(x) && /[A-Za-z0-9]/.test(x));
  return kept.length ? kept.join(" ") : undefined;
}

/** At least this many found before a result is listed anywhere but its own link. */
export const LIST_MIN = 3;

const DOMAIN = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/;
/** A people question that reads as a job title, so a typed person's name is never listed. */
const TITLE_WORD = /\b(head|director|manager|chief|officer|president|vp|lead|leader|founder|partner|owner|specialist|engineer|analyst|consultant|executive|coordinator|supervisor|buyer|recruiter|accountant|controller|architect|designer|ceo|cto|cfo|coo|cmo|cio|ciso|chro|gm)\b|(مدير|مديرة|رئيس|رئيسة|مسؤول|مسؤولة|مؤسس|شريك|أخصائي|اخصائي|مهندس|محلل|مستشار|منسق|مشرف|محاسب|مصمم|قائد)/i;

/**
 * May this result be listed beyond its own link: in "Recently found" on the
 * front door and, for lookalikes, in the sitemap. The question must be a
 * company website or a job title (never a free phrase that could be a
 * person's name), and the answer must hold enough to be worth a visit.
 */
export function isListable(r: Pick<SharedResult, "tool" | "query" | "data">): boolean {
  const q = normaliseQuery(r.query);
  if (r.tool === "similar") {
    const d = r.data as SharedSimilar;
    return DOMAIN.test(q) && d.companies.length >= LIST_MIN;
  }
  const d = r.data as SharedPeople;
  if (d.people.length < LIST_MIN) return false;
  if (r.tool === "company") return DOMAIN.test(q);
  return TITLE_WORD.test(q) && q.split(" ").length <= 6;
}

/**
 * May search engines index it. Only lookalikes: they name companies, never
 * people. A people answer carries first names, masked or not, so it stays
 * shareable and followed but out of the index.
 */
export function isIndexable(r: Pick<SharedResult, "tool" | "query" | "data">): boolean {
  return r.tool === "similar" && isListable(r);
}
