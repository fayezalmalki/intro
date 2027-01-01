import { unpackRow } from "./unlock-row";

/**
 * What a signed-out visitor was about to do, kept across sign-in.
 *
 * The landing's search box sends a visitor to /start, which remembers the app
 * path they asked for (a search that runs on arrival, or a first request) in a
 * cookie before sending them to sign in. The URL carries it too (`?next=`),
 * but a URL is lost the moment someone closes the tab and comes back later
 * through "Sign in"; the cookie is not. /resume reads it after sign-in.
 */

export const PENDING_COOKIE = "intro_pending";
export const PENDING_MAX_AGE = 60 * 60 * 24 * 7;

/** Only these app paths may be resumed: never an arbitrary or external URL. */
const RESUMABLE = ["/search", "/new", "/home", "/leads", "/outreach", "/requests", "/unlock"];

export function isResumable(path: string | null | undefined): path is string {
  if (!path || !path.startsWith("/") || path.startsWith("//") || path.length > 1000) return false;
  const pathname = path.split(/[?#]/)[0];
  return RESUMABLE.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/** The cookie's value from a raw Cookie header, or undefined. */
export function pendingFromCookieHeader(header: string | null | undefined): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const [name, ...rest] = part.trim().split("=");
    if (name !== PENDING_COOKIE) continue;
    try {
      const value = decodeURIComponent(rest.join("="));
      return isResumable(value) ? value : undefined;
    } catch {
      return undefined;
    }
  }
  return undefined;
}

/**
 * What a visitor at sign-in is on their way to, so the page can say it is
 * kept: their own words for a search or request, a company's website, or the
 * person they chose to unlock. Null when they just came to sign in. `next` is
 * /login's own parameter: usually /resume?to=<app path>.
 */
export function pendingLabel(next: string | null | undefined, cookie?: string): { kind: "search" | "company" | "unlock"; text: string } | null {
  let path = next ?? "";
  if (path.startsWith("/resume")) path = new URLSearchParams(path.split("?")[1] ?? "").get("to") ?? cookie ?? "";
  if (!isResumable(path) && !/^\/company\/[a-z0-9.-]+(\?|$)/.test(path)) return null;
  const [pathname, query] = path.split("?");
  const params = new URLSearchParams(query ?? "");
  if (pathname === "/unlock") {
    const row = unpackRow(params.get("row") ?? "");
    return row ? { kind: "unlock", text: [row.firstName, row.title].filter(Boolean).join(", ") } : null;
  }
  if (pathname.startsWith("/company/")) return { kind: "company", text: pathname.slice("/company/".length) };
  const q = (params.get("q") ?? "").trim();
  return q ? { kind: "search", text: q.length > 120 ? `${q.slice(0, 117)}…` : q } : null;
}

const MODES = new Set(["companies", "people", "person", "news"]);
const MARKETS = /^[A-Z]{2}$/;

/**
 * The app path for a /start request. `to=new` opens a first request with the
 * sentence carried; anything else is a search that runs on arrival.
 */
export function pathForStart(params: URLSearchParams): string {
  const lang = params.get("lang") === "en" ? "en" : "ar";
  const q = (params.get("q") ?? "").trim().slice(0, 300);
  if (params.get("to") === "new") {
    const url = new URLSearchParams({ lang });
    if (q) url.set("q", q);
    return `/new?${url}`;
  }
  if (params.get("to") === "unlock") {
    // A previewed person the visitor clicked Unlock on before signing in
    // (v2 landing): /unlock opens it the moment they are in.
    const row = params.get("row") ?? "";
    return /^[A-Za-z0-9_-]{8,1200}$/.test(row) ? `/unlock?${new URLSearchParams({ lang, row })}` : `/home?lang=${lang}`;
  }
  if (params.get("to") === "company" || params.get("mode") === "company") {
    const domain = cleanDomain(params.get("domain") ?? q);
    return domain ? `/company/${domain}?lang=${lang}` : `/home?lang=${lang}`;
  }
  if (!q) return `/home?lang=${lang}`;
  const mode = MODES.has(params.get("mode") ?? "") ? params.get("mode")! : "companies";
  const market = MARKETS.test(params.get("market") ?? "") ? params.get("market")! : "SA";
  return `/search?${new URLSearchParams({ lang, mode, market, q, run: "1" })}`;
}

/** "https://www.Foodics.com/en" → "foodics.com"; null when it isn't a domain. */
export function cleanDomain(raw: string): string | null {
  const d = raw.trim().toLowerCase().replace(/^[a-z]+:\/\//, "").replace(/^www\./, "").split(/[/?#\s]/)[0];
  return /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(d) && d.length <= 100 ? d : null;
}
