import { beforeEach, describe, expect, it } from "vitest";
import * as repo from "../db/repo";
import { reset, testDb } from "../db/testing";
import type { Database } from "../db";
import { isIndexable, isListable, shareId, type SharedPeople, type SharedSimilar, type ShareTool } from "../share";

/**
 * lib/seo.ts: no personal names on any page search engines can index. A
 * shared answer is listed on the front door only when its question is a
 * website or a job title, and indexed only when it names companies alone.
 */
const people = (n: number): SharedPeople => ({
  people: Array.from({ length: n }, (_, i) => ({ firstName: "Noura", lastMasked: "A***", title: "Head of Claims", company: `Co ${i}`, leader: false, hasEmail: true })),
  total: n * 10, company: null,
});
const similar = (n: number): SharedSimilar => ({ companies: Array.from({ length: n }, (_, i) => ({ name: `Co ${i}`, domain: `co${i}.sa`, keywords: [] })), total: n });

describe("which shared answers are listed and indexed", () => {
  it("lists a job title or a website with enough found, never a phrase that could be a name", () => {
    expect(isListable({ tool: "people", query: "Head of Procurement", data: people(5) })).toBe(true);
    expect(isListable({ tool: "people", query: "مدير المشتريات", data: people(5) })).toBe(true);
    expect(isListable({ tool: "people", query: "CFO", data: people(3) })).toBe(true);
    expect(isListable({ tool: "people", query: "Fayez Almalki", data: people(5) })).toBe(false);
    expect(isListable({ tool: "people", query: "Head of Procurement", data: people(2) })).toBe(false);
    expect(isListable({ tool: "people", query: "head of a very long phrase that keeps on going", data: people(5) })).toBe(false);
    expect(isListable({ tool: "company", query: "qimma.sa", data: people(4) })).toBe(true);
    expect(isListable({ tool: "company", query: "qimma insurance", data: people(4) })).toBe(false);
    expect(isListable({ tool: "similar", query: "foodics.com", data: similar(3) })).toBe(true);
    expect(isListable({ tool: "similar", query: "foodics.com", data: similar(2) })).toBe(false);
  });

  it("indexes lookalikes only: anything with people stays out of search", () => {
    expect(isIndexable({ tool: "similar", query: "foodics.com", data: similar(5) })).toBe(true);
    expect(isIndexable({ tool: "people", query: "Head of Procurement", data: people(5) })).toBe(false);
    expect(isIndexable({ tool: "company", query: "qimma.sa", data: people(5) })).toBe(false);
  });
});

describe("recent and indexable shared answers", () => {
  let db: Database;
  beforeEach(async () => { db = await testDb(); await reset(db); });

  const save = async (tool: ShareTool, query: string, data: SharedPeople | SharedSimilar) => {
    const id = await shareId(tool, query, "SA");
    await repo.saveShared({ id, tool, query, market: "SA", lang: "en", data }, db);
    return id;
  };

  it("shows only listable answers on the front door, and only lookalikes in the sitemap", async () => {
    const role = await save("people", "Head of Procurement", people(5));
    const look = await save("similar", "foodics.com", similar(4));
    const name = await save("people", "Fayez Almalki", people(5));
    const thin = await save("similar", "tiny.sa", similar(1));

    const recent = (await repo.recentShared(6, db)).map((r) => r.id);
    expect(recent).toEqual(expect.arrayContaining([role, look]));
    expect(recent).not.toContain(name);
    expect(recent).not.toContain(thin);

    expect((await repo.indexableShared(500, db)).map((r) => r.id)).toEqual([look]);
  });

  it("keeps to the limit", async () => {
    for (const d of ["a.sa", "b.sa", "c.sa", "d.sa"]) await save("similar", d, similar(3));
    expect(await repo.recentShared(2, db)).toHaveLength(2);
  });
});
