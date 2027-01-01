import { describe, expect, it } from "vitest";
import { isProtected, pageLang } from "../routes";

describe("isProtected", () => {
  it("leaves the landing open", () => {
    // "/" is the public pitch. It was briefly protected, which sent every
    // first-time visitor to a sign-in wall instead of the product's case for
    // itself — and, before that, threw a 500 because the page resolved a
    // session it could not have.
    expect(isProtected("/")).toBe(false);
  });

  it("protects intake", () => {
    // A request belongs to an account the moment it is created.
    expect(isProtected("/new")).toBe(true);
    expect(isProtected("/home")).toBe(true);
    expect(isProtected("/search")).toBe(true);
    expect(isProtected("/leads")).toBe(true);
  });

  it("protects the requester and account-manager areas", () => {
    expect(isProtected("/requests")).toBe(true);
    expect(isProtected("/requests/abc")).toBe(true);
    expect(isProtected("/am")).toBe(true);
    expect(isProtected("/am/requests/abc/pipeline")).toBe(true);
  });

  it("leaves the sign-in page open", () => {
    // If "/" were matched as a prefix this would be true, and every redirect
    // to /login would bounce straight back to /login.
    expect(isProtected("/login")).toBe(false);
  });

  it("leaves sign-out open, so a stale session can always be cleared", () => {
    expect(isProtected("/signout")).toBe(false);
  });
});

describe("pageLang", () => {
  it("marks English-first public pages English and their Arabic twins Arabic", () => {
    expect(pageLang("/")).toBe("en");
    expect(pageLang("/ar")).toBe("ar");
    expect(pageLang("/pricing")).toBe("en");
    expect(pageLang("/ar/pricing")).toBe("ar");
    expect(pageLang("/places/riyadh/cafes")).toBe("en");
    expect(pageLang("/ar/places/riyadh/cafes")).toBe("ar");
    expect(pageLang("/gtm/foodics.com")).toBe("en");
  });

  it("lets ?lang= decide, and keeps everything else Arabic", () => {
    expect(pageLang("/gtm", "?lang=ar")).toBe("ar");
    expect(pageLang("/privacy")).toBe("ar");
    expect(pageLang("/privacy", "?lang=en")).toBe("en");
    expect(pageLang("/home")).toBe("ar");
    expect(pageLang("/login")).toBe("ar");
    expect(pageLang("/arabic-thing")).toBe("ar");
    expect(pageLang("/pricingx")).toBe("ar");
  });
});
