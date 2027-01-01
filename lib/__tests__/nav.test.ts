import { describe, expect, it } from "vitest";
import { NAV_PRODUCTS, productOf, withLang } from "@/lib/nav";

describe("app navigation", () => {
  it("files every screen under a product that lists it", () => {
    for (const p of NAV_PRODUCTS) {
      for (const s of p.screens) {
        const mode = new URLSearchParams(s.href.split("?")[1] ?? "").get("mode");
        const at = mode ? productOf("search", mode as "people") : productOf(s.id as "campaigns");
        expect(at).toEqual({ product: p.id, screen: s.id });
      }
    }
  });
  it("keeps Home and the account outside the products", () => {
    expect(productOf("home").product).toBeNull();
    expect(productOf("billing").product).toBeNull();
  });
  it("adds the language to links with and without a query", () => {
    expect(withLang("/leads", "ar")).toBe("/leads?lang=ar");
    expect(withLang("/search?mode=news", "en")).toBe("/search?mode=news&lang=en");
  });
});
