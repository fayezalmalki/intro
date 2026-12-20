import { getSessionUser } from "@/lib/auth";
import { cachePlaces } from "@/lib/campaigns/universe";
import * as repo from "@/lib/db/repo";
import { publicPreviewGate } from "@/lib/preview-gate";
import { isMarket } from "@/lib/search/markets";
import { accountForUser } from "@/lib/session";
import { placesInCity, type Place } from "@/lib/sourcing/treg";

export const dynamic = "force-dynamic";

/** Shown offline in development, where there is no treg token. */
const SAMPLE: Place[] = [
  { name: "Sample Roastery", address: "Al Yasmin, Riyadh", category: "Coffee shop", rating: 4.7, reviews: 1200, lat: 24.826, lng: 46.64 },
  { name: "Sample Coffee", address: "Al Malqa, Riyadh", category: "Cafe", rating: 4.6, reviews: 860, lat: 24.81, lng: 46.61, website: "https://example.com" },
  { name: "Sample Corner", address: "Hittin, Riyadh", category: "Cafe", rating: 4.5, reviews: 410, lat: 24.76, lng: 46.6 },
];

/**
 * POST { q, market, lang } → { places }: places on Google Maps by what and
 * where ("specialty coffee in Riyadh"). A front-door tool like /api/similar:
 * public, capped per visitor and globally signed out, and against the
 * account's daily previews signed in. About $0.0003 a search through treg.
 */
export async function POST(request: Request) {
  const user = await getSessionUser(request.headers).catch(() => null);
  const account = user?.email ? await accountForUser(user.id, user.email) : null;
  const body = (await request.json().catch(() => ({}))) as { q?: string; market?: string; lang?: string };
  const q = String(body.q ?? "").trim().slice(0, 200);
  if (q.length < 2) return Response.json({ error: "bad_query" }, { status: 400 });
  const market = isMarket(body.market) ? body.market : "SA";
  const lang = body.lang === "ar" ? "ar" : "en";
  const gate = await publicPreviewGate(request, account);
  if (gate instanceof Response) return gate;
  let places: Place[] = SAMPLE;
  if (gate.treg) {
    try {
      const r = await gate.treg.places(q, market, lang, { maxCostUsd: 0.005, idempotencyKey: `places:${gate.key}:${market}:${lang}:${q.toLowerCase()}` });
      places = placesInCity(r.value, q).slice(0, 20);
      // Businesses with a website join the campaign directory (lib/campaigns).
      await cachePlaces(places, market, q);
    } catch (error) {
      console.error(`[places] ${q} failed: ${String((error as Error)?.message ?? error).slice(0, 200)}`);
      return Response.json({ error: "upstream" }, { status: 502 });
    }
  }
  await repo.recordPreview(gate.scopes, account ? "company" : "landing");
  return Response.json({ places });
}
