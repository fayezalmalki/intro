import { beforeEach, describe, expect, it, vi } from "vitest";
import { reset, testDb } from "@/lib/db/testing";
import { previewLog } from "@/lib/db/schema";
import { PREVIEW_CAPS } from "@/lib/preview";
import * as repo from "@/lib/db/repo";

/**
 * "Companies like this" is a front-door tool: it runs signed out, under the
 * same daily caps as the landing preview — per visitor (hashed IP) and for
 * all visitors together. Signing in is not mocked away; there is simply no
 * session cookie. With no TREG_TOKEN in the test pool the route answers with
 * its development sample, so these test the gate, not treg.
 */
vi.mock("@/lib/auth", () => ({ getSessionUser: vi.fn(async () => null) }));

const post = async (ip: string, domain = "foodics.com", extra: Record<string, unknown> = {}) => {
  const { POST } = await import("../route");
  const res = await POST(new Request("http://localhost/api/similar", {
    method: "POST",
    headers: { "content-type": "application/json", "cf-connecting-ip": ip },
    body: JSON.stringify({ domain, market: "SA", ...extra }),
  }));
  return { status: res.status, body: (await res.json()) as { companies?: unknown[]; error?: string; shareId?: string } };
};

describe("POST /api/similar, signed out", () => {
  beforeEach(async () => { await reset(); });

  it("answers without an account, up to the per-visitor cap, then asks for sign-up", async () => {
    for (let i = 0; i < PREVIEW_CAPS.ip; i++) {
      const r = await post("10.0.0.1");
      expect(r.status).toBe(200);
      expect(r.body.companies?.length).toBeGreaterThan(0);
    }
    expect(await post("10.0.0.1")).toEqual({ status: 429, body: { error: "signup_for_more" } });
    // Another visitor still has their own runs.
    expect((await post("10.0.0.2")).status).toBe(200);
  });

  it("records each run against the visitor and the shared anonymous pool, never the raw IP", async () => {
    await post("10.0.0.3");
    const rows = await (await testDb()).select().from(previewLog);
    expect(rows).toHaveLength(2);
    expect(rows.map((r) => r.scope)).toEqual(expect.arrayContaining(["anon", expect.stringMatching(/^ip:[0-9a-f]+$/)]));
    expect(rows.every((r) => !r.scope.includes("10.0.0.3"))).toBe(true);
    expect(rows.every((r) => r.kind === "landing")).toBe(true);
  });

  it("stops every visitor once the shared daily pool is used up", async () => {
    const db = await testDb();
    // D1 allows 100 bound parameters per statement and each row binds 4, so fill the pool 20 rows at a time.
    for (let i = 0; i < PREVIEW_CAPS.anon; i += 20) {
      await db.insert(previewLog).values(Array.from({ length: Math.min(20, PREVIEW_CAPS.anon - i) }, () => ({ scope: "anon", kind: "landing" as const })));
    }
    expect(await post("10.0.0.4")).toEqual({ status: 429, body: { error: "signup_for_more" } });
  });

  it("refuses something that is not a website before spending a run", async () => {
    expect((await post("10.0.0.5", "not a website")).status).toBe(400);
    expect(await (await testDb()).select().from(previewLog)).toHaveLength(0);
  });

  it("keeps the answer as a shareable page when the front door asks for it, and not otherwise", async () => {
    const plain = await post("10.0.0.6");
    expect(plain.body.shareId).toBeUndefined();
    const shared = await post("10.0.0.6", "foodics.com", { share: true, lang: "ar" });
    expect(shared.body.shareId).toMatch(/^[0-9a-f]{12}$/);
    const row = await repo.getShared(shared.body.shareId!, { count: false });
    expect(row).toMatchObject({ tool: "similar", query: "foodics.com", market: "SA", lang: "ar" });
  });
});
