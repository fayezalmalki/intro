import { ImageResponse } from "next/og";
import * as repo from "@/lib/db/repo";
import { hasArabic } from "@/lib/search/arabic";
import { isShareId, type SharedPeople, type SharedResult, type SharedSimilar } from "@/lib/share";

export const dynamic = "force-dynamic";

/**
 * The social card for a shared answer (1200×630), the picture X and LinkedIn
 * show under the link. It carries roles, companies and counts only — never a
 * person's name, masked or not — so the card says what was found without
 * naming anyone.
 *
 * The card is in English: the image renderer's bundled font has no Arabic, and
 * it does not shape Arabic text. Arabic input is left off the card rather than
 * drawn as broken glyphs; the page itself is in the visitor's language.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const r = isShareId(id) ? await repo.getShared(id, { count: false }) : null;
  const card = r ? cardOf(r) : { label: "INTRO · TOOLS", title: "Find who to talk to in Saudi.", lines: [], total: "" };

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", padding: "64px 72px", background: "#141613", color: "#f4f4f1", position: "relative", fontFamily: "sans-serif" }}>
        <div style={{ position: "absolute", top: -220, right: -220, width: 640, height: 640, borderRadius: 640, background: "radial-gradient(circle, rgba(95,174,140,0.38) 0%, rgba(95,174,140,0) 68%)" }} />
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 22, letterSpacing: 5, color: "#9fd3b9" }}>
          <div style={{ width: 12, height: 12, borderRadius: 12, background: "#e2583e" }} />
          {card.label}
        </div>
        <div style={{ display: "flex", marginTop: 34, fontSize: card.title.length > 42 ? 56 : 68, lineHeight: 1.08, letterSpacing: -2, maxWidth: 1000 }}>{card.title}</div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 40 }}>
          {card.lines.map((line) => (
            <div key={line} style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 28, color: "rgba(244,244,241,0.78)" }}>
              <div style={{ width: 8, height: 8, borderRadius: 8, background: "rgba(244,244,241,0.4)" }} />
              {line}
            </div>
          ))}
        </div>
        <div style={{ display: "flex", marginTop: "auto", justifyContent: "space-between", alignItems: "flex-end", fontSize: 26 }}>
          <div style={{ display: "flex", color: "rgba(244,244,241,0.6)" }}>{card.total}</div>
          <div style={{ display: "flex", fontSize: 34, letterSpacing: -0.5 }}>intro.sa</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, headers: { "cache-control": "public, max-age=3600" } },
  );
}

/** The Latin part of a name, or nothing: "نادي الهلال - Al-Hilal Saudi Club" → "Al-Hilal Saudi Club". */
const latin = (s: string | undefined) => {
  if (!s) return undefined;
  if (!hasArabic(s)) return s.trim() || undefined;
  return s.split(/\s[-–|·]\s|[()]/).map((x) => x.trim()).find((x) => x && !hasArabic(x) && /[a-z]/i.test(x));
};
const same = (a: string, b: string) => a.trim().toLowerCase().replace(/\s+/g, " ") === b.trim().toLowerCase().replace(/\s+/g, " ");
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

function cardOf(r: SharedResult): { label: string; title: string; lines: string[]; total: string } {
  const q = latin(r.query);
  if (r.tool === "similar") {
    const d = r.data as SharedSimilar;
    return {
      label: "INTRO · COMPANIES LIKE THIS",
      title: q ? `Companies like ${clip(q, 40)} in Saudi` : "Lookalike companies in Saudi",
      lines: d.companies.map((c) => latin(c.name) ?? c.domain).slice(0, 4).map((x) => clip(x, 60)),
      total: `${d.total.toLocaleString("en")} found`,
    };
  }
  const d = r.data as SharedPeople;
  // Roles and companies only: no names on the card. A role that only repeats
  // the question is left off, so the line says where it is held.
  const roles = d.people
    .map((p) => [latin(p.title), latin(p.company)].filter((x): x is string => Boolean(x) && !(q && same(x!, q))).join(" · "))
    .filter(Boolean).filter((x, i, all) => all.indexOf(x) === i).slice(0, 4).map((x) => clip(x, 64));
  if (r.tool === "company") {
    const c = d.company;
    const name = latin(c?.name) ?? q ?? "A company";
    return {
      label: "INTRO · READ A COMPANY",
      title: clip(`${name}, read by Intro`, 60),
      lines: [(latin(c?.description) ? clip(latin(c?.description)!, 90) : undefined), ...roles].filter((x): x is string => Boolean(x)).slice(0, 4),
      total: [latin(c?.industry), c?.size && `${c.size} people`, c?.founded && `founded ${c.founded}`].filter(Boolean).join(" · "),
    };
  }
  return {
    label: "INTRO · WHO HOLDS THIS ROLE",
    title: q ? `Who holds “${clip(q, 36)}” in Saudi` : "Who holds this role in Saudi",
    lines: roles,
    total: `${d.total.toLocaleString("en")} people found`,
  };
}
