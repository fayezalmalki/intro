import type {
  CallOptions, Company, FoundPerson, Priced, Signal, SourcingProvider,
} from "./provider";

/**
 * People data through treg's routed tools (https://treg.to). treg picks the
 * provider, falls through on a miss, and bills only what answers. We send:
 *
 *  - X-Treg-Route-Max-Cost: the per-call ceiling, from the request's remaining
 *    budget, so a waterfall can never overspend it;
 *  - Idempotency-Key: a workflow step that retries after a timeout gets the
 *    stored answer instead of paying again;
 *  - X-Treg-Route-Strict-Filters on people search: a provider that would ignore
 *    the Saudi country filter is skipped rather than returning other countries.
 *
 * The charge is read from X-Treg-Cost-Micro, never from the body.
 */

const BASE = "https://treg.to/call";

/** Web-search routes treg measured as unreliable; skipping them saves paid misses. */
const FLAKY_SEARCH = "crawl4ai,spidercloud,search1api,olostep,scrapegraphai";

export class TregError extends Error {
  constructor(readonly status: number, readonly tool: string, detail: string) {
    super(`treg ${tool} answered ${status}: ${detail.slice(0, 300)}`);
  }
}

export class TregProvider implements SourcingProvider {
  /**
   * The default wraps the global: Workers throws "Illegal invocation" when
   * `fetch` is called as a method (`this.fetcher(...)`), which broke every
   * sourcing run inside the request workflow.
   */
  constructor(
    private readonly token: string,
    private readonly fetcher: typeof fetch = (input, init) => fetch(input, init),
  ) {}

