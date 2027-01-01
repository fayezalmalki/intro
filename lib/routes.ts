/**
 * Which paths require a signed-in visitor.
 *
 * Kept apart from middleware.ts so it can be tested without pulling Better Auth
 * (and, through it, the Edge runtime shims) into the test environment.
 */
const PROTECTED_PREFIXES = ["/home", "/requests", "/am", "/new", "/welcome", "/activate", "/search", "/leads", "/outreach", "/billing", "/settings", "/team", "/unlock"];

/**
 * "/" is the public landing and stays open — it is the entire pitch, and a
 * visitor who has not signed up yet is exactly who it is for. Intake lives at
 * /new and is protected, because a request belongs to an account from the
 * moment it is created.
 */
export function isProtected(pathname: string): boolean {
  return PROTECTED_PREFIXES.some((p) => pathname.startsWith(p));
}

/** Public pages whose unprefixed URL is English (their Arabic twin is under /ar, or ?lang=ar). */
const ENGLISH_FIRST = ["/", "/about", "/pricing", "/examples", "/places", "/gtm", "/v2"];

/**
 * The language of a page, for <html lang dir>: ?lang= wins, then the /ar
 * prefix, then the English-first public pages. Everything else (the app,
 * sign-in, the legal pages) is Arabic first, as it always was.
 */
export function pageLang(pathname: string, search = ""): "ar" | "en" {
  const lang = new URLSearchParams(search).get("lang");
  if (lang === "ar" || lang === "en") return lang;
  if (pathname === "/ar" || pathname.startsWith("/ar/")) return "ar";
  return ENGLISH_FIRST.some((p) => pathname === p || (p !== "/" && pathname.startsWith(`${p}/`))) ? "en" : "ar";
}

/** The request header middleware.ts passes the page language in, read by app/layout.tsx. */
export const LANG_HEADER = "x-intro-lang";
