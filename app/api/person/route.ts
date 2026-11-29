import * as repo from "@/lib/db/repo";
import { isWorkEmail, sameLevel } from "@/lib/goal";
import { rankPreview } from "@/lib/preview";
import { previewGate } from "@/lib/preview-gate";
import { apiAccount } from "@/lib/search/http";
import type { EmailPerson, PreviewPerson } from "@/lib/sourcing/treg";

export const dynamic = "force-dynamic";

/**
 * POST { email } → { person, self?, teammates, total }: who a work email
 * belongs to, and people at the same level in the same company (free
 * preview rows, unlockable). Personal mailboxes are refused. Counts as a
 * preview; costs us ~$0.001.
 */
export async function POST(request: Request) {
  const account = await apiAccount(request);
  if (account instanceof Response) return account;
  const { email } = (await request.json().catch(() => ({}))) as { email?: string };
  const e = String(email ?? "").trim().toLowerCase();
  if (!isWorkEmail(e)) return Response.json({ error: "personal_email" }, { status: 400 });
  const gate = await previewGate(account);
  if (gate instanceof Response) return gate;

  let person: EmailPerson | null = null;
  let rows: PreviewPerson[] = [];
  let total = 0;
  if (!gate.treg) {
    const d = e.split("@")[1];
    person = { name: "Noura Alsaud", firstName: "Noura", title: "Head of Claims", company: d.split(".")[0], companyDomain: d, seniority: "head", department: "operations", decisionMaker: true };
    rows = [["Noura", "Al***d", "Head of Claims"], ["Reem", "Al***i", "Head of Procurement"], ["Majed", "Al***i", "Head of Product"]].map(([f, l, t], i) => ({ id: `dev-team-${i}`, firstName: f, lastMasked: l, title: t, company: d.split(".")[0], companyDomain: d, hasEmail: true }));
    total = rows.length;
  } else {
    try {
      person = (await gate.treg.personFromEmail(e, { maxCostUsd: 0.01, idempotencyKey: `person:${gate.key}:${e}` })).value;
      if (person) {
        const r = await gate.treg.previewPeople({ domains: [person.companyDomain], seniorities: sameLevel(person.seniority, person.title), perPage: 30 }, { maxCostUsd: 0.01, idempotencyKey: `team:${gate.key}:${person.companyDomain}:${person.seniority ?? ""}` });
        rows = r.value; total = r.total;
      }
    } catch (error) {
      console.error(`[person] lookup failed: ${String((error as Error)?.message ?? error).slice(0, 200)}`);
      return Response.json({ error: "upstream" }, { status: 502 });
    }
  }
  await repo.recordPreview([gate.scope], "people");
  if (!person) return Response.json({ person: null, teammates: [], total: 0 });
  const ranked = rankPreview(rows);
  const self = ranked.find((p) => p.firstName.toLowerCase() === person!.firstName.toLowerCase() && (!p.title || !person!.title || p.title.toLowerCase().includes(person!.title.toLowerCase().split(" ")[0])));
  return Response.json({ person, self: self ?? null, teammates: ranked.filter((p) => p !== self), total });
}