  private async call<T>(
    tool: string, body: Record<string, unknown>, options: CallOptions,
    extra: Record<string, string> = {},
    query?: Record<string, string | number | string[] | undefined>,
  ): Promise<{ output: T; raw?: unknown; body: Record<string, unknown>; costMicro: number; servedBy: string; verification?: { verdict?: string } }> {
    // Some direct catalog tools (Apollo) take every parameter in the query string, arrays as `field[]=v`.
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(query ?? {})) {
      if (v === undefined) continue;
      for (const x of Array.isArray(v) ? v : [v]) qs.append(k, String(x));
    }
    const response = await this.fetcher(`${BASE}/${tool}${qs.size ? `?${qs}` : ""}`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-treg-token": this.token,
        "x-treg-route-max-cost": options.maxCostUsd.toFixed(4),
        "idempotency-key": options.idempotencyKey,
        ...extra,
      },
      body: JSON.stringify(body),
    });
    const costMicro = Number(response.headers.get("x-treg-cost-micro") ?? 0) || 0;
    if (!response.ok) throw new TregError(response.status, tool, await response.text());
    const json = (await response.json()) as { output?: T; raw?: unknown; _treg?: { served_by?: string; verification?: { verdict?: string } } };
    return {
      output: (json.output ?? {}) as T,
      raw: json.raw,
      // A direct catalog tool answers with the provider's own body, unwrapped.
      body: json as Record<string, unknown>,
      costMicro,
      verification: json._treg?.verification,
      servedBy: json._treg?.served_by ?? response.headers.get("x-treg-served-by") ?? "treg",
    };
  }

  /**
   * Places on Google Maps by what and where ("specialty coffee in Riyadh"),
   * through treg's routed maps search (treg.google.serp.maps), which falls
   * through providers on a miss. About $0.0003 a search: names, address,
   * rating, reviews, category, coordinates, and often phone and website.
   */
  async places(q: string, country: string, lang: "ar" | "en", options: CallOptions): Promise<Priced<Place[]>> {
    const r = await this.call<unknown>("treg.google.serp.maps", { q, country: country.toLowerCase(), language: lang }, { ...options, maxCostUsd: Math.min(options.maxCostUsd, 0.005) });
    return { value: placesFrom(r.output, r.body), costMicro: r.costMicro };
  }

  /**
   * A member's public LinkedIn profile, for onboarding. The routed contract
   * gives name, headline, location and about; the current employer is only in
   * some providers' raw answers, so it is read best-effort.
   */
  async readProfile(linkedinUrl: string, options: CallOptions): Promise<Priced<ProfileRead | null>> {
    const r = await this.call<{ full_name?: string; first_name?: string; headline?: string | null; location?: string; about?: string; linkedin_url?: string }>(
      "treg.linkedin.user.profile", { linkedin_url: linkedinUrl }, options, { "x-treg-route-waterfall": "1" },
    );
    const raw = (Array.isArray(r.raw) ? r.raw[0] : r.raw) as Record<string, unknown> | undefined;
    const pick = (...keys: string[]) => { for (const k of keys) { const v = k.split(".").reduce<unknown>((o, x) => (o as Record<string, unknown> | undefined)?.[x], raw); if (typeof v === "string" && v.trim()) return v.trim(); } return undefined; };
    const o = r.output;
    if (!o.full_name) return { value: null, costMicro: r.costMicro };
    return {
      value: {
        name: o.full_name,
        headline: o.headline ?? pick("position", "headline", "occupation"),
        location: o.location,
        about: o.about?.slice(0, 400),
        company: pick("current_company_name", "current_company.name", "company", "companyName"),
        linkedinUrl: o.linkedin_url ?? linkedinUrl,
      },
      costMicro: r.costMicro,
    };
  }

  /**
   * Free people preview (apollo.people.search): first name, a masked surname,
   * title, company and whether an email exists — no contact data, so no cost.
   * The id unlocks the person later (unlockPerson).
   */
  async previewPeople(q: { titles?: string[]; seniorities?: string[]; domains?: string[]; orgLocations?: string[]; perPage?: number }, options: CallOptions): Promise<Priced<PreviewPerson[]> & { total: number }> {
    const r = await this.call<unknown>("apollo.people.search", {}, { ...options, maxCostUsd: Math.min(options.maxCostUsd, 0.01) }, {}, {
      "person_titles[]": q.titles?.length ? q.titles : undefined,
      "person_seniorities[]": q.seniorities?.length ? q.seniorities : undefined,
      "q_organization_domains_list[]": q.domains?.length ? q.domains : undefined,
      "organization_locations[]": q.orgLocations?.length ? q.orgLocations : undefined,
      per_page: Math.min(q.perPage ?? 25, 100),
    });
    const b = r.body as { people?: Record<string, unknown>[]; total_entries?: number; pagination?: { total_entries?: number } };
    const rows = (b.people ?? []).map((p): PreviewPerson | null => {
      const org = (p.organization ?? {}) as Record<string, unknown>;
      const first = str(p.first_name);
      if (!first || !str(p.id)) return null;
      return {
        id: String(p.id), firstName: first, lastMasked: maskSurname(str(p.last_name_obfuscated)), title: str(p.title) ?? "",
        company: str(org.name) ?? "", companyDomain: str(org.primary_domain) ?? str(org.website_url)?.replace(/^https?:\/\/(www\.)?/, "").replace(/\/.*$/, ""),
        hasEmail: Boolean(p.has_email),
      };
    }).filter((x): x is PreviewPerson => x !== null);
    return { value: rows, costMicro: r.costMicro, total: Number(b.total_entries ?? b.pagination?.total_entries ?? rows.length) || rows.length };
  }

  /** Unlock a previewed person (apollo.people.enrich by id): full name, LinkedIn and a work email. Billed by treg only on a match. */
  async unlockPerson(id: string, options: CallOptions): Promise<Priced<UnlockedPerson | null>> {
    const r = await this.call<unknown>("apollo.people.enrich", {}, { ...options, maxCostUsd: Math.min(options.maxCostUsd, 0.05) }, {}, { id });
    const p = ((r.body as { person?: Record<string, unknown> }).person ?? {}) as Record<string, unknown>;
    const org = (p.organization ?? {}) as Record<string, unknown>;
    const name = str(p.name) ?? [str(p.first_name), str(p.last_name)].filter(Boolean).join(" ");
    if (!name || !str(p.last_name)) return { value: null, costMicro: r.costMicro };
    const status = str(p.email_status);
    return {
      value: {
        name, title: str(p.title) ?? "", linkedinUrl: str(p.linkedin_url)?.replace(/^http:/, "https:"),
        email: str(p.email), emailStatus: status === "verified" ? "valid" : str(p.email) ? "risky" : "not_found",
        company: str(org.name) ?? "", companyDomain: str(org.primary_domain), city: str(p.city), country: str(p.country), seniority: str(p.seniority),
      },
      costMicro: r.costMicro,
    };
  }

  /**
   * Companies like this one, in one country (leadsforge lookalike preview):
   * free, metadata only — name, domain, what they do.
   */
  async similarCompanies(domain: string, country: string, options: CallOptions): Promise<Priced<SimilarCompany[]> & { total: number }> {
    const r = await this.call<unknown>("leadsforge.companies.lookalike.preview", { domains: [domain], locations: [{ id: country, type: "country" }] }, { ...options, maxCostUsd: Math.min(options.maxCostUsd, 0.01) });
    const b = r.body as { companies?: Record<string, unknown>[]; totalCount?: number };
    const rows = (b.companies ?? []).map((c): SimilarCompany | null => {
      const d = str(c.domain);
      if (!d || d === domain) return null;
      return { name: str(c.name) ?? d, domain: d, industry: str(c.industry), keywords: Array.isArray(c.keywords) ? (c.keywords as unknown[]).map(String).slice(0, 3) : [] };
    }).filter((x): x is SimilarCompany => x !== null);
    return { value: rows, costMicro: r.costMicro, total: Number(b.totalCount ?? rows.length) || rows.length };
  }

  /**
   * Who a work email belongs to (crawl4ai.people.enrich, ~$0.001 a hit):
   * name, title, company, seniority. Phones and personal addresses are
   * never kept (PDPL minimum data).
   */
  async personFromEmail(email: string, options: CallOptions): Promise<Priced<EmailPerson | null>> {
    // A person the provider has no record of answers 404 (free): a miss, not an outage.
    const r = await this.call<unknown>("crawl4ai.people.enrich", {}, { ...options, maxCostUsd: Math.min(options.maxCostUsd, 0.01) }, {}, { email })
      .catch((error: unknown) => { if (error instanceof TregError && error.status === 404) return null; throw error; });
    if (!r) return { value: null, costMicro: 0 };
    const b = r.body as Record<string, unknown>;
    const p = ((b.person ?? b.data ?? b) ?? {}) as Record<string, unknown>;
    const company = (p.company ?? {}) as Record<string, unknown>;
    const insight = (p.insight ?? {}) as Record<string, unknown>;
    const name = str(p.name) ?? [str(p.first_name), str(p.last_name)].filter(Boolean).join(" ");
    if (!name || !str(company.domain)) return { value: null, costMicro: r.costMicro };
    return {
      value: {
        name, firstName: str(p.first_name) ?? name.split(" ")[0], title: str(p.title) ?? "",
        company: str(company.name) ?? String(company.domain), companyDomain: String(company.domain).toLowerCase(), industry: str(company.industry),
        seniority: str(insight.seniority), department: str(insight.department), decisionMaker: insight.decision_role === "decision_maker",
      },
      costMicro: r.costMicro,
    };
  }

  /** A company from its website, free (crustdata.companies.identify): name, what it does, industry, size, founded. */
  async identifyCompany(domain: string, options: CallOptions): Promise<Priced<CompanyRead | null>> {
    const r = await this.call<unknown>("crustdata.companies.identify", { domains: [domain] }, { ...options, maxCostUsd: Math.min(options.maxCostUsd, 0.01) });
    const list = (Array.isArray(r.body) ? r.body : (r.body as { result?: unknown[] }).result ?? []) as { matches?: { company_data?: { basic_info?: Record<string, unknown> } }[] }[];
    const b = list[0]?.matches?.[0]?.company_data?.basic_info;
    if (!b || !str(b.name)) return { value: null, costMicro: r.costMicro };
    const industries = Array.isArray(b.industries) ? (b.industries as unknown[]).map(String) : [];
    return {
      value: {
        name: String(b.name), domain: str(b.primary_domain) ?? domain, description: str(b.description)?.slice(0, 400), industry: industries[0],
        size: str(b.employee_count_range), linkedinUrl: str(b.professional_network_url), logo: str(b.logo_permalink),
        founded: typeof b.year_founded === "number" ? b.year_founded : undefined,
      },
      costMicro: r.costMicro,
    };
  }

  /** A company from its website, for onboarding: what it does, its industry and size. */
  async enrichCompany(domain: string, options: CallOptions): Promise<Priced<CompanyRead | null>> {
    const r = await this.call<{ name?: string; domain?: string; description?: string; industry?: string; employees?: number | string; location?: string; linkedin_url?: string }>(
      "treg.companies.enrich", { domain }, options,
    );
    const o = r.output;
    if (!o.name) return { value: null, costMicro: r.costMicro };
    const n = typeof o.employees === "number" ? o.employees : undefined;
    return {
      value: {
        name: o.name, domain: o.domain ?? domain, description: str(o.description)?.slice(0, 400), industry: str(o.industry),
        employees: n, size: n === undefined ? str(o.employees) : undefined, location: str(o.location), linkedinUrl: str(o.linkedin_url),
      },
      costMicro: r.costMicro,
    };
  }

  async findCompanies(
    query: { industry?: string; q?: string; name?: string; country: string; limit: number },
    options: CallOptions,
  ): Promise<Priced<Company[]>> {
    const body = query.name
      ? { name: query.name, country: query.country, limit: query.limit }
      : query.industry
        ? { industry: query.industry, country: query.country, limit: query.limit }
        : { q: query.q, country: query.country, limit: query.limit };
    // wiza answered a Saudi sector search with one unrelated company for $0.0127.
    const r = await this.call<{ companies?: RawCompany[] }>("treg.companies.search", body, options, { "x-treg-route-exclude": "wiza" });
    const companies = (r.output.companies ?? [])
      .filter((c) => { const country = str(c.country); return !country || country.toUpperCase() === query.country; })
      .map(toCompany)
      .filter((c): c is Company => c !== null);
    return { value: companies, costMicro: r.costMicro };
  }

  /**
   * Companies by headquarters city, headcount and sector words: treg's
   * apollo.companies.search (Apollo's organization search, through the same
   * treg token), which takes its filters in the query string like
   * apollo.people.search. $0.026 a page of up to 100, nothing when empty.
   * `total` is how many companies fit, for a list's expected count.
   */
  async searchCompaniesByFilters(
    query: { locations: string[]; sizes?: string[]; tags?: string[]; perPage?: number; page?: number },
    options: CallOptions,
  ): Promise<Priced<Company[]> & { total: number }> {
    const r = await this.call<unknown>("apollo.companies.search", {}, { ...options, maxCostUsd: Math.min(options.maxCostUsd, 0.05) }, {}, {
      "organization_locations[]": query.locations,
      "organization_num_employees_ranges[]": query.sizes?.length ? query.sizes : undefined,
      "q_organization_keyword_tags[]": query.tags?.length ? query.tags : undefined,
      per_page: Math.min(query.perPage ?? 50, 100),
      page: query.page ?? 1,
    });
    return { ...companiesFromApollo(r.body), costMicro: r.costMicro };
  }

  async findPeople(
    query: { companyDomain: string; title?: string; country: string; limit: number },
    options: CallOptions,
  ): Promise<Priced<FoundPerson[]>> {
    return this.searchPeople(query, options);
  }

  /** A role across a sector: semantic, with the market in the text and the location. */
  async findPeopleInSector(
    query: { title: string; industry?: string; country: string; limit: number },
    options: CallOptions,
  ): Promise<Priced<FoundPerson[]>> {
    const where = query.country === "SA" ? "Saudi Arabia" : query.country;
    // Semantic search can drift abroad; run.ts keeps only people in the market.
    // No sector: the role across the market.
    const q = query.industry ? `${query.title} at ${query.industry} companies in ${where}` : `${query.title} in ${where}`;
    return this.searchPeople({ q, location: where, limit: query.limit }, options);
  }

  /**
   * People by any identity treg routes on: a company domain (+ title), a
   * free-text description (q, semantic), or one person's name. A structured
   * search is strict about the market, so no provider can ignore it; a
   * semantic one carries the market in its text and location instead.
   */
  async searchPeople(
    query: {
      companyDomain?: string; title?: string; q?: string; fullName?: string;
      keywords?: string[]; country?: string; location?: string; limit: number;
    },
    options: CallOptions,
  ): Promise<Priced<FoundPerson[]>> {
    const body: Record<string, unknown> = { limit: query.limit };
    if (query.companyDomain) body.company_domain = query.companyDomain;
    if (query.title) body.title = query.title;
    if (query.q) body.q = query.q;
    if (query.fullName) body.full_name = query.fullName;
    if (query.keywords?.length) body.keywords = query.keywords;
    if (query.country) body.country = query.country;
    if (query.location) body.location = query.location;
    const strict: Record<string, string> = !query.q && query.country ? { "x-treg-route-strict-filters": "1" } : {};
    const r = await this.call<{ people?: RawPerson[] }>("treg.people.search", body, options, strict);
    const people = (r.output.people ?? [])
      // A name lookup's provider returns name, location and profile only.
      .filter((p) => str(p.name) && (str(p.title) || query.fullName))
      .map((p) => ({
        name: str(p.name)!,
        title: str(p.title) ?? "",
        company: str(p.company) ?? "",
        companyDomain: str(p.company_domain) ?? query.companyDomain ?? "",
        profileUrl: cleanUrl(str(p.profile_url) ?? str(p.linkedin_url)),
        location: str(p.location),
        servedBy: r.servedBy,
      }));
    return { value: people, costMicro: r.costMicro };
  }

  /**
   * A company's dated news and open jobs, by website. Tested on 8 Saudi
   * companies (28 Nov 2026): news 8/8, jobs 6/8. Jobs are capped low — a miss
   * there costs more than a hit. Either half failing leaves the other.
   */
  /**
   * Who works at a company, by website (LeadMagic employee finder). Tested on
   * 8 Saudi companies: 25 people at 6 of them, leader-heavy; free when empty.
   */
  async findEmployees(query: { domain: string; limit: number }, options: CallOptions): Promise<Priced<FoundPerson[]>> {
    const r = await this.call<{ data?: unknown[] }>("leadmagic.x.employee-finder", { company_domain: query.domain, limit: query.limit }, options);
    // A direct provider tool, not a routed one: its rows are at the top level.
    const rows = (r.body.data as unknown[] | undefined) ?? (r.output as { data?: unknown[] }).data ?? [];
    return { value: employeesFrom(rows, query.domain), costMicro: r.costMicro };
  }

  async findCompanySignals(query: { domain: string; limit: number }, options: CallOptions): Promise<Priced<Signal[]>> {
    const domain = query.domain.replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "").toLowerCase();
    const [news, jobs] = await Promise.allSettled([
      this.call<{ articles?: unknown[] }>("treg.companies.news", { domain }, { ...options, maxCostUsd: Math.min(options.maxCostUsd, 0.05), idempotencyKey: `${options.idempotencyKey}:news` }),
      this.call<{ jobs?: unknown[] }>("treg.companies.jobs", { domain }, { ...options, maxCostUsd: Math.min(options.maxCostUsd, 0.02), idempotencyKey: `${options.idempotencyKey}:jobs` }),
    ]);
    if (news.status === "rejected" && jobs.status === "rejected") throw news.reason;
    const out = [
      ...(news.status === "fulfilled" ? companyNews(news.value.output.articles) : []),
      ...(jobs.status === "fulfilled" ? companyJobs(jobs.value.output.jobs, query.limit) : []),
    ].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
    const costMicro = (news.status === "fulfilled" ? news.value.costMicro : 0) + (jobs.status === "fulfilled" ? jobs.value.costMicro : 0);
    return { value: out.slice(0, query.limit), costMicro };
  }

  async findSignals(query: { q: string; limit: number }, options: CallOptions): Promise<Priced<Signal[]>> {
    const r = await this.call<{ results?: RawResult[] }>(
      "treg.web.search", { q: query.q, limit: query.limit }, options,
      { "x-treg-route-exclude": FLAKY_SEARCH },
    );
    const signals = (r.output.results ?? [])
      .filter((x) => /^https?:\/\//.test(str(x.url) ?? "") && str(x.title))
      .map((x) => ({
        url: str(x.url)!,
        title: str(x.title)!,
        source: hostOf(str(x.url)!),
        date: isoDate(str(x.date) ?? str(x.published_date)),
        snippet: str(x.snippet),
      }));
    return { value: signals, costMicro: r.costMicro };
  }

  /**
   * A person's work email, checked in the same call (X-Treg-Route-Verify).
   * Strict domain match: an address at a former employer is not this lead's.
   * Misses are free; a hit and its check are billed.
   */
  async findEmail(
    query: { fullName: string; domain?: string; linkedinUrl?: string },
    options: CallOptions,
  ): Promise<Priced<{ email: string | null; verdict: EmailVerdict; servedBy: string }>> {
    const body: Record<string, unknown> = { full_name: query.fullName };
    if (query.domain) body.domain = query.domain;
    if (query.linkedinUrl) body.linkedin_url = query.linkedinUrl;
    const r = await this.call<{ email?: string | null }>("treg.people.email.find", body, options, {
      "x-treg-route-verify": "true",
      ...(query.domain ? { "x-treg-route-domain-match": "strict" } : {}),
    });
    const email = typeof r.output.email === "string" && r.output.email.includes("@") ? r.output.email.toLowerCase() : null;
    return {
      value: { email, verdict: email ? verdictOf(r.verification) : "not_found", servedBy: r.servedBy },
      costMicro: r.costMicro,
    };
  }
}

