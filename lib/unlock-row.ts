/**
 * A previewed person, packed into a URL so an Unlock clicked before sign-in
 * survives the trip through /start → /login → /unlock. Only the masked
 * preview fields travel (never a name or email); /api/unlock re-checks them.
 */
export type UnlockRow = { id: string; firstName: string; lastMasked: string; title: string; company: string; companyDomain?: string; market?: string };

const b64url = (s: string) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64url = (s: string) => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));

export function packRow(r: UnlockRow): string {
  const { id, firstName, lastMasked, title, company, companyDomain, market } = r;
  return b64url(JSON.stringify({ id, firstName, lastMasked, title: title.slice(0, 120), company: company.slice(0, 120), companyDomain, market }));
}

export function unpackRow(s: string): UnlockRow | null {
  try {
    const r = JSON.parse(unb64url(s)) as Partial<UnlockRow>;
    if (typeof r.id !== "string" || !/^[A-Za-z0-9_-]{6,64}$/.test(r.id) || typeof r.firstName !== "string" || !r.firstName) return null;
    return { id: r.id, firstName: r.firstName.slice(0, 80), lastMasked: String(r.lastMasked ?? "").slice(0, 40), title: String(r.title ?? ""), company: String(r.company ?? ""), companyDomain: r.companyDomain ? String(r.companyDomain) : undefined, market: r.market ? String(r.market) : undefined };
  } catch {
    return null;
  }
}
