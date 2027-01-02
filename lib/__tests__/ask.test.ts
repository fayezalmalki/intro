import { describe, expect, it } from "vitest";
import { routeAsk } from "@/lib/site/ask";
import { EXAMPLES } from "@/lib/site/examples";
import { previewTitles } from "@/lib/preview";
import { PLACE_CATEGORIES, PLACE_CITIES, placeQuery } from "@/lib/site/place-pages";

describe("the front door's one search box", () => {
  it("sends every ready example to the tool it was written for, in both languages", () => {
    const expected = { places: "places", people: "people", company: "company" } as const;
    const wrong = EXAMPLES.filter((e) => e.tool in expected).flatMap((e) =>
      (["en", "ar"] as const)
        .filter((l) => routeAsk(e.q[l]).tool !== expected[e.tool as keyof typeof expected])
        .map((l) => `${e.q[l]} → ${routeAsk(e.q[l]).tool}, not ${e.tool}`));
    expect(wrong).toEqual([]);
  });

  it("has exactly 100 examples, and a job title to search with for every role in both languages", () => {
    expect(EXAMPLES).toHaveLength(100);
    const empty = EXAMPLES.filter((e) => e.tool === "people").flatMap((e) => [e.q.en, e.q.ar]).filter((q) => !previewTitles(q).titles.length);
    expect(empty).toEqual([]);
  });

  it("reads a job by its full Arabic name, and leaves company searches alone", () => {
    expect(previewTitles("الرئيس التنفيذي").titles).toEqual(["Chief Executive Officer"]);
    expect(previewTitles("مدير التوظيف").titles).toEqual(["Talent Acquisition"]);
    expect(previewTitles("المدير التجاري").titles).toEqual(["Commercial"]);
    expect(previewTitles("مدير الشؤون القانونية").titles).toEqual(["Legal"]);
    expect(previewTitles("شركات الأمن السيبراني").titles).toEqual([]);
  });

  it("knows every directory category as a place", () => {
    const wrong = PLACE_CATEGORIES.flatMap((c) => (["en", "ar"] as const).map((l) => placeQuery(PLACE_CITIES[0], c, l))).filter((q) => routeAsk(q).tool !== "places");
    expect(wrong).toEqual([]);
  });

  it("reads a website however it is typed", () => {
    for (const q of ["foodics.com", "https://www.Foodics.com/en", "lean.sa"]) expect(routeAsk(q).tool).toBe("company");
    expect(routeAsk("https://www.Foodics.com/en")).toEqual({ tool: "company", domain: "foodics.com" });
  });

  it("puts the role first when a line has both a role and a place", () => {
    expect(routeAsk("Owners of cafés in Riyadh").tool).toBe("people");
    expect(routeAsk("مدراء المشتريات في الفنادق").tool).toBe("people");
  });

  it("does not guess at a sector or a goal", () => {
    for (const q of ["Fintech companies in Riyadh", "شركات الخدمات اللوجستية", "We sell fleet software", "شركات التأمين في السعودية"]) expect(routeAsk(q).tool).toBe("wide");
  });
});