export type EmailVerdict = "valid" | "risky" | "invalid" | "not_found";

/** treg's verification verdict, folded to the four states a lead shows. */
export function verdictOf(v?: { verdict?: string }): EmailVerdict {
  const verdict = (v?.verdict ?? "").toLowerCase();
  if (/invalid|undeliverable|bad/.test(verdict)) return "invalid";
  if (/^valid|deliverable|ok|safe/.test(verdict)) return "valid";
  return "risky";
}

interface RawCompany {
  name?: unknown; organization?: unknown; company_name?: unknown; website_url?: unknown; website?: unknown; domain?: unknown;
  country?: unknown; industry?: unknown; company_size?: unknown; linkedin_url?: unknown;
}
interface RawPerson {
  name?: unknown; title?: unknown; company?: unknown; company_domain?: unknown;
  profile_url?: unknown; linkedin_url?: unknown; location?: unknown;
}
interface RawResult { url?: unknown; title?: unknown; date?: unknown; published_date?: unknown; snippet?: unknown }

function toCompany(c: RawCompany): Company | null {
  const name = str(c.name) ?? str(c.organization) ?? str(c.company_name);
  const domain = (str(c.domain) ?? str(c.website_url) ?? str(c.website) ?? "").toLowerCase()
    .replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, "");
  if (!name || !domain) return null;
  const size = typeof c.company_size === "number" ? String(c.company_size) : str(c.company_size);
  return { name, domain, industry: str(c.industry), size, linkedinUrl: str(c.linkedin_url) };
}

