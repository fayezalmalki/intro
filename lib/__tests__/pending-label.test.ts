import { describe, expect, it } from "vitest";
import { pendingLabel } from "@/lib/pending";

const resume = (to: string) => `/resume?to=${encodeURIComponent(to)}`;

describe("pendingLabel", () => {
  it("shows the visitor's own words for a search or request", () => {
    expect(pendingLabel(resume("/search?q=مدراء المشتريات&run=1"))).toEqual({ kind: "search", text: "مدراء المشتريات" });
  });
  it("shows the website for a company", () => {
    expect(pendingLabel(resume("/company/foodics.com?lang=ar"))).toEqual({ kind: "company", text: "foodics.com" });
  });
  it("says nothing for a plain sign-in, a broken row or another site", () => {
    expect(pendingLabel(null)).toBeNull();
    expect(pendingLabel("/leads")).toBeNull();
    expect(pendingLabel(resume("/unlock?row=garbage"))).toBeNull();
    expect(pendingLabel(resume("https://evil.example/search?q=x"))).toBeNull();
  });
});
