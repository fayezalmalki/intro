import { describe, expect, it } from "vitest";
import { cleanDomain, pathForStart } from "../pending";

describe("start → company page", () => {
  it("cleans a typed website", () => {
    expect(cleanDomain("https://www.Foodics.com/en?x=1")).toBe("foodics.com");
    expect(cleanDomain("tamara.co")).toBe("tamara.co");
    expect(cleanDomain("not a site")).toBeNull();
  });
  it("routes to the company page, or home when the domain is bad", () => {
    expect(pathForStart(new URLSearchParams({ to: "company", domain: "www.foodics.com", lang: "ar" }))).toBe("/company/foodics.com?lang=ar");
    expect(pathForStart(new URLSearchParams({ to: "company", domain: "hello", lang: "en" }))).toBe("/home?lang=en");
  });
});
