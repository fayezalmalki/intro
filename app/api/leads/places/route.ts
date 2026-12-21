import { cleanTags, type ManualLead } from "@/lib/crm";
import * as repo from "@/lib/db/repo";
import { cleanDomain } from "@/lib/pending";
import { apiAccount } from "@/lib/search/http";

export const dynamic = "force-dynamic";

/** One save keeps at most this many places (a search shows 20). */
const MAX = 50;

const clip = (v: unknown, n: number) => String(v ?? "").trim().slice(0, n);

/**
 * POST { places, q, listId? } → { saved, skipped, ids }: places from Find places kept as
 * leads, one per place, tagged "maps" (and the city), with phone, website,
 * rating and the Google Maps link in the note. The person behind each place
 * isn't known yet, so the lead carries the place's own name until enrichment
 * or a search finds who decides. A place already saved (same name) is skipped.
 */
export async function POST(request: Request) {
  const account = await apiAccount(request);
  if (account instanceof Response) return account;
  const b = (await request.json().catch(() => ({}))) as { places?: unknown; q?: unknown; listId?: unknown };
  // Onto one of the account's own lists, when asked; otherwise All leads only.
  const listId = typeof b.listId === "string" && (await repo.getLeadList(account.id, b.listId)) ? b.listId : undefined;
  const rows = (Array.isArray(b.places) ? b.places : []).slice(0, MAX) as Record<string, unknown>[];
  const known = new Set((await repo.listLeads(account.id)).map((l) => l.person.company.trim().toLowerCase()));
  const leads: ManualLead[] = [];
  let skipped = 0;
  for (const p of rows) {
    const name = clip(p.name, 120);
    if (!name || known.has(name.toLowerCase())) { skipped++; continue; }
    known.add(name.toLowerCase());
    const website = clip(p.website, 300);
    const maps = clip(p.mapsUrl, 400);
    const rating = Number(p.rating), reviews = Number(p.reviews);
    const note = [
      clip(p.address, 300),
      Number.isFinite(rating) && rating > 0 ? `★ ${rating}${Number.isFinite(reviews) && reviews > 0 ? ` (${reviews})` : ""}` : "",
      website, /^https:\/\/www\.google\.com\/maps\//.test(maps) ? maps : "",
      b.q ? `Find places: ${clip(b.q, 120)}` : "",
    ].filter(Boolean).join("\n");
    leads.push({
      name, company: name,
      title: clip(p.category, 160) || undefined,
      phone: clip(p.phone, 40).replace(/[^\d+\s()-]/g, "") || undefined,
      companyDomain: (website && !/instagram\.com|facebook\.com|tiktok\.com|x\.com|twitter\.com|linktr\.ee/i.test(website) ? cleanDomain(website) : null) ?? undefined,
      tags: cleanTags(["maps", clip(p.city, 30)]),
      note: note || undefined,
      stage: "saved",
      listId,
    });
  }
  const ids = await repo.createManualLeads(account.id, leads, "import");
  return Response.json({ saved: ids.length, skipped, ids });
}