/**
 * A provider field as text, or undefined. Providers answer the same contract
 * with different shapes (a list of industries, a numeric size, an object for
 * a website), and one odd row must never fail a whole search.
 */
function str(v: unknown): string | undefined {
  if (typeof v === "string") return v.trim() || undefined;
  if (typeof v === "number" && Number.isFinite(v)) return String(v);
  if (Array.isArray(v)) return str(v[0]);
  return undefined;
}

function cleanUrl(url?: string): string | undefined {
  if (!url) return undefined;
  try {
    const u = new URL(url.startsWith("http") ? url : `https://${url}`);
    return `${u.origin}${u.pathname}`.replace(/\/$/, "");
  } catch {
    return undefined;
  }
}

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function isoDate(value?: string): string | undefined {
  if (!value) return undefined;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? undefined : d.toISOString().slice(0, 10);
}

export interface ProfileRead { name: string; headline?: string; location?: string; about?: string; company?: string; linkedinUrl: string }
export interface CompanyRead { name: string; domain: string; description?: string; industry?: string; employees?: number; size?: string; location?: string; linkedinUrl?: string; logo?: string; founded?: number }

/** A place from a maps search: a café, a shop, a clinic. */
export interface Place {
  name: string; address?: string; city?: string; category?: string;
  rating?: number; reviews?: number;
  phone?: string; website?: string;
  lat?: number; lng?: number;
  mapsUrl?: string; placeId?: string;
}

