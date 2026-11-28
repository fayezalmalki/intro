import * as repo from "@/lib/db/repo";
import { apiAccount, apiError } from "@/lib/search/http";
import { isMarket } from "@/lib/search/markets";
import { findPerson, searchCompanies, searchNews, companyProfile, searchPeople, summarize, type Outcome } from "@/lib/search/service";

export const dynamic = "force-dynamic";

/**
 * POST { kind, market, ...fields } → { results }.
 *   companies: sector | keywords | name
 *   people:    companyDomain + title | describe (+ keywords)
 *   person:    fullName (+ company)
 *   news:      company | topic
 */
export async function POST(request: Request) {
  const account = await apiAccount(request);
  if (account instanceof Response) return account;
  const body = (await request.json().catch(() => ({}))) as Record<string, string>;
  const market = isMarket(body.market) ? body.market : "SA";
  const trail: Outcome[] = [];
  try {
    switch (body.kind) {
      case "companies":
        return withBalance(account.id, trail, await searchCompanies(account.id, { sector: body.sector, keywords: body.keywords, name: body.name, market }, trail));
      case "people":
        return withBalance(account.id, trail, await searchPeople(account.id, { companyDomain: body.companyDomain, title: body.title, keywords: body.keywords, describe: body.describe, market }, trail));
      case "person":
        return withBalance(account.id, trail, await findPerson(account.id, { fullName: body.fullName, company: body.company, market }, trail));
      case "company":
        return withBalance(account.id, trail, await companyProfile(account.id, { domain: body.domain, market }, trail));
      case "news":
        return withBalance(account.id, trail, await searchNews(account.id, { company: body.company, domain: body.domain, topic: body.topic, market }, trail));
      default:
        return Response.json({ error: "bad_query" }, { status: 400 });
    }
  } catch (error) {
    return apiError(error);
  }
}

/** Every search costs a credit, so every answer carries the new balance. */
async function withBalance(accountId: string, trail: Outcome[], results: unknown) {
  return Response.json({ results, balance: await repo.creditBalance(accountId), ...summarize(trail) });
}
