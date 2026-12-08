import { env } from "cloudflare:workers";
import { getSessionUser } from "@/lib/auth";
import * as repo from "@/lib/db/repo";
import { devToolsEnabled } from "@/lib/env";
import { cleanDomain } from "@/lib/pending";
import { LANDING_ROWS, PREVIEW_CAPS, dayStart, ipScope, orgLocations, previewTitles, rankPreview } from "@/lib/preview";
import { isMarket } from "@/lib/search/markets";
import { accountForUser } from "@/lib/session";
import { TregProvider, type CompanyRead, type PreviewPerson } from "@/lib/sourcing/treg";
import { shareId, sharePeople } from "@/lib/share";

export const dynamic = "force-dynamic";

/**
 * POST { kind: "people", role?, describe?, market } | { kind: "company", domain }
 * → a free preview: masked people (and the company, for a domain). Works signed
 * out (the landing), capped per IP; signed in, capped per account. Never
 * charges credits.
 *
 * With `share: true` (the front-door tools) the answer is also kept as a
 * shareable page, /r/<shareId>, masked and trimmed (lib/share.ts).
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { kind?: string; role?: string; describe?: string; domain?: string; market?: string; share?: boolean; lang?: string };
  const market = isMarket(body.market) ? body.market : "SA";
  const user = await getSessionUser(request.headers).catch(() => null);
  const account = user?.email ? await accountForUser(user.id, user.email) : null;

  // What to look for.
  // A website anywhere it fits: the domain field, or a describe box holding just a URL.
  const typed = String(body.describe ?? "").trim();
  const domain = cleanDomain(String(body.domain ?? "")) ?? (typed && !typed.includes(" ") ? cleanDomain(typed) : null);
  const { titles, industry } = previewTitles(String(body.role || (domain ? "" : typed)));
  const withCompany = body.kind === "company";
  if (!domain && !titles.length) return Response.json({ error: "bad_query" }, { status: 400 });
  // A sector-specific sentence needs the semantic search: say so, the UI offers it.
  if (!domain && industry && !body.role) return Response.json({ error: "needs_search", industry }, { status: 422 });

  // Caps.
  const since = dayStart();
  const salt = (env as unknown as { BETTER_AUTH_SECRET?: string }).BETTER_AUTH_SECRET ?? "intro";
  const ip = request.headers.get("cf-connecting-ip") ?? "local";
  const scopes = account ? [`acct:${account.id}`] : [await ipScope(ip, salt), "anon"];
  const limits = account ? [PREVIEW_CAPS.account] : [PREVIEW_CAPS.ip, PREVIEW_CAPS.anon];
  for (let i = 0; i < scopes.length; i++) {
    if ((await repo.previewsSince(scopes[i], since)) >= limits[i]) {
      return Response.json({ error: account ? "preview_cap" : "signup_for_more" }, { status: 429 });
    }
  }

  const token = (env as unknown as { TREG_TOKEN?: string }).TREG_TOKEN;
  let people: PreviewPerson[] = [];
  let total = 0;
  let company: CompanyRead | null = null;
  if (!token) {
    if (!devToolsEnabled) return Response.json({ error: "unavailable" }, { status: 503 });
    // Offline development: believable rows so the flow is walkable.
    people = [["Faisal", "Al***i", "Chief Executive Officer", true], ["Noura", "Al***d", "Head of Claims", true], ["Reem", "Al***i", "Procurement Manager", false], ["Omar", "Ha***d", "Data Analyst", false]]
      .map(([f, l, t, e], i) => ({ id: `dev-${(domain ?? "q").replace(/[^a-z0-9]/g, "-")}-${i}`, firstName: String(f), lastMasked: String(l), title: String(t), company: domain ? domain.split(".")[0] : "Qimma Insurance", companyDomain: domain ?? "qimma-insurance.example", hasEmail: Boolean(e) }));
    total = people.length;
    if (domain && withCompany) company = { name: domain.split(".")[0].replace(/^\w/, (c) => c.toUpperCase()), domain, description: "Example company (offline development).", industry: "Insurance", size: "201-500", founded: 2015 };
  } else {
    const treg = new TregProvider(token);
    const key = `preview:${scopes[0]}:${domain ?? ""}:${titles.join("|")}:${withCompany ? "c" : "p"}:${market}:${since.slice(0, 10)}`;
    try {
      const [p, c] = await Promise.all([
        treg.previewPeople(domain ? { domains: [domain], titles, perPage: 50 } : { titles, orgLocations: orgLocations(market), perPage: 25 }, { maxCostUsd: 0.01, idempotencyKey: `${key}:people` }),
        domain && withCompany ? treg.identifyCompany(domain, { maxCostUsd: 0.01, idempotencyKey: `${key}:company` }).catch(() => ({ value: null, costMicro: 0 })) : Promise.resolve({ value: null, costMicro: 0 }),
      ]);
      people = p.value; total = p.total; company = c.value;
    } catch (error) {
      console.error(`[preview] failed: ${String((error as Error)?.message ?? error).slice(0, 200)}`);
      return Response.json({ error: "upstream" }, { status: 502 });
    }
  }
  await repo.recordPreview(scopes, account ? (domain ? "company" : "people") : "landing");
  const ranked = rankPreview(people);
  const shown = account ? ranked : ranked.slice(0, LANDING_ROWS);
  let share: string | undefined;
  if (body.share && (ranked.length || company)) {
    const tool = withCompany ? "company" : "people";
    const query = withCompany ? (domain ?? "") : String(body.role || typed);
    try {
      share = await shareId(tool, query, market);
      await repo.saveShared({ id: share, tool, query, market, lang: body.lang === "ar" ? "ar" : "en", data: sharePeople(ranked, total, company) });
    } catch (error) {
      share = undefined; // sharing is a bonus: the answer still goes back
      console.error(`[preview] share failed: ${String((error as Error)?.message ?? error).slice(0, 200)}`);
    }
  }
  return Response.json({ people: shown, total, company, signedIn: Boolean(account), more: Math.max(0, total - shown.length), shareId: share });
}
