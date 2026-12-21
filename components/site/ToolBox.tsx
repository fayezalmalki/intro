"use client";

import { Fragment, useEffect, useRef, useState, type FormEvent } from "react";
import type { PreviewRow } from "@/components/app/PreviewList";
import type { CompanyRead, Place, SimilarCompany } from "@/lib/sourcing/treg";
import { RESULT_PAGE, TOOLS_PAGE, type Tool, type ToolLang } from "@/lib/site/tools";
import { sharePath } from "@/lib/share";
import { ShareBar, ToolAnswer, type ToolResult } from "./ToolAnswer";
import { Icon, cx } from "./ui";

/**
 * One tool on the front door, in the ffm.sa card style: a dark box with a glow,
 * a status line, the title, one sentence and the tool's own input. Live tools
 * run in place against the public, capped endpoints and show their answer
 * in a full-width panel right after the box; the GTM plan opens its own page
 * (/gtm/<domain>), which is already public and cached. "Soon" boxes are
 * dimmed and inert.
 *
 * The answer is a sibling of the box, not a child, so the box keeps its size:
 * the grid packs densely, and the answer spans both columns below the row the
 * box is on, instead of stretching the box and leaving its neighbour alone.
 *
 * Signed in, the rows carry the app's own Unlock (one credit each); signed
 * out, they are masked and the way on is sign-in.
 *
 * Every answer is also kept as a shareable page (/r/<id>, see lib/share.ts):
 * the panel offers the link and a post on X, the bio-link growth loop.
 */
const RUN_EVENT = "intro:run-tool";

/**
 * Runs a tool box on this page from elsewhere on it (a flow's "Try step 1
 * free"): the box scrolls into view and runs `q`, or, with no `q`, puts the
 * cursor in its input for the visitor's own website.
 */
export function runTool(slug: string, q?: string) {
  window.dispatchEvent(new CustomEvent(RUN_EVENT, { detail: { slug, q } }));
}

