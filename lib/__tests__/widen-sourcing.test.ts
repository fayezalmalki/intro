import { describe, expect, it } from "vitest";
import type { CallOptions, Company, FoundPerson, Priced, Signal, SourcingProvider } from "../sourcing/provider";
import { runSourcing } from "../sourcing/run";
import type { Brief } from "../types";

const brief: Brief = {
  goalType: "sales", targetRoles: ["رئيس المبيعات"], seniority: [], industries: ["التأمين"], geos: ["السعودية"],
  inclusions: [], exclusions: [], summaryAr: "", confidence: 0.95, extractedBy: "form", industryIds: ["Insurance"], roleTitles: ["Sales"],
};
const person = (name: string, title: string, domain: string, location?: string): FoundPerson =>
  ({ name, title, company: domain.split(".")[0], companyDomain: domain, profileUrl: `https://www.linkedin.com/in/${name.replace(/\s/g, "-").toLowerCase()}`, location, servedBy: "fake" });

class Fake implements SourcingProvider {
  calls: { tool: string; query: Record<string, unknown> }[] = [];
  constructor(private companies: number, private perCompany: (domain: string, title?: string) => FoundPerson[], private sector: FoundPerson[] = []) {}
  async findCompanies(query: Record<string, unknown>): Promise<Priced<Company[]>> {
    this.calls.push({ tool: "companies", query });
    return { costMicro: 100, value: Array.from({ length: this.companies }, (_, i) => ({ name: `Co${i}`, domain: `co${i}.sa`, industry: "Insurance" })) };
  }
  async findPeople(query: { companyDomain: string; title?: string }): Promise<Priced<FoundPerson[]>> {
    this.calls.push({ tool: query.title ? "people-role" : "people", query });
    return { costMicro: 100, value: this.perCompany(query.companyDomain, query.title) };
  }
  async findPeopleInSector(query: Record<string, unknown>, _o: CallOptions): Promise<Priced<FoundPerson[]>> {
    this.calls.push({ tool: "sector", query });
    return { costMicro: 100, value: this.sector };
  }
  async findSignals(): Promise<Priced<Signal[]>> { return { costMicro: 100, value: [] }; }
}

const input = { requestId: "r", brief, rawText: "x", sectors: ["Insurance"] };

describe("wider sourcing", () => {
  it("tries up to 12 companies and stops once 20 people are found", async () => {
    const p = new Fake(20, (d) => [person(`CEO ${d}`, "Chief Executive Officer", d), person(`Sales ${d}`, "Head of Sales", d), person(`Ops ${d}`, "Operations Clerk", d)]);
    const r = await runSourcing(input, { provider: p });
    expect(r.candidates.length).toBeGreaterThanOrEqual(20);
    expect(p.calls.filter((c) => c.tool.startsWith("people")).length).toBeLessThanOrEqual(12);
    expect(r.candidates.some((c) => c.person.title === "Operations Clerk")).toBe(false);
  });

  it("asks for each picked role in turn, and ignores junior title matches", async () => {
    const twoRoles = { ...input, brief: { ...brief, roleTitles: ["Sales", "Marketing"] } };
    const p = new Fake(1, (d, title) => (title === "Sales"
      ? [person(`Rep ${d}`, "Outside Sales Representative", d), person(`Spec ${d}`, "Sales And Marketing Specialist", d)]
      : [person(`Mkt ${d}`, "Marketing Manager", d)]));
    const r = await runSourcing(twoRoles, { provider: p });
    expect(p.calls.filter((c) => c.tool === "people-role").map((c) => c.query.title)).toEqual(["Sales", "Marketing"]);
    expect(r.candidates.map((c) => c.person.title)).toEqual(["Marketing Manager"]);
  });

  it("searches the role across the sector when companies yield too few, keeping the market", async () => {
    const p = new Fake(2, () => [], [
      person("Reem", "Head of Sales", "qimma.sa", "Riyadh, Saudi Arabia"),
      person("John", "Head of Sales", "acme.co.uk", "London, United Kingdom"),
    ]);
    const r = await runSourcing(input, { provider: p });
    expect(p.calls.some((c) => c.tool === "sector")).toBe(true);
    expect(r.candidates.map((c) => c.person.name)).toEqual(["Reem"]);
  });
});

describe("a request with no sector (\"Product\")", () => {
  const vague: Brief = { ...brief, goalType: "job", targetRoles: ["مدير منتج"], industries: [], industryIds: [], roleTitles: [] };
  it("searches the role across the market and fills to the target instead of stopping at 8", async () => {
    const market = Array.from({ length: 20 }, (_, i) => person(`PM ${i}`, "Head of Product", `co${i}.sa`, "Riyadh, Saudi Arabia"));
    const p = new Fake(0, () => [], market);
    const r = await runSourcing({ requestId: "r2", brief: vague, rawText: "Product", sectors: [] }, { provider: p });
    const sector = p.calls.filter((c) => c.tool === "sector");
    expect(sector.length).toBeGreaterThan(0);
    expect(sector[0].query.industry).toBeUndefined();
    expect(sector[0].query.limit).toBe(25);
    expect(r.candidates.length).toBe(20);
  });
  it("still tops up a sector list that has some people but fewer than 15", async () => {
    const p = new Fake(1, (d) => [person(`Sales ${d}`, "Head of Sales", d)], Array.from({ length: 12 }, (_, i) => person(`S${i}`, "Head of Sales", `x${i}.sa`, "Jeddah, Saudi Arabia")));
    const r = await runSourcing(input, { provider: p });
    expect(r.candidates.length).toBe(13);
  });
});

describe("find more (round 2+)", () => {
  it("skips everyone already listed and asks the provider fresh questions", async () => {
    const market = Array.from({ length: 30 }, (_, i) => person(`PM ${i}`, "Head of Product", `co${i}.sa`, "Riyadh, Saudi Arabia"));
    const vague: Brief = { ...brief, goalType: "job", targetRoles: ["مدير منتج"], industries: [], industryIds: [], roleTitles: [] };
    const keys: string[] = [];
    class Keyed extends Fake {
      async findPeopleInSector(query: Record<string, unknown>, o: CallOptions) { keys.push(o.idempotencyKey); return super.findPeopleInSector(query, o); }
    }
    const listed = market.slice(0, 8);
    const p = new Keyed(0, () => [], market);
    const r = await runSourcing({ requestId: "r3", brief: vague, rawText: "Product", sectors: [], round: 2, exclude: [listed[0].profileUrl!, ...listed.slice(1).map((x) => x.name)] }, { provider: p });
    expect(r.candidates.some((c) => listed.some((l) => l.name === c.person.name))).toBe(false);
    expect(r.candidates.length).toBe(20);
    expect(keys.every((k) => k.startsWith("r3:r2:"))).toBe(true);
    expect(p.calls.find((c) => c.tool === "sector")!.query.limit).toBe(50);
  });
});
