import directory from "@/data/companies-sa.json";
import type { DirectoryCompany } from "./directory";
import { goalById, type CampaignGoal } from "./goals";
import { findTargets } from "./targets";

/** The lists the landing shows, in order: one per kind of buyer. */
export const SHOWCASE = ["enterprise", "banks", "pif", "big_tech", "hiring", "listed", "retail", "logistics", "hotels"];

const BUNDLED = (directory as { companies: DirectoryCompany[] }).companies.map((c) => ({ ...c, source: "careers" as const }));

export interface ShowcaseItem {
  goal: CampaignGoal;
  /** Companies on the list today, from the bundled directory; null for city lists, which fill from Google Maps. */
  count: number | null;
  /** A few names on it, for the card. */
  names: { en: string; ar: string }[];
}

/** Each showcased list with its size and first names. Pure: no database, no provider. */
export function showcase(): ShowcaseItem[] {
  return SHOWCASE.map((id) => goalById(id)!).map((goal) => {
    if (goal.query.places) return { goal, count: null, names: [] };
    const r = findTargets(BUNDLED, goal, { limit: 3 });
    return { goal, count: r.total, names: r.companies.map((c) => ({ en: c.name, ar: c.nameAr ?? c.name })) };
  });
}

/** How many companies the directory starts with. */
export const DIRECTORY_SIZE = BUNDLED.length;
