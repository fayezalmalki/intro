import "server-only";
import { env } from "cloudflare:workers";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { z } from "zod";
import { cleanDomain } from "./pending";
import { rankPreview } from "./preview";
import type { CompanyRead, SimilarCompany, TregProvider } from "./sourcing/treg";

/**
 * The public GTM plan for a website (/gtm/<domain>): what the company does,
 * who buys from it (segments, by Claude Haiku), its competitors in Saudi
 * Arabia, target companies per segment (lookalikes of each segment's example
 * buyers) and who decides at the top targets (masked). Every data call is a
 * free treg tool; the only paid call is one Haiku request per new domain.
 * Public pages carry companies, counts and titles only: surnames stay masked.
 */

export interface GtmSegment {
  name: string; why: string; nameAr?: string; whyAr?: string; roles: string[]; exampleDomains: string[];
  targets: SimilarCompany[]; total: number;
}
export interface GtmPerson { firstName: string; lastMasked: string; title: string; company: string; companyDomain?: string; leader: boolean }
export interface GtmPlan {
  domain: string; market: string; builtAt: string;
  company: CompanyRead | null;
  competitors: SimilarCompany[]; competitorTotal: number;
  segments: GtmSegment[];
  people: GtmPerson[];
  /** Leaders at the company itself (free preview), shown when segments are missing and for anyone selling to it. */
  teamAt: GtmPerson[]; teamTotal: number;
  /** Why a step is empty: "no_segments" (no Claude key or answer), "not_found". */
  notes: string[];
}

const LEADERS = ["owner", "founder", "c_suite", "vp", "head", "director"];

const Segments = z.object({
  segments: z.array(z.object({
    name: z.string(),
    why: z.string(),
    nameAr: z.string(),
    whyAr: z.string(),
    roles: z.array(z.string()).max(3),
    exampleDomains: z.array(z.string()).max(3),
  })).max(3),
});

const SYSTEM = `You plan go-to-market for a company selling in Saudi Arabia.
From what the company does, name up to 3 customer segments that would BUY from it.
For each: a short plain segment name (e.g. "Cloud kitchens and QSR chains"), one plain sentence on the pain it solves for them (no hype, no em dashes),
up to 3 English job titles of who decides the purchase (e.g. "Head of Operations", "CTO"),
the same name and sentence in natural Saudi-friendly Arabic (nameAr, whyAr; no English words except brand names),
and 2-3 real Saudi companies in that segment, as their website domains (e.g. "kudu.com.sa"). Only domains you are confident exist; fewer is fine.
If the description is too thin to tell, return an empty list.`;

/** Claude Haiku: who buys from this company. Null without a key or an answer. */
export async function gtmSegments(company: CompanyRead): Promise<z.infer<typeof Segments>["segments"] | null> {
  const apiKey = (env as unknown as { ANTHROPIC_API_KEY?: string }).ANTHROPIC_API_KEY;
  if (!apiKey || !(company.description || company.industry)) return null;
  try {
    const r = await new Anthropic({ apiKey }).messages.parse({
      model: "claude-haiku-5-5",
      max_tokens: 2048,
      output_config: { effort: "low", format: zodOutputFormat(Segments) },
      system: SYSTEM,
      messages: [{ role: "user", content: `Company: ${company.name} (${company.domain})\nIndustry: ${company.industry ?? "unknown"}\nSize: ${company.size ?? "unknown"}\nWhat it does: ${(company.description ?? "").slice(0, 1500)}` }],
    });
    const out = r.stop_reason === "refusal" ? null : r.parsed_output;
    return out?.segments.length ? out.segments : null;
  } catch (error) {
    console.error(`[gtm] segments failed: ${String((error as Error)?.message ?? error).slice(0, 200)}`);
    return null;
  }
}

/** Builds the plan; each step degrades on its own so one failure never empties the page. */
export async function buildPlan(treg: TregProvider, domain: string, market = "SA", now = new Date(), segmenter: typeof gtmSegments = gtmSegments): Promise<GtmPlan> {
  const day = now.toISOString().slice(0, 10);
  const opt = (step: string) => ({ maxCostUsd: 0.01, idempotencyKey: `gtm:${domain}:${market}:${day}:${step}` });
  const notes: string[] = [];
  const [company, competitors] = await Promise.all([
    treg.identifyCompany(domain, opt("company")).then((r) => r.value).catch(() => null),
    treg.similarCompanies(domain, market, opt("similar")).catch(() => ({ value: [] as SimilarCompany[], total: 0, costMicro: 0 })),
  ]);
  if (!company) notes.push("not_found");

  const raw = company ? await segmenter(company) : null;
  if (company && !raw) notes.push("no_segments");
  const segments: GtmSegment[] = await Promise.all((raw ?? []).map(async (s, i) => {
    const seeds = s.exampleDomains.map((d) => cleanDomain(d)).filter((d): d is string => Boolean(d) && d !== domain);
    let targets: SimilarCompany[] = [];
    let total = 0;
    if (seeds[0]) {
      const r = await treg.similarCompanies(seeds[0], market, opt(`seg${i}`)).catch(() => null);
      // The example buyers first, then their lookalikes.
      targets = [...seeds.map((d) => ({ name: d.split(".")[0].replace(/^\w/, (c) => c.toUpperCase()), domain: d, keywords: [] as string[] })), ...(r?.value ?? [])]
        .filter((c, j, all) => all.findIndex((x) => x.domain === c.domain) === j && c.domain !== domain).slice(0, 8);
      total = (r?.total ?? 0) + seeds.length;
    }
    return { name: s.name, why: s.why, nameAr: s.nameAr, whyAr: s.whyAr, roles: s.roles, exampleDomains: seeds, targets, total };
  }));

  const pick = ({ firstName, lastMasked, title, company: co, companyDomain, leader }: GtmPerson) => ({ firstName, lastMasked, title, company: co, companyDomain, leader });
  // Who decides at the first segment's top targets; without segments, at the
  // closest competitors (free preview, masked).
  let people: GtmPerson[] = [];
  const first = segments.find((s) => s.targets.length);
  const targetDomains = first ? first.targets.slice(0, 6).map((t) => t.domain) : competitors.value.slice(0, 6).map((c) => c.domain);
  const [atTargets, atCompany] = await Promise.all([
    targetDomains.length
      ? treg.previewPeople(first ? { domains: targetDomains, titles: first.roles, perPage: 12 } : { domains: targetDomains, seniorities: LEADERS, perPage: 24 }, opt("people")).catch(() => null)
      : null,
    company ? treg.previewPeople({ domains: [domain], seniorities: LEADERS, perPage: 10 }, opt("team")).catch(() => null) : null,
  ]);
  people = rankPreview(atTargets?.value ?? []).slice(0, 12).map(pick);
  const teamAt = rankPreview(atCompany?.value ?? []).slice(0, 6).map(pick);

  return {
    domain, market, builtAt: now.toISOString(), company,
    competitors: competitors.value.slice(0, 8), competitorTotal: competitors.total,
    segments, people, teamAt, teamTotal: atCompany?.total ?? 0, notes,
  };
}
