import { describe, expect, it } from "vitest";
import { PACKAGES, checkoutHref, packFeatures, packageById } from "../billing/packages";
import { isIntentfulNext } from "../onboarding";
import { isProtected } from "../routes";

describe("pricing packs", () => {
  it("say what the credits buy, in plain numbers", () => {
    const growth = PACKAGES.find((p) => p.id === "growth")!;
    const en = packFeatures(growth, "en");
    expect(en[0]).toBe("300 credits, valid for 3 months");
    expect(en[1]).toContain("Unlock up to 300 people");
    expect(en[2]).toContain("60 full lists");
    expect(packFeatures(growth, "ar")[2]).toContain("60");
  });

  it("claim savings that match the prices", () => {
    const unit = (id: string) => { const p = packageById(id)!; return p.sar / p.credits; };
    expect(Math.floor((1 - unit("growth") / unit("starter")) * 100)).toBe(16);
    expect(Math.floor((1 - unit("scale") / unit("starter")) * 100)).toBe(29);
  });

  it("send Buy through sign-in and onboarding to the same checkout", () => {
    const href = checkoutHref("scale", "ar");
    expect(href).toBe("/billing/checkout?package=scale&lang=ar");
    expect(isProtected("/billing/checkout")).toBe(true);
    // Onboarding keeps the checkout as the destination instead of a first search.
    expect(isIntentfulNext(href)).toBe(true);
    expect(isIntentfulNext("/billing/checkout")).toBe(false);
  });
});
