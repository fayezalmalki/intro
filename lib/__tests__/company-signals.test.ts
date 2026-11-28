import { describe, expect, it } from "vitest";
import { TregProvider, companyJobs, companyNews } from "../sourcing/treg";

describe("company signals parsing (shapes from the 28 Nov Saudi sample)", () => {
  it("reads flat news articles (akta) and PredictLeads events", () => {
    const flat = companyNews([{ title: "Tawuniya names Sulaiman Al-Gwaiz chairman", url: "https://www.intellinews.com/x", publisher: "bne IntelliNews", published_date: "2026-11-15T11:13:08", ai_summary: "New chairman." }]);
    expect(flat[0]).toMatchObject({ kind: "news", source: "bne IntelliNews", date: "2026-11-15", snippet: "New chairman." });
    const pl = companyNews([{ id: "1", type: "news_event", attributes: { headline: "Tamara integrates Pluto's spend tools", summary: "Corporate cards…", found_at: "2026-11-28T00:30:53Z" } }]);
    expect(pl[0]).toMatchObject({ kind: "news", title: "Tamara integrates Pluto's spend tools", url: "", source: "PredictLeads", date: "2026-11-28" });
    expect(companyNews(null)).toEqual([]);
  });

  it("puts Saudi job postings first, newest first, and caps them", () => {
    const jobs = companyJobs([
      { job_title: "Brand Manager", location_raw: "Dubai, UAE", date_posted: "2026-11-27", application_link: "https://x/1" },
      { job_title: "Area Sales Manager I", location_raw: "Taif, Makkah, Saudi Arabia", date_posted: "2026-11-26", application_link: "https://x/2" },
      { job_title: "Claims Analyst", location_raw: "Riyadh", date_posted: "2026-11-20", application_link: "https://x/3" },
    ], 4);
    expect(jobs.map((j) => j.title)).toEqual(["Area Sales Manager I", "Claims Analyst"]);
    expect(jobs[0]).toMatchObject({ kind: "hiring", source: "Taif, Makkah, Saudi Arabia", date: "2026-11-26" });
  });

  it("keeps whichever half answers when the other fails, and sums the cost", async () => {
    const fetcher = (async (url: string) => url.endsWith("companies.news")
      ? new Response(JSON.stringify({ output: { articles: [{ title: "Almarai opens a plant", url: "https://n/1", published_date: "2026-11-20" }] } }), { headers: { "x-treg-cost-micro": "10000" } })
      : new Response("upstream", { status: 502 })) as unknown as typeof fetch;
    const r = await new TregProvider("t", fetcher).findCompanySignals({ domain: "https://www.almarai.com/en", limit: 6 }, { maxCostUsd: 0.05, idempotencyKey: "k" });
    expect(r.value).toHaveLength(1);
    expect(r.costMicro).toBe(10000);
  });
});

describe("who works there (LeadMagic rows from the sample)", () => {
  it("keeps name, title, level, department, LinkedIn and country", async () => {
    const { employeesFrom } = await import("../sourcing/treg");
    const people = employeesFrom([
      { first_name: "Salehi", last_name: "", full_name: "Salehi", title: "Business Owner", website: "foodics.com", company_name: "Foodics", profile_url: "https://www.linkedin.com/in/mahdi-salehi-126523330", job_level: "C-Team", job_function: "General Business & Management", country_code: "IR" },
      { first_name: "", last_name: "" },
    ], "foodics.com");
    expect(people).toHaveLength(1);
    expect(people[0]).toMatchObject({ name: "Salehi", companyDomain: "foodics.com", level: "C-Team", department: "General Business & Management", location: "IR", servedBy: "leadmagic" });
  });
});

describe("employee finder response shape", () => {
  it("reads people from the unwrapped provider body (not output)", async () => {
    const fetcher = (async () => new Response(JSON.stringify({ message: "ok", total_count: 1, data: [{ full_name: "Reem Alshehri", title: "Head of Procurement", website: "foodics.com", job_level: "Head", country_code: "SA" }] }), { headers: { "x-treg-cost-micro": "1250" } })) as unknown as typeof fetch;
    const r = await new TregProvider("t", fetcher).findEmployees({ domain: "foodics.com", limit: 25 }, { maxCostUsd: 0.05, idempotencyKey: "k" });
    expect(r.value.map((p) => p.name)).toEqual(["Reem Alshehri"]);
    expect(r.costMicro).toBe(1250);
  });
});

describe("employee de-duplication", () => {
  it("keeps one row per person, with the more descriptive title", async () => {
    const { employeesFrom } = await import("../sourcing/treg");
    const people = employeesFrom([
      { full_name: "Abdullah Tahboub", title: "C-D", profile_url: "https://www.linkedin.com/in/abdullah-t" },
      { full_name: "Abdullah Tahboub", title: "CFO", profile_url: "https://www.linkedin.com/in/abdullah-tahboub" },
      { full_name: "Badr", title: "Chief Operating Officer" },
    ], "foodics.com");
    expect(people.map((p) => `${p.name}|${p.title}`)).toEqual(["Abdullah Tahboub|CFO", "Badr|Chief Operating Officer"]);
  });
});