/**
 * Maps answers differ by provider (results / places / local_results, title or
 * name, gps_coordinates or latitude…); this reads any of them, and skips a row
 * without a name rather than failing the search.
 */
export function placesFrom(...answers: unknown[]): Place[] {
  for (const a of answers) {
    const o = (a ?? {}) as Record<string, unknown>;
    const list = [o, o.output, o.data].flatMap((x) => {
      const r = (x ?? {}) as Record<string, unknown>;
      return [Array.isArray(x) ? x : undefined, r.places, r.results, r.local_results, r.items, r.organic].filter(Array.isArray) as unknown[][];
    })[0];
    if (!list?.length) continue;
    const seen = new Set<string>();
    return list.map((row): Place | null => {
      const p = (row ?? {}) as Record<string, unknown>;
      const name = str(p.title) ?? str(p.name) ?? str((p.displayName as { text?: unknown })?.text);
      if (!name) return null;
      const gps = (p.gps_coordinates ?? p.coordinates ?? p.location ?? {}) as Record<string, unknown>;
      const lat = num(p.latitude ?? p.lat ?? gps.latitude ?? gps.lat);
      const lng = num(p.longitude ?? p.lng ?? p.lon ?? gps.longitude ?? gps.lng ?? gps.lon);
      const info = (p.address_info ?? {}) as Record<string, unknown>;
      const ratingObj = (typeof p.rating === "object" && p.rating ? p.rating : {}) as Record<string, unknown>;
      const placeId = str(p.place_id) ?? str(p.placeId) ?? str(p.cid) ?? str(p.data_id);
      const key = placeId ?? `${name}|${str(p.address)}`;
      if (seen.has(key)) return null;
      seen.add(key);
      return {
        name,
        address: str(p.address) ?? str(p.formatted_address) ?? str(p.formattedAddress),
        city: str(info.city),
        category: str(p.category) ?? str(p.type) ?? str(p.types) ?? str(p.categories),
        rating: num(typeof p.rating === "object" ? ratingObj.value : p.rating),
        reviews: num(p.reviews ?? p.reviews_count ?? p.review_count ?? p.reviewsCount ?? p.ratingCount ?? p.user_ratings_total ?? p.userRatingCount ?? ratingObj.votes_count),
        phone: str(p.phone) ?? str(p.phone_number) ?? str(p.phoneNumber) ?? str(p.nationalPhoneNumber),
        // DataForSEO's `url` is the place's own website; others name it website.
        website: str(p.website) ?? str(p.site) ?? str(p.websiteUri) ?? (p.domain ? str(p.url) : undefined),
        lat, lng,
        mapsUrl: str(p.maps_url) ?? str(p.mapsUrl) ?? str(p.googleMapsUri) ?? ((str(p.place_id) ?? str(p.placeId)) ? `https://www.google.com/maps/place/?q=place_id:${str(p.place_id) ?? str(p.placeId)}` : undefined),
        placeId,
      };
    }).filter((x): x is Place => x !== null);
  }
  return [];
}

