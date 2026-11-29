import { describe, expect, it } from "vitest";
import { isResumable, pathForStart } from "../pending";
import { packRow, unpackRow } from "../unlock-row";

describe("unlock clicked before sign-in", () => {
  const row = { id: "apollo_123abc", firstName: "سارة", lastMasked: "Al***i", title: "Head of Claims", company: "Nakhla", companyDomain: "nakhla.sa", market: "SA" };
  it("packs a previewed person into a URL-safe string and back", () => {
    const packed = packRow(row);
    expect(packed).toMatch(/^[A-Za-z0-9_-]+$/);
    expect(unpackRow(packed)).toEqual(row);
  });
  it("refuses tampered or malformed rows", () => {
    expect(unpackRow("not-base64!")).toBeNull();
    expect(unpackRow(packRow({ ...row, id: "../../etc" }))).toBeNull();
    expect(unpackRow(packRow({ ...row, firstName: "" }))).toBeNull();
  });
  it("routes /start?to=unlock to the arrival page, and lets sign-in resume there", () => {
    const packed = packRow(row);
    const path = pathForStart(new URLSearchParams({ lang: "ar", to: "unlock", row: packed }));
    expect(path).toBe(`/unlock?lang=ar&row=${packed}`);
    expect(isResumable(path)).toBe(true);
    expect(pathForStart(new URLSearchParams({ lang: "en", to: "unlock", row: "x" }))).toBe("/home?lang=en");
  });
});
