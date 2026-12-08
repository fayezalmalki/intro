import { getSessionUser } from "@/lib/auth";
import * as repo from "@/lib/db/repo";
import { cleanDomain } from "@/lib/pending";
import { publicPreviewGate } from "@/lib/preview-gate";
import { isMarket } from "@/lib/search/markets";
import { accountForUser } from "@/lib/session";
import type { SimilarCompany } from "@/lib/sourcing/treg";
import { shareId, shareSimilar } from "@/lib/share";

export const dynamic = "force-dynamic";

/**
 * POST { domain, market } → { companies, total }: companies like this one in
 * the market. Free (leadsforge's lookalike preview), so it is public: signed
 * out it is a front-door tool capped per visitor and globally; signed in it
 * counts against the account's daily previews. With `share: true` the answer
 * is also kept as a shareable page, /r/<shareId>.
 */
export async function POST(request: Request) {
  const user = await getSessionUser(request.headers).catch(() => null);
  const account = user?.email ? await accountForUser(user.id, user.email) : null;
  const body = (await request.json().catch(() => ({}))) as { domain?: string; market?: string; share?: boolean; lang?: string };
  const domain = cleanDomain(String(body.domain ?? ""));
  if (!domain) return Response.json({ error: "bad_query" }, { status: 400 });
  const market = isMarket(body.market) ? body.market : "SA";
  const gate = await publicPreviewGate(request, account);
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
  await repo.recordPreview(gate.scopes, account ? "company" : "landing");
  let share: string | undefined;
  if (body.share && companies.length) {
    try {
      share = await shareId("similar", domain, market);
      await repo.saveShared({ id: share, tool: "similar", query: domain, market, lang: body.lang === "ar" ? "ar" : "en", data: shareSimilar(companies, total) });
    } catch (error) {
      share = undefined;
      console.error(`[similar] share failed: ${String((error as Error)?.message ?? error).slice(0, 200)}`);
    }
  }
  return Response.json({ companies, total, shareId: share });
}
