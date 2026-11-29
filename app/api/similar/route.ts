import * as repo from "@/lib/db/repo";
import { cleanDomain } from "@/lib/pending";
import { previewGate } from "@/lib/preview-gate";
import { apiAccount } from "@/lib/search/http";
import { isMarket } from "@/lib/search/markets";
import type { SimilarCompany } from "@/lib/sourcing/treg";

export const dynamic = "force-dynamic";

/** POST { domain, market } → { companies, total }: companies like this one in the market. Free; counts as a preview. */
export async function POST(request: Request) {
  const account = await apiAccount(request);
  if (account instanceof Response) return account;
  const body = (await request.json().catch(() => ({}))) as { domain?: string; market?: string };
  const domain = cleanDomain(String(body.domain ?? ""));
  if (!domain) return Response.json({ error: "bad_query" }, { status: 400 });
  const market = isMarket(body.market) ? body.market : "SA";
  const gate = await previewGate(account);
  if (gate instanceof Response) return gate;
  let companies: SimilarCompany[] = [];
  let total = 0;
  if (!gate.treg) {
    companies = [["Marn", "marn.com"], ["Hozma", "hozma.tech"], ["LazyWait", "lazywait.com"]].map(([name, d]) => ({ name, domain: d, industry: "Software", keywords: ["restaurant point of sale", "cloud POS"] }));
    total = 3;
  } else {
    try {
      const r = await gate.treg.similarCompanies(domain, market, { maxCostUsd: 0.01, idempotencyKey: `similar:${gate.key}:${domain}:${market}` });
      companies = r.value.slice(0, 12); total = r.total;
    } catch (error) {
      console.error(`[similar] ${domain} failed: ${String((error as Error)?.message ?? error).slice(0, 200)}`);
      return Response.json({ error: "upstream" }, { status: 502 });
    }
  }
  await repo.recordPreview([gate.scope], "company");
  return Response.json({ companies, total });
}
