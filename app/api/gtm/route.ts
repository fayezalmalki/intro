import { env } from "cloudflare:workers";
import { getSessionUser } from "@/lib/auth";
import * as repo from "@/lib/db/repo";
import { devToolsEnabled } from "@/lib/env";
import { buildPlan, type GtmPlan } from "@/lib/gtm";
import { cleanDomain } from "@/lib/pending";
import { PREVIEW_CAPS, dayStart, ipScope } from "@/lib/preview";
import { isMarket } from "@/lib/search/markets";
import { accountForUser } from "@/lib/session";
import { TregProvider } from "@/lib/sourcing/treg";

export const dynamic = "force-dynamic";

const TTL_HOURS = 24 * 7;
const gtmKey = (domain: string, market: string) => `gtm:v3:${domain}:${market}`;

/**
 * POST { domain, market } → { plan }. Public. A plan already built is served
 * from cache to anyone; building a new one counts as a preview (3 a day per
 * visitor, 300 a day for all visitors, 25 a day per account).
 */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { domain?: string; market?: string };
  const domain = cleanDomain(String(body.domain ?? ""));
  if (!domain) return Response.json({ error: "bad_query" }, { status: 400 });
  const market = isMarket(body.market) ? body.market : "SA";

  const cached = (await repo.getCached(gtmKey(domain, market)))?.[0] as GtmPlan | undefined;
  if (cached) return Response.json({ plan: cached, cached: true });

  const user = await getSessionUser(request.headers).catch(() => null);
  const account = user?.email ? await accountForUser(user.id, user.email) : null;
  const salt = (env as unknown as { BETTER_AUTH_SECRET?: string }).BETTER_AUTH_SECRET ?? "intro";
  const scopes = account ? [`acct:${account.id}`] : [await ipScope(request.headers.get("cf-connecting-ip") ?? "local", salt), "anon"];
  const limits = account ? [PREVIEW_CAPS.account] : [PREVIEW_CAPS.ip, PREVIEW_CAPS.anon];
  for (let i = 0; i < scopes.length; i++) {
    if ((await repo.previewsSince(scopes[i], dayStart())) >= limits[i]) return Response.json({ error: account ? "preview_cap" : "signup_for_more" }, { status: 429 });
  }

  const token = (env as unknown as { TREG_TOKEN?: string }).TREG_TOKEN;
  let plan: GtmPlan;
  if (!token) {
    if (!devToolsEnabled) return Response.json({ error: "unavailable" }, { status: 503 });
    plan = samplePlan(domain, market);
  } else {
    plan = await buildPlan(new TregProvider(token), domain, market);
  }
  await repo.recordPreview(scopes, account ? "company" : "landing");
  // A plan without segments is rebuilt sooner, so it fills in once Claude answers.
  if (plan.company) await repo.putCached(gtmKey(domain, market), "gtm", [plan], 0, plan.segments.length ? TTL_HOURS : 12);
  return Response.json({ plan, cached: false });
}

/** Offline development: a believable plan so the page is walkable. */
function samplePlan(domain: string, market: string): GtmPlan {
  const co = (name: string, d: string, k: string[]) => ({ name, domain: d, keywords: k });
  return {
    domain, market, builtAt: new Date().toISOString(), notes: [],
    company: { name: domain.split(".")[0].replace(/^\w/, (c) => c.toUpperCase()), domain, description: "Restaurant point of sale and payments for the region.", industry: "Software", size: "501-1000", founded: 2014 },
    competitors: [co("Marn", "marn.com", ["restaurant POS"]), co("Hozma", "hozma.tech", ["cloud POS"]), co("LazyWait", "lazywait.com", ["retail POS"])], competitorTotal: 582,
    // Any site but foodics.com walks the no-segments fallback.
    segments: domain !== "foodics.com" ? [] : [
      { name: "Cloud kitchens and QSR chains", why: "Order errors across branches cost them sales at peak hours.", nameAr: "المطابخ السحابية وسلاسل الوجبات السريعة", whyAr: "أخطاء الطلبات بين الفروع تخسّرهم مبيعات وقت الذروة", roles: ["CTO", "Head of Operations"], exampleDomains: ["kudu.com.sa"], targets: [co("Kudu", "kudu.com.sa", ["fast food", "restaurants"]), co("Herfy", "herfy.com", ["quick service"]), co("Albaik", "albaik.com", ["restaurants"])], total: 1400 },
      { name: "Cafés and specialty coffee", why: "Long queues at peak hours lose them walk-in customers.", nameAr: "المقاهي والقهوة المختصة", whyAr: "الطوابير الطويلة وقت الذروة تطفّش الزبائن", roles: ["Founder", "Operations Manager"], exampleDomains: ["barns.com.sa"], targets: [co("Barn's", "barns.com.sa", ["coffee"]), co("Half Million", "halfmillion.com", ["coffee"])], total: 1100 },
    ],
    teamAt: [{ firstName: "Hosam", lastMasked: "Al***e", title: "CEO", company: "Foodics", companyDomain: domain, leader: true }], teamTotal: 716,
    people: [{ firstName: "Abdullah", lastMasked: "Al***i", title: "CTO", company: "Kudu", companyDomain: "kudu.com.sa", leader: true }, { firstName: "Saud", lastMasked: "Al***n", title: "COO", company: "Herfy", companyDomain: "herfy.com", leader: true }, { firstName: "Rami", lastMasked: "Kh***l", title: "Head of Operations", company: "Albaik", companyDomain: "albaik.com", leader: true }],
  };
}
