import { describe, expect, it } from "vitest";
import { placesFrom, placesInCity } from "@/lib/sourcing/treg";

// One DataForSEO row as treg.google.serp.maps returns it (trimmed), and a Crawl4AI-shaped one.
const dataforseo = {
  output: {
    count: 2,
    places: [
      {
        type: "maps_search", domain: "tale.com.sa", title: "حكاية مقهى مختص ومحمصة", url: "http://tale.com.sa/",
        rating: { rating_type: "Max5", value: 4.5, votes_count: 1041 },
        address: "طريق الامير تركي بن عبدالعزيز الأول، المحمدية، الرياض 12345",
        address_info: { borough: "المحمدية", city: "الرياض", country_code: "SA" },
        place_id: "ChIJows0hcfjLj4R76rT7wthQBA", phone: "+966500293888", category: "مقهى", cid: "1171042607012489967",
        latitude: 24.7236533, longitude: 46.645624,
      },
      { type: "maps_search", title: "Roastery in Al Kharj", address_info: { city: "الخرج" }, rating: { value: 4.1, votes_count: 20 }, place_id: "x2", latitude: 24.1, longitude: 47.3 },
      { title: "", place_id: "x3" },
    ],
  },
};

describe("maps search answers", () => {
  it("reads DataForSEO rows: nested rating, url as website, maps link from place_id", () => {
    const [p] = placesFrom(dataforseo);
    expect(p).toMatchObject({
      name: "حكاية مقهى مختص ومحمصة", city: "الرياض", category: "مقهى", rating: 4.5, reviews: 1041,
      phone: "+966500293888", website: "http://tale.com.sa/", lat: 24.7236533, lng: 46.645624,
      mapsUrl: "https://www.google.com/maps/place/?q=place_id:ChIJows0hcfjLj4R76rT7wthQBA",
    });
  });

  it("reads Crawl4AI-shaped rows and skips rows without a name", () => {
    const rows = placesFrom({ output: { places: [{ name: "Sard", website: "https://sard.sa", rating: 4.6, review_count: "1,200", hours: {} }, { name: "" }] } });
    expect(rows).toEqual([expect.objectContaining({ name: "Sard", website: "https://sard.sa", rating: 4.6, reviews: 1200 })]);
  });

  it("keeps a search to the city it names, in either language", () => {
    const all = placesFrom(dataforseo);
    expect(all).toHaveLength(2);
    expect(placesInCity(all, "مقهى مختص في الرياض").map((p) => p.name)).toEqual(["حكاية مقهى مختص ومحمصة"]);
    expect(placesInCity(all, "specialty coffee in Riyadh")).toHaveLength(1);
    expect(placesInCity(all, "specialty coffee")).toHaveLength(2);
  });
});
