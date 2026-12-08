import { beforeEach, describe, expect, it } from "vitest";
import * as repo from "../db/repo";
import { reset, testDb } from "../db/testing";
import type { Database } from "../db";
import { SHARE_ROWS, isShareId, latinPart, normaliseQuery, shareId, sharePeople, type SharedPeople } from "../share";

describe("shared results: what is kept and under which link", () => {
  it("gives the same question the same link, whatever the spacing or case", async () => {
    const a = await shareId("people", "Head of  Procurement ", "SA");
    expect(a).toBe(await shareId("people", "head of procurement", "SA"));
    expect(isShareId(a)).toBe(true);
    expect(a).not.toBe(await shareId("people", "head of procurement", "AE"));
    expect(a).not.toBe(await shareId("similar", "head of procurement", "SA"));
    expect(normaliseQuery("  A   B ")).toBe("a b");
  });

  it("keeps only what a signed-out visitor sees: no provider id, no email, a few rows", () => {
    const row = (i: number) => ({ id: `apollo-${i}`, firstName: "Noura", lastMasked: "Al***d", title: "Head of Claims", company: "Qimma", companyDomain: "qimma.sa", hasEmail: true, leader: true, email: "n@qimma.sa" });
    const shared = sharePeople(Array.from({ length: 20 }, (_, i) => row(i)), 140);
    expect(shared.people).toHaveLength(SHARE_ROWS);
    expect(shared.total).toBe(140);
    for (const p of shared.people) {
      expect(Object.keys(p).sort()).toEqual(["company", "firstName", "hasEmail", "lastMasked", "leader", "title"]);
      expect(JSON.stringify(p)).not.toContain("apollo-");
      expect(JSON.stringify(p)).not.toContain("@");
    }
  });
});

describe("shared results: storage", () => {
  let db: Database;
  beforeEach(async () => { db = await testDb(); await reset(db); });

  it("stores an answer, replaces it on a newer run, and counts page views but not card fetches", async () => {
    const id = await shareId("people", "CFO", "SA");
    const data = (total: number): SharedPeople => ({ people: [], total, company: null });
    await repo.saveShared({ id, tool: "people", query: "CFO", market: "SA", lang: "en", data: data(5) }, db);
    await repo.saveShared({ id, tool: "people", query: "CFO", market: "SA", lang: "ar", data: data(9) }, db);

    const first = await repo.getShared(id, { count: false }, db);
    expect(first).toMatchObject({ tool: "people", query: "CFO", lang: "ar", views: 0 });
    expect((first!.data as SharedPeople).total).toBe(9);

    await repo.getShared(id, {}, db);
    await repo.getShared(id, {}, db);
    expect((await repo.getShared(id, { count: false }, db))!.views).toBe(2);
    expect(await repo.getShared("000000000000", {}, db)).toBeNull();
  });

  it("keeps the Latin half of a bilingual name for the social card", () => {
    expect(latinPart("نادي الهلال السعودي - Al-Hilal Saudi Club")).toBe("Al-Hilal Saudi Club");
    expect(latinPart("RUA AlHaram AlMakki | رؤى الحرم المكي")).toBe("RUA AlHaram AlMakki");
    expect(latinPart("Qiddiya | القدية")).toBe("Qiddiya");
    expect(latinPart("Qiddiya (القدية)")).toBe("Qiddiya");
    expect(latinPart("Al-Nahdi Medical")).toBe("Al-Nahdi Medical");
    expect(latinPart("شركة المراعي")).toBeUndefined();
    expect(latinPart("")).toBeUndefined();
    expect(latinPart(undefined)).toBeUndefined();
  });
});

describe("maskSurname", () => {
  it("keeps the provider's mask and masks a surname the provider left whole", async () => {
    const { maskSurname } = await import("@/lib/sourcing/treg");
    expect(maskSurname("Al***n")).toBe("Al***n");
    expect(maskSurname("Dar")).toBe("D***");
    expect(maskSurname("")).toBe("");
    expect(maskSurname(undefined)).toBe("");
  });

  it("never stores a whole surname in a shared answer", async () => {
    const { sharePeople } = await import("@/lib/share");
    const s = sharePeople([{ firstName: "Umar", lastMasked: "Dar", title: "Head of Procurement", company: "Jawar", hasEmail: true }], 1);
    expect(s.people[0].lastMasked).toBe("D***");
  });
});