/**
 * Apollo's organization search answer (organizations, or accounts for
 * companies already in the key's CRM) → companies with a website, and the
 * total that fit.
 */
export function companiesFromApollo(body: unknown): Priced<Company[]> & { total: number } {
  const b = (body ?? {}) as { organizations?: unknown[]; accounts?: unknown[]; pagination?: { total_entries?: unknown }; total_entries?: unknown };
  const rows = [...(b.organizations ?? []), ...(b.accounts ?? [])];
  const seen = new Set<string>();
  const value = rows.flatMap((row): Company[] => {
    const o = (row ?? {}) as Record<string, unknown>;
    const name = str(o.name);
    const domain = (str(o.primary_domain) ?? str(o.website_url) ?? str(o.domain))?.toLowerCase().replace(/^https?:\/\/(www\.)?/, "").replace(/^www\./, "").replace(/[/?#].*$/, "");
    if (!name || !domain || seen.has(domain)) return [];
    seen.add(domain);
    const employees = num(o.estimated_num_employees ?? o.num_employees ?? o.employee_count);
    return [{
      name, domain, industry: str(o.industry), linkedinUrl: str(o.linkedin_url),
      city: str(o.city) ?? str(o.organization_city),
      employees, size: employees ? String(employees) : undefined,
    }];
  });
  const total = num(b.pagination?.total_entries ?? b.total_entries) ?? value.length;
  return { value, costMicro: 0, total };
}

/** Saudi cities by their English and Arabic names, to keep a search to the city it asked for. */
const CITIES: string[][] = [
  ["riyadh", "الرياض"], ["jeddah", "jidda", "جدة", "جده"], ["mecca", "makkah", "مكة"], ["medina", "madinah", "المدينة"],
  ["dammam", "الدمام"], ["khobar", "الخبر"], ["dhahran", "الظهران"], ["taif", "الطائف"], ["abha", "أبها"], ["tabuk", "تبوك"],
  ["buraidah", "بريدة"], ["hail", "حائل"], ["jazan", "jizan", "جازان"], ["najran", "نجران"], ["al kharj", "الخرج"], ["qatif", "القطيف"],
  ["jubail", "الجبيل"], ["yanbu", "ينبع"], ["al ula", "alula", "العلا"], ["khamis mushait", "خميس مشيط"], ["al ahsa", "hofuf", "الأحساء", "الهفوف"],
];

/**
 * Drop places a maps search returned from another city than the one the query
 * names ("cafés in Riyadh" also brings back a few in Al Kharj). Places with no
 * city, and queries naming none, are kept as they are.
 */
export function placesInCity(places: Place[], q: string): Place[] {
  const query = q.toLowerCase();
  const city = CITIES.find((names) => names.some((n) => query.includes(n)));
  if (!city) return places;
  return places.filter((p) => !p.city || city.some((n) => p.city!.toLowerCase().includes(n)));
}

function num(v: unknown): number | undefined {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v.replace(/[,\s]/g, "")) : NaN;
  return Number.isFinite(n) ? n : undefined;
}

export interface SimilarCompany { name: string; domain: string; industry?: string; keywords: string[] }

/** A work email resolved to a person — no phone, no personal email. */
export interface EmailPerson { name: string; firstName: string; title: string; company: string; companyDomain: string; industry?: string; seniority?: string; department?: string; decisionMaker: boolean }

/** A free preview row: enough to judge fit, nothing to contact. */
/**
 * Apollo masks surnames as "Al***n", but leaves a very short one ("Dar")
 * whole. A preview never shows a full surname, so anything unmasked keeps its
 * first letter only.
 */
export function maskSurname(s: string | undefined): string {
  const t = (s ?? "").trim();
  if (!t || t.includes("*")) return t;
  return `${[...t][0]}***`;
}

export interface PreviewPerson { id: string; firstName: string; lastMasked: string; title: string; company: string; companyDomain?: string; hasEmail: boolean }

/** What Unlock returns for a previewed person. */
export interface UnlockedPerson {
  name: string; title: string; linkedinUrl?: string; email?: string; emailStatus: "valid" | "risky" | "not_found";
  company: string; companyDomain?: string; city?: string; country?: string; seniority?: string;
}

/** Company news from either provider shape: flat articles, or PredictLeads events. */
export function companyNews(articles: unknown): Signal[] {
  if (!Array.isArray(articles)) return [];
  return articles.flatMap((a): Signal[] => {
    const x = (a ?? {}) as Record<string, unknown>;
    const at = (x.attributes ?? x) as Record<string, unknown>;
    const title = str(at.title) ?? str(at.headline) ?? str(at.summary);
    if (!title) return [];
    const url = str(x.url) ?? str(at.url) ?? "";
    return [{
      kind: "news", title: title.slice(0, 200), url,
      source: str(x.publisher) ?? str(at.publisher) ?? (url ? hostOf(url) : "PredictLeads"),
      date: isoDate(str(x.published_date) ?? str(at.published_date) ?? str(at.effective_date) ?? str(at.found_at)),
      snippet: (str(x.ai_summary) ?? str(at.summary))?.slice(0, 280),
    }];
  });
}

const SAUDI = /saudi|ksa|riyadh|jeddah|jiddah|dammam|khobar|makkah|mecca|madinah|medina|taif|tabuk|abha|السعود|الرياض|جدة/i;

/** Open jobs as hiring signals: Saudi postings first, most recent first. */
export function companyJobs(jobs: unknown, limit: number): Signal[] {
  if (!Array.isArray(jobs)) return [];
  const rows = jobs.flatMap((j): (Signal & { local: boolean })[] => {
    const x = (j ?? {}) as Record<string, unknown>;
    const title = str(x.job_title) ?? str(x.title);
    if (!title) return [];
    const where = str(x.location_raw) ?? str(x.location) ?? "";
    const url = str(x.application_link) ?? str(x.job_board_link) ?? str(x.url) ?? "";
    return [{ kind: "hiring", title: title.slice(0, 160), url, source: where || (url ? hostOf(url) : "jobs"), date: isoDate(str(x.date_posted) ?? str(x.posted_at)), local: SAUDI.test(where) }];
  });
  return rows.sort((a, b) => Number(b.local) - Number(a.local) || (b.date ?? "").localeCompare(a.date ?? ""))
    .slice(0, Math.max(1, Math.ceil(limit / 2))).map(({ local: _l, ...s }) => s);
}

/** LeadMagic employee rows → people, with level and department kept for filtering. */
export function employeesFrom(rows: unknown, domain: string): FoundPerson[] {
  if (!Array.isArray(rows)) return [];
  // Providers can list one person twice ("C-D" and "CFO"): one row each, by
  // LinkedIn profile or name, keeping the more descriptive title.
  const seen = new Map<string, FoundPerson>();
  for (const p of parseEmployees(rows, domain)) {
    const k = p.profileUrl ?? p.name.toLowerCase().replace(/\s+/g, " ").trim();
    const prev = seen.get(k) ?? seen.get(p.name.toLowerCase().replace(/\s+/g, " ").trim());
    if (!prev) { seen.set(k, p); seen.set(p.name.toLowerCase().replace(/\s+/g, " ").trim(), p); }
    else if (titleScore(p.title) > titleScore(prev.title)) Object.assign(prev, p);
  }
  return [...new Set(seen.values())];
}

/** A title that names a role ("CFO", "Head of …") beats an opaque one ("C-D"); then the longer. */
const titleScore = (t: string) => (/\b(c[a-z]o|ceo|cfo|coo|cto|cio|vp|vice|head|director|manager|founder|chief|partner|lead)\b/i.test(t) ? 100 : 0) + t.length;

function parseEmployees(rows: unknown[], domain: string): FoundPerson[] {
  return rows.flatMap((r): FoundPerson[] => {
    const x = (r ?? {}) as Record<string, unknown>;
    const name = str(x.full_name) ?? [str(x.first_name), str(x.last_name)].filter(Boolean).join(" ");
    if (!name) return [];
    return [{
      name, title: str(x.title) ?? "", company: str(x.company_name) ?? "", companyDomain: str(x.website) ?? domain,
      profileUrl: cleanUrl(str(x.profile_url)), location: str(x.country_code), servedBy: "leadmagic",
      level: str(x.job_level), department: str(x.job_function),
    }];
  });
}
