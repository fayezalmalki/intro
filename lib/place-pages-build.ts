import { env } from "cloudflare:workers";
import * as repo from "./db/repo";
import { cachePlaces } from "./campaigns/universe";
import { BUILD_NIGHTLY, REFRESH_DAYS, allPlacePages, pagePlace, placeQuery, rankPlaces, type PlaceCategory, type PlaceCity } from "./site/place-pages";
import { placesInCity, TregProvider, type Place } from "./sourcing/treg";

type Search = (q: string, lang: "ar" | "en") => Promise<Place[]>;

/**
 * Which pages to build tonight: never-built first, then the oldest past
 * REFRESH_DAYS, at most `limit`. A page counts as built once both languages are.
 */
export function placeBuildQueue(built: { city: string; category: string; lang: string; builtAt: string }[], now: Date, limit = BUILD_NIGHTLY) {
  const stale = new Date(now.getTime() - REFRESH_DAYS * 86_400_000).toISOString();
  const dates = new Map<string, string[]>();
  for (const b of built) dates.set(`${b.city}/${b.category}`, [...(dates.get(`${b.city}/${b.category}`) ?? []), b.builtAt]);
  return allPlacePages()
    .map((p) => {
      const d = dates.get(`${p.city.id}/${p.category.id}`) ?? [];
      // The older language decides; a missing one means never built.
      return { ...p, builtAt: d.length < 2 ? "" : d.sort()[0] };
    })
    .filter((p) => p.builtAt < stale)
    .sort((a, b) => a.builtAt.localeCompare(b.builtAt))
    .slice(0, limit);
}

/** Build one page in both languages; a failed language keeps its last build. */
export async function buildPlacePage(city: PlaceCity, category: PlaceCategory, search: Search, now = new Date()): Promise<{ en: number; ar: number }> {
  const out = { en: 0, ar: 0 };
  for (const lang of ["en", "ar"] as const) {
    const q = placeQuery(city, category, lang);
    const found = placesInCity(await search(q, lang), q);
    const places = rankPlaces(found).map(pagePlace);
    await repo.savePlacePage({ city: city.id, category: category.id, lang, places }, now.toISOString());
    // The businesses with a website join the campaign directory, as a live search does.
    if (lang === "en") await cachePlaces(found, "SA", q);
    out[lang] = places.length;
  }
  return out;
}

/** The nightly build (worker/index.ts `scheduled`). About $0.0006 a page through treg. */
export async function buildPlacePages(now = new Date(), limit = BUILD_NIGHTLY): Promise<{ pages: number; failed: number }> {
  const token = (env as unknown as { TREG_TOKEN?: string }).TREG_TOKEN;
  if (!token) return { pages: 0, failed: 0 };
  const treg = new TregProvider(token);
  const month = now.toISOString().slice(0, 7);
  const search: Search = async (q, lang) => (await treg.places(q, "SA", lang, { maxCostUsd: 0.005, idempotencyKey: `place-page:${lang}:${q.toLowerCase()}:${month}` })).value;
  const queue = placeBuildQueue(await repo.placePageIndex(), now, limit);
  let failed = 0;
  for (let i = 0; i < queue.length; i += 4) {
    await Promise.all(queue.slice(i, i + 4).map(async ({ city, category }) => {
      try {
        await buildPlacePage(city, category, search, now);
      } catch (error) {
        failed++;
        console.error(`[place-pages] ${city.id}/${category.id} failed: ${String((error as Error)?.message ?? error).slice(0, 200)}`);
      }
    }));
  }
  return { pages: queue.length, failed };
}
