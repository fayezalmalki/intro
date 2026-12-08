import { hasArabic } from "./search/arabic";
import { maskSurname, type CompanyRead, type SimilarCompany } from "./sourcing/treg";

/**
 * Shareable answers from the front-door tools (/r/<id>).
 *
 * What is kept is what a signed-out visitor sees, and less: at most
 * SHARE_ROWS people, first name and masked surname only, no provider ids, no
 * contact data. The page is shareable but never indexed (lib/seo.ts: no
 * personal names on indexable pages), and its social image carries roles,
 * companies and counts only.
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
