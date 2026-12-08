import { describe, expect, it } from "vitest";
import { isStaleBuildError, reloadOnceForStaleBuild } from "../stale-build";

const store = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }; };

describe("a page newer than the scripts the browser can load", () => {
  it("recognises failed chunk loads in Chrome, Firefox and Safari wording", () => {
    expect(isStaleBuildError(new TypeError("Failed to fetch dynamically imported module: https://intro.sa/_next/static/chunks/b1eDjWFE.js"))).toBe(true);
    expect(isStaleBuildError(new TypeError("error loading dynamically imported module"))).toBe(true);
    expect(isStaleBuildError(new TypeError("Importing a module script failed."))).toBe(true);
    expect(isStaleBuildError(Object.assign(new Error("x"), { name: "ChunkLoadError" }))).toBe(true);
    expect(isStaleBuildError(new Error("Cannot read properties of undefined"))).toBe(false);
    expect(isStaleBuildError(null)).toBe(false);
  });

  it("reloads once, and not again within the window, so a missing file cannot loop", () => {
    const s = store(); let reloads = 0; const reload = () => { reloads++; };
    const err = new TypeError("Failed to fetch dynamically imported module: x");
    expect(reloadOnceForStaleBuild(err, s, reload, 100_000)).toBe(true);
    expect(reloadOnceForStaleBuild(err, s, reload, 110_000)).toBe(false);
    expect(reloadOnceForStaleBuild(err, s, reload, 200_000)).toBe(true);
    expect(reloads).toBe(2);
  });

  it("leaves other errors to the error page", () => {
    let reloads = 0;
    expect(reloadOnceForStaleBuild(new Error("boom"), store(), () => { reloads++; })).toBe(false);
    expect(reloads).toBe(0);
  });
});
