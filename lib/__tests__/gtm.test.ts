import { describe, expect, it } from "vitest";
import { buildPlan } from "../gtm";
import type { TregProvider } from "../sourcing/treg";

const company = { name: "Foodics", domain: "foodics.com", description: "Restaurant POS", industry: "Software" };
function fakeTreg(over: Partial<Record<string, unknown>> = {}) {
  const calls: string[] = [];
  const t = {
    identifyCompany: async (_d: string, o: { idempotencyKey: string }) => { calls.push(o.idempotencyKey); return { value: company, costMicro: 0 }; },
    similarCompanies: async (d: string, _m: string, o: { idempotencyKey: string }) => {
      calls.push(o.idempotencyKey);
      return d === "foodics.com"
        ? { value: [{ name: "Marn", domain: "marn.com", keywords: ["pos"] }], total: 582, costMicro: 0 }
        : { value: [{ name: "Herfy", domain: "herfy.com", keywords: ["qsr"] }, { name: "Foodics", domain: "foodics.com", keywords: [] }], total: 1400, costMicro: 0 };
    },
    previewPeople: async (q: { domains: string[]; titles: string[] }, o: { idempotencyKey: string }) => {
      calls.push(o.idempotencyKey);
      expect(q.titles).toEqual(["CTO"]);
      return { value: [{ id: "1", firstName: "Saud", lastMasked: "Al***n", title: "CTO", company: "Herfy", companyDomain: "herfy.com", leader: true, hasEmail: true }], costMicro: 0 };
    },
    ...over,
  };
  return { treg: t as unknown as TregProvider, calls };
}

describe("GTM plan", () => {
  it("chains segments into targets and masked decision makers, with a unique key per step", async () => {
    const { treg, calls } = fakeTreg();
    const plan = await buildPlan(treg, "foodics.com", "SA", new Date("2026-11-29T10:00:00Z"),
      async () => [{ name: "QSR chains", why: "Order errors cost them sales.", nameAr: "سلاسل الوجبات", whyAr: "أخطاء الطلبات تخسّرهم", roles: ["CTO"], exampleDomains: ["https://Kudu.com.sa/", "foodics.com"] }]);
    expect(plan.competitorTotal).toBe(582);
    expect(plan.segments[0].targets.map((t) => t.domain)).toEqual(["kudu.com.sa", "herfy.com"]);
    expect(plan.segments[0].total).toBe(1401);
    expect(plan.people[0]).toMatchObject({ firstName: "Saud", lastMasked: "Al***n" });
    expect(JSON.stringify(plan.people)).not.toContain("\"id\"");
    expect(new Set(calls).size).toBe(calls.length);
  });
  it("keeps the company and competitors when segments are unavailable", async () => {
    const plan = await buildPlan(fakeTreg().treg, "foodics.com", "SA", new Date(), async () => null);
    expect(plan.company?.name).toBe("Foodics");
    expect(plan.segments).toEqual([]);
    expect(plan.notes).toEqual(["no_segments"]);
  });
  it("marks an unreadable website", async () => {
    const { treg } = fakeTreg({ identifyCompany: async () => { throw new Error("404"); } });
    const plan = await buildPlan(treg, "nope.sa", "SA", new Date(), async () => null);
    expect(plan.company).toBeNull();
    expect(plan.notes).toContain("not_found");
  });
});