export function ToolBox({ tool, lang, signedIn, wide }: { tool: Tool; lang: ToolLang; signedIn: boolean; /** Spans both columns (the odd one out in the last row). */ wide?: boolean }) {
  const page = TOOLS_PAGE[lang];
  const t = tool.copy[lang];
  const live = tool.status === "live";
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ToolResult | null>(null);
  const [asked, setAsked] = useState("");
  const box = useRef<HTMLElement>(null);
  const input = useRef<HTMLInputElement>(null);

  // Where the visitor goes to see everything: sign in, then the same search runs on arrival.
  const startUrl = (q = asked) => tool.kind === "places"
    ? `/start?${new URLSearchParams({ lang, to: "new", q: page.run.placesSeed(q) })}`
    : `/start?${new URLSearchParams(tool.kind === "people" ? { lang, mode: "people", q, market: "SA" } : { lang, to: "company", domain: q })}`;

  async function run(e: FormEvent<HTMLFormElement>) {
    if (tool.kind === "gtm") return; // a plain GET to /gtm, which redirects to the plan
    e.preventDefault();
    await ask(q);
  }

  // Asked to run from a flow above (runTool).
  const askRef = useRef(ask);
  askRef.current = ask;
  useEffect(() => {
    const on = (e: Event) => {
      const { slug, q: text } = (e as CustomEvent<{ slug: string; q?: string }>).detail;
      if (slug !== tool.slug) return;
      box.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      if (text && tool.kind !== "gtm") { setQ(text); void askRef.current(text); }
      else input.current?.focus({ preventScroll: true });
    };
    window.addEventListener(RUN_EVENT, on);
    return () => window.removeEventListener(RUN_EVENT, on);
  }, [tool.slug, tool.kind]);

  // An example linked here (/?run=places&q=…, lib/site/examples.ts): run it on arrival.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const text = p.get("q")?.trim();
    if (p.get("run") !== tool.slug || !text || tool.kind === "gtm") return;
    setQ(text);
    void askRef.current(text);
    box.current?.scrollIntoView({ block: "start" });
  }, [tool.slug, tool.kind]);

  async function ask(q: string) {
    if (!q.trim() || busy) return;
    setBusy(true); setResult(null); setAsked(q.trim());
    try {
      if (tool.kind === "places") {
        const r = await fetch("/api/places", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ q, market: "SA", lang }) });
        if (r.status === 429) { setResult({ kind: "cap" }); return; }
        if (!r.ok) { setResult({ kind: r.status === 400 ? "none" : "error" }); return; }
        const j = (await r.json()) as { places: Place[] };
        setResult(j.places.length ? { kind: "places", places: j.places, q: q.trim() } : { kind: "none" });
        return;
      }
      const similar = tool.kind === "similar";
      const r = await fetch(similar ? "/api/similar" : "/api/preview", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...(similar ? { domain: q } : tool.kind === "company" ? { kind: "company", domain: q } : { kind: "people", describe: q }), market: "SA", share: true, lang }),
      });
      if (r.status === 429) { setResult({ kind: "cap" }); return; }
      // A sentence naming a sector needs the full search, which is behind sign-in.
      if (r.status === 422) { window.location.href = startUrl(q); return; }
      if (!r.ok) { setResult({ kind: r.status === 400 ? "none" : "error" }); return; }
      if (similar) {
        const j = (await r.json()) as { companies: SimilarCompany[]; total: number; shareId?: string };
        setResult(j.companies.length ? { kind: "similar", companies: j.companies, total: j.total, shareId: j.shareId } : { kind: "none" });
      } else {
        const j = (await r.json()) as { people: PreviewRow[]; total: number; more: number; company?: CompanyRead | null; shareId?: string };
        setResult(j.people.length || j.company ? { kind: "people", rows: j.people, total: j.total, more: j.more, company: j.company, shareId: j.shareId } : { kind: "none" });
      }
    } catch {
      setResult({ kind: "error" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Fragment>
    <article
      ref={box}
      id={tool.slug}
      data-testid={`tool-${tool.slug}`}
      className={cx("relative flex scroll-mt-24 flex-col overflow-hidden p-7 sm:p-8", wide && "sm:col-span-2")}
      style={{ background: "#141613", color: "#f4f4f1", border: "1px solid #2a2d28" }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-[130px] h-[340px] w-[340px] rounded-full -end-[130px]"
        style={{ background: "radial-gradient(circle, rgba(95,174,140,0.32) 0%, rgba(95,174,140,0) 68%)", opacity: live ? 1 : 0.3 }}
      />
      <div className="relative flex h-full flex-col">
        <div className="mb-5 flex items-center gap-2.5">
          <span className="h-[7px] w-[7px] rounded-full" style={{ background: live ? "#e2583e" : "rgba(244,244,241,0.35)" }} />
          <span className="font-mono text-[10.5px] tracking-[0.2em] uppercase" style={{ color: live ? "#9fd3b9" : "rgba(244,244,241,0.45)" }}>
            {live ? `${page.live} · ${page.free}` : page.soon}
          </span>
        </div>
        <h2 className="display font-display text-[24px] leading-[1.15] font-medium tracking-[-0.6px]" style={{ opacity: live ? 1 : 0.72 }}>{t.title}</h2>
        <p className="mt-3 max-w-[46ch] text-[14.5px] leading-[1.65] rtl:leading-[1.8]" style={{ color: live ? "rgba(244,244,241,0.66)" : "rgba(244,244,241,0.45)" }}>{t.desc}</p>

        {live && (
          <form action={tool.kind === "gtm" ? "/gtm" : undefined} method="get" onSubmit={(e) => void run(e)} className={cx("mt-auto flex items-center gap-2 pt-7", wide && "sm:max-w-[calc(50%-8px)]")}>
            {tool.kind === "gtm" && <input type="hidden" name="lang" value={lang} />}
            <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-[12px] px-3" style={{ background: "rgba(244,244,241,0.06)", outline: "1px solid rgba(244,244,241,0.14)" }}>
              <Icon name={tool.domainInput ? "globe" : tool.kind === "places" ? "map-pin" : "search"} size={15} className="shrink-0 opacity-60" />
              <span className="sr-only">{t.title}</span>
              <input
                ref={input}
                name={tool.kind === "gtm" ? "d" : "q"} required value={q} onChange={(e) => setQ(e.target.value)} maxLength={300}
                dir={tool.domainInput ? "ltr" : "auto"} inputMode={tool.domainInput ? "url" : undefined} autoComplete="off" placeholder={t.placeholder}
                data-testid={`tool-${tool.slug}-q`}
                className={cx("min-w-0 flex-1 text-[15px] outline-none placeholder:text-[#f4f4f1]/35", tool.domainInput && "font-latin")}
                style={{ background: "transparent", color: "#f4f4f1" }}
              />
            </label>
            <button type="submit" disabled={busy} data-testid={`tool-${tool.slug}-go`} className="flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-[12px] px-4 text-[14.5px] font-medium disabled:opacity-60" style={{ background: "#f4f4f1", color: "#141613" }}>
              {busy ? page.run.busy : t.go}
              {!busy && <Icon name="arrow-right" size={14} flip={lang === "ar"} />}
            </button>
          </form>
        )}
      </div>
    </article>
    {result && (
      <section
        aria-label={t.title}
        data-testid={`tool-${tool.slug}-answer`}
        className="relative p-6 sm:col-span-2 sm:p-7"
        style={{ background: "#1b1e1a", color: "#f4f4f1", border: "1px solid #2a2d28" }}
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono text-[10.5px] tracking-[0.2em] uppercase" style={{ color: "#9fd3b9" }}>{t.title}</span>
          <span className="flex-1" />
          {"shareId" in result && result.shareId && tool.kind && tool.kind !== "gtm" && tool.kind !== "places" && (
            <ShareBar path={sharePath(result.shareId)} lang={lang} text={RESULT_PAGE[lang].post(RESULT_PAGE[lang].heading[tool.kind](asked))} />
          )}
          <button type="button" onClick={() => setResult(null)} aria-label={page.run.close} className="cursor-pointer rounded-full p-1.5 opacity-60 hover:opacity-100">
            <Icon name="x" size={14} />
          </button>
        </div>
        <ToolAnswer result={result} lang={lang} startUrl={startUrl()} signedIn={signedIn} />
      </section>
    )}
    </Fragment>
  );
}
