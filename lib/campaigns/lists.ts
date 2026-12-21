import { cleanDomain } from "./directory";
import { goalById } from "./goals";
import { cleanTargeting, type Targeting } from "./targeting";

/** The editable fields of a list, from an untrusted body; absent fields stay absent. */
export function listInput(b: Record<string, unknown>) {
  const out: { name?: string; goal?: string | null; targeting?: Targeting; companies?: string[]; expected?: number | null } = {};
  if (typeof b.name === "string") out.name = b.name.trim().slice(0, 80);
  if ("goal" in b) out.goal = goalById(typeof b.goal === "string" ? b.goal : null)?.id ?? null;
  if ("targeting" in b) out.targeting = cleanTargeting(b.targeting);
  if (Array.isArray(b.companies)) out.companies = [...new Set(b.companies.map((d) => cleanDomain(String(d))).filter((d): d is string => Boolean(d)))].slice(0, 500);
  if ("expected" in b) out.expected = Number.isFinite(Number(b.expected)) && b.expected !== null ? Math.max(0, Math.round(Number(b.expected))) : null;
  return out;
}
