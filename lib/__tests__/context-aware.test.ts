import { describe, expect, it } from "vitest";
import { goalFromRules, isWorkEmail, sameLevel } from "../goal";
import { routeQuery } from "../preview";
import { TregProvider } from "../sourcing/treg";

describe("reading what was typed", () => {
  it("routes an email, a goal at a company, a website, a role", () => {
    expect(routeQuery("Patrick@Stripe.com")).toEqual({ kind: "email", email: "patrick@stripe.com" });
    expect(routeQuery("get hired at tabby.ai in product")).toEqual({ kind: "understand" });
    expect(routeQuery("أبي وظيفة في تابي بفريق المنتج")).toEqual({ kind: "understand" });
    expect(routeQuery("foodics.com")).toEqual({ kind: "company", domain: "foodics.com" });
    expect(routeQuery("head of claims")).toEqual({ kind: "people" });
    expect(routeQuery("We sell claims automation and want meetings with insurers")).toEqual({ kind: "list" });
  });
  it("reads a goal line without a model when the company is a website", () => {
    expect(goalFromRules("get hired at tabby.ai in product")).toMatchObject({ goal: "job", domain: "tabby.ai", titles: ["product"] });
    expect(goalFromRules("sell to stc.com.sa marketing team")).toMatchObject({ goal: "sell", domain: "stc.com.sa", titles: ["marketing"] });
    expect(goalFromRules("I want to join a fintech").domain).toBeUndefined();
  });
  it("looks up work emails only", () => {
    expect(isWorkEmail("noura@lumenpay.sa")).toBe(true);
    expect(isWorkEmail("someone@gmail.com")).toBe(false);
    expect(isWorkEmail("x@hotmail.co.uk")).toBe(false);
    expect(isWorkEmail("not an email")).toBe(false);
  });
  it("maps a seniority to the same level", () => {
    expect(sameLevel("owner_founder")).toEqual(["c_suite", "founder", "owner"]);
    expect(sameLevel(undefined, "Head of Product")).toEqual(["head"]);
    expect(sameLevel("manager")).toEqual(["manager"]);
  });
});

describe("treg: similar companies and email lookup", () => {
  const fake = (body: unknown) => (async () => new Response(JSON.stringify(body))) as typeof fetch;
  it("reads lookalikes and drops the seed company", async () => {
    const r = await new TregProvider("t", fake({ totalCount: 582, companies: [{ name: "Foodics", domain: "foodics.com" }, { name: "Marn", domain: "marn.com", industry: "Software", keywords: ["restaurant pos", "retail pos", "x", "y"] }] }))
      .similarCompanies("foodics.com", "SA", { maxCostUsd: 0.01, idempotencyKey: "k" });
    expect(r.total).toBe(582);
    expect(r.value).toEqual([{ name: "Marn", domain: "marn.com", industry: "Software", keywords: ["restaurant pos", "retail pos", "x"] }]);
  });
  it("resolves a work email without keeping phones or personal addresses", async () => {
    const r = await new TregProvider("t", fake({ name: "Patrick Collison", first_name: "Patrick", title: "Cofounder", company: { domain: "stripe.com", name: "Stripe" }, insight: { seniority: "owner_founder", department: "executive", decision_role: "decision_maker" }, phone: { value: "+1415" }, email: { value: "p@stripe.com" } }))
      .personFromEmail("p@stripe.com", { maxCostUsd: 0.01, idempotencyKey: "k" });
    expect(r.value).toMatchObject({ name: "Patrick Collison", companyDomain: "stripe.com", seniority: "owner_founder", decisionMaker: true });
    expect(JSON.stringify(r.value)).not.toContain("+1415");
  });
});

describe("who an unknown work address likely belongs to", () => {
  const people = [
    { firstName: "Thamer", lastMasked: "Al***i" },
    { firstName: "Sara", lastMasked: "Al***r" },
    { firstName: "Thamer", lastMasked: "Kh***d" },
  ];
  it("matches a first name, using the surname when two share it", async () => {
    const { likelyOwner } = await import("../preview");
    expect(likelyOwner("sara@humain.com", people)).toBe(people[1]);
    expect(likelyOwner("thamer.alharbi@humain.com", people)).toBe(people[0]);
    expect(likelyOwner("thamer@humain.com", people)).toBeNull();
    expect(likelyOwner("s.alqahtanir@humain.com", people)).toBe(people[1]);
    expect(likelyOwner("info@humain.com", people)).toBeNull();
  });
});
