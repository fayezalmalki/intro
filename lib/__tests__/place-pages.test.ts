import { beforeEach, describe, expect, it } from "vitest";
import * as repo from "../db/repo";
import { reset } from "../db/testing";
import { buildPlacePage, placeBuildQueue } from "../place-pages-build";
import {
  PAGE_PLACES, PLACE_CATEGORIES, PLACE_CITIES, allPlacePages, pagePlace, placeCategory, placeCity, placePath, placeQuery, rankPlaces,
} from "../site/place-pages";
import type { Place } from "../sourcing/treg";

const riyadh = placeCity("riyadh")!, cafes = placeCategory("cafes")!;

describe("directory pages: the grid and its URLs", () => {
  it("has unique, URL-safe ids and one page per city and category", () => {
    for (const list of [PLACE_CITIES, PLACE_CATEGORIES]) {
      const ids = list.map((x) => x.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+$/);
    }
    expect(allPlacePages()).toHaveLength(PLACE_CITIES.length * PLACE_CATEGORIES.length);
    expect(placePath("riyadh", "cafes", "en")).toBe("/places/riyadh/cafes");
    expect(placePath("riyadh", "cafes", "ar")).toBe("/ar/places/riyadh/cafes");
  });

  it("searches in the page's language and names the city", () => {
    expect(placeQuery(riyadh, cafes, "en")).toBe("Cafes in Riyadh");
    expect(placeQuery(riyadh, cafes, "ar")).toBe("مقاهي في الرياض");
  });
});

describe("directory pages: ranking and what is kept", () => {
  it("ranks by rating weighted by reviews, drops duplicates, and caps the list", () => {
    const ranked = rankPlaces([
      { name: "Few reviews", rating: 4.9, reviews: 3 },
      { name: "Well loved", rating: 4.6, reviews: 2000 },
      { name: "Well loved", rating: 4.6, reviews: 2000 },
      { name: "", rating: 5 },
    ]);
    expect(ranked.map((p) => p.name)).toEqual(["Well loved", "Few reviews"]);
    const many = Array.from({ length: 40 }, (_, i): Place => ({ name: `P${i}`, rating: 4, reviews: i }));
    expect(rankPlaces(many)).toHaveLength(PAGE_PLACES);
  });

  it("stores no phone numbers or provider extras", () => {
    const kept = pagePlace({ name: "Roastery", phone: "+966500000000", placeId: "x", rating: 4.5, website: "https://r.sa" } as Place);
    expect(kept).toEqual({ name: "Roastery", rating: 4.5, website: "https://r.sa" });
  });
});

describe("directory pages: the nightly build", () => {
  beforeEach(async () => { await reset(); });

  it("builds both languages, and the queue then moves on until the page goes stale", async () => {
    const now = new Date("2026-12-21T06:00:00Z");
    const asked: string[] = [];
    const search = async (q: string): Promise<Place[]> => {
      asked.push(q);
      return Array.from({ length: 8 }, (_, i) => ({ name: `${q} ${i}`, rating: 4 + i / 10, reviews: 100 * i, city: "Riyadh", phone: "+966" }));
    };
    expect(placeBuildQueue(await repo.placePageIndex(), now, 3).map((p) => `${p.city.id}/${p.category.id}`)[0]).toBe("riyadh/cafes");

    expect(await buildPlacePage(riyadh, cafes, search, now)).toEqual({ en: 8, ar: 8 });
    expect(asked).toEqual(["Cafes in Riyadh", "مقاهي في الرياض"]);
    const en = await repo.placePage("riyadh", "cafes", "en");
    expect(en?.count).toBe(8);
    expect((en?.places[0] as Place).name).toBe("Cafes in Riyadh 7");
    expect((en?.places[0] as Place).phone).toBeUndefined();

    const index = await repo.placePageIndex();
    expect(placeBuildQueue(index, now, 1000).some((p) => p.city.id === "riyadh" && p.category.id === "cafes")).toBe(false);
    const later = new Date(now.getTime() + 31 * 86_400_000);
    expect(placeBuildQueue(index, later, 1000).some((p) => p.city.id === "riyadh" && p.category.id === "cafes")).toBe(true);
  });
});
