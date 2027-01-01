"use client";

import { useCallback, useRef, useState } from "react";
import type { PreviewRow } from "@/components/app/PreviewList";
import type { CompanyRead, Place, SimilarCompany } from "@/lib/sourcing/treg";
import { TOOLS_PAGE, type ToolKind, type ToolLang } from "@/lib/site/tools";
import type { ToolResult } from "./ToolAnswer";
import { track } from "./track";

/** The tools that answer on the page; the GTM plan has its own (/gtm/<domain>). */
export type RunKind = Exclude<ToolKind, "gtm">;

/** Where the visitor goes to see everything: sign in, then the same search runs on arrival (app/start). */
export function startUrl(kind: RunKind | "wide", q: string, lang: ToolLang): string {
  if (kind === "places") return `/start?${new URLSearchParams({ lang, to: "new", q: TOOLS_PAGE[lang].run.placesSeed(q) })}`;
  if (kind === "people") return `/start?${new URLSearchParams({ lang, mode: "people", q, market: "SA" })}`;
  if (kind === "wide") return `/start?${new URLSearchParams({ lang, to: "new", q })}`;
  return `/start?${new URLSearchParams({ lang, to: "company", domain: q })}`;
}

/** Asks one free tool, signed out or in. Never throws: every outcome is a ToolResult the page can show. */
async function ask(kind: RunKind, q: string, lang: ToolLang): Promise<ToolResult> {
  const path = kind === "places" ? "/api/places" : kind === "similar" ? "/api/similar" : "/api/preview";
  const body = kind === "places" ? { q, market: "SA", lang }
    : kind === "similar" ? { domain: q, market: "SA", share: true, lang }
    : kind === "company" ? { kind: "company", domain: q, market: "SA", share: true, lang }
    : { kind: "people", describe: q, market: "SA", share: true, lang };
  try {
    const r = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    if (r.status === 429) return { kind: "cap" };
    // A sentence naming a sector needs the full search, which is behind sign-in.
    if (r.status === 422) return { kind: "wide" };
    if (!r.ok) return { kind: r.status === 400 ? "none" : "error" };
    if (kind === "places") {
      const j = (await r.json()) as { places: Place[] };
      return j.places.length ? { kind: "places", places: j.places, q } : { kind: "none" };
    }
    if (kind === "similar") {
      const j = (await r.json()) as { companies: SimilarCompany[]; total: number; shareId?: string };
      return j.companies.length ? { kind: "similar", companies: j.companies, total: j.total, shareId: j.shareId } : { kind: "none" };
    }
    const j = (await r.json()) as { people: PreviewRow[]; total: number; more: number; company?: CompanyRead | null; shareId?: string };
    return j.people.length || j.company ? { kind: "people", rows: j.people, total: j.total, more: j.more, company: j.company, shareId: j.shareId } : { kind: "none" };
  } catch {
    return { kind: "error" };
  }
}

const STEP = { places: "Answer shown", people: "Answer shown", similar: "Answer shown", none: "Nothing found", wide: "Needs account", cap: "Free limit reached" } as const;

export interface Answer { kind: RunKind | "wide"; q: string; result: ToolResult }

/** One running tool at a time: what was asked, whether it is busy, and its answer. A newer ask wins over a slower older one. */
export function useTool(lang: ToolLang) {
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const latest = useRef(0);

  const run = useCallback(async (kind: RunKind | "wide", raw: string) => {
    const q = raw.trim();
    if (!q) return;
    const id = ++latest.current;
    setAnswer(null);
    setBusy(true);
    track("Search run");
    const result: ToolResult = kind === "wide" ? { kind: "wide" } : await ask(kind, q, lang);
    if (id !== latest.current) return;
    if (result.kind !== "error") track(STEP[result.kind]);
    setAnswer({ kind, q, result });
    setBusy(false);
  }, [lang]);

  const clear = useCallback(() => { latest.current++; setAnswer(null); setBusy(false); }, []);
  return { busy, answer, run, clear };
}
