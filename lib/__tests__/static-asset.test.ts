import { describe, expect, it } from "vitest";
import { staticAsset } from "../../worker/static-asset";

const assets = (...statuses: number[]) => {
  let calls = 0;
  const fetcher = {
    fetch: async () => {
      const status = statuses[Math.min(calls++, statuses.length - 1)];
      return new Response(status === 200 ? "js" : null, { status, headers: status === 200 ? { "cache-control": "public, max-age=0" } : { "cache-control": "public, max-age=31536000, immutable" } });
    },
  } as unknown as Fetcher;
  return { fetcher, calls: () => calls };
};
const req = new Request("https://intro.sa/_next/static/chunks/abc.js");

describe("build files under /_next/static", () => {
  it("caches a hit for a year", async () => {
    const a = assets(200);
    const res = await staticAsset(req, a.fetcher, 1);
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toBe("public, max-age=31536000, immutable");
    expect(a.calls()).toBe(1);
  });

  it("tries a miss once more, so a file still spreading after a deploy is found", async () => {
    const a = assets(404, 200);
    const res = await staticAsset(req, a.fetcher, 1);
    expect(res.status).toBe(200);
    expect(a.calls()).toBe(2);
  });

  it("answers a real miss with a 404 the browser must not keep", async () => {
    const a = assets(404, 404);
    const res = await staticAsset(req, a.fetcher, 1);
    expect(res.status).toBe(404);
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(a.calls()).toBe(2);
  });
});
