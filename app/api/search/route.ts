import * as repo from "@/lib/db/repo";
import { apiAccount, apiError } from "@/lib/search/http";
import { isMarket } from "@/lib/search/markets";
import { findPerson, searchCompanies, searchNews, searchPeople, summarize, type Outcome } from "@/lib/search/service";

export const dynamic = "force-dynamic";

/**
 * POST { kind, market, ...fields } → { results }.
 *   companies: sector | keywords | name (+ cities, sizes: city ids and size bands)
 *   people:    companyDomain + title | describe (+ keywords)
 *   person:    fullName (+ company)
 *   news:      company | topic
 */
export async function POST(request: Request) {
  const account = await apiAccount(request);
  if (account instanceof Response) return account;
  const raw = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const body = raw as Record<string, string>;
  const market = isMarket(body.market) ? body.market : "SA";
  const trail: Outcome[] = [];
  try {
    switch (body.kind) {
      case "companies":
        return withBalance(account.id, trail, await searchCompanies(account.id, { sector: body.sector, keywords: body.keywords, name: body.name, market, cities: list(raw.cities), sizes: list(raw.sizes) }, trail));
      case "people":
        return withBalance(account.id, trail, await searchPeople(account.id, { companyDomain: body.companyDomain, title: body.title, keywords: body.keywords, describe: body.describe, market }, trail));
      case "person":
        return withBalance(account.id, trail, await findPerson(account.id, { fullName: body.fullName, company: body.company, market }, trail));
      case "news":
        return withBalance(account.id, trail, await searchNews(account.id, { company: body.company, domain: body.domain, topic: body.topic, market }, trail));
      default:
        return Response.json({ error: "bad_query" }, { status: 400 });
    }
  } catch (error) {
    return apiError(error);
  }
}

/** A string array from the body, or nothing. */
const list = (v: unknown): string[] | undefined => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, 12) : undefined);

/** Every search costs a credit, so every answer carries the new balance. */
async function withBalance(accountId: string, trail: Outcome[], results: unknown) {
  return Response.json({ results, balance: await repo.creditBalance(accountId), ...summarize(trail) });
}
