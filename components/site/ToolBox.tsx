"use client";

import { Fragment, useState, type FormEvent } from "react";
import { PreviewList, type PreviewRow } from "@/components/app/PreviewList";
import type { CompanyRead, SimilarCompany } from "@/lib/sourcing/treg";
import { TOOLS_PAGE, type Tool, type ToolLang } from "@/lib/site/tools";
import { Icon, cx } from "./ui";

type Result =
  | { kind: "people"; rows: PreviewRow[]; total: number; more: number; company?: CompanyRead | null }
  | { kind: "similar"; companies: SimilarCompany[]; total: number }
  | { kind: "none" }
  | { kind: "cap" }
  | { kind: "error" };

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
 */
export function ToolBox({ tool, lang, signedIn }: { tool: Tool; lang: ToolLang; signedIn: boolean }) {
  const page = TOOLS_PAGE[lang];
  const t = tool.copy[lang];
  const live = tool.status === "live";
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  // Where the visitor goes to see everything: sign in, then the same search runs on arrival.
  const startUrl = () => `/start?${new URLSearchParams(tool.kind === "people" ? { lang, mode: "people", q, market: "SA" } : { lang, to: "company", domain: q })}`;

  async function run(e: FormEvent<HTMLFormElement>) {
    if (tool.kind === "gtm") return; // a plain GET to /gtm, which redirects to the plan
    e.preventDefault();
    if (!q.trim() || busy) return;
    setBusy(true); setResult(null);
    try {
      const similar = tool.kind === "similar";
      const r = await fetch(similar ? "/api/similar" : "/api/preview", {
        method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify(similar ? { domain: q, market: "SA" } : tool.kind === "company" ? { kind: "company", domain: q, market: "SA" } : { kind: "people", describe: q, market: "SA" }),
      });
      if (r.status === 429) { setResult({ kind: "cap" }); return; }
      // A sentence naming a sector needs the full search, which is behind sign-in.
      if (r.status === 422) { window.location.href = startUrl(); return; }
      if (!r.ok) { setResult({ kind: r.status === 400 ? "none" : "error" }); return; }
      if (similar) {
        const j = (await r.json()) as { companies: SimilarCompany[]; total: number };
        setResult(j.companies.length ? { kind: "similar", companies: j.companies, total: j.total } : { kind: "none" });
      } else {
        const j = (await r.json()) as { people: PreviewRow[]; total: number; more: number; company?: CompanyRead | null };
        setResult(j.people.length || j.company ? { kind: "people", rows: j.people, total: j.total, more: j.more, company: j.company } : { kind: "none" });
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
      id={tool.slug}
      data-testid={`tool-${tool.slug}`}
      className="relative flex scroll-mt-24 flex-col overflow-hidden p-7 sm:p-8"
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
          <form action={tool.kind === "gtm" ? "/gtm" : undefined} method="get" onSubmit={(e) => void run(e)} className="mt-auto flex items-center gap-2 pt-7">
            {tool.kind === "gtm" && <input type="hidden" name="lang" value={lang} />}
            <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-[12px] px-3" style={{ background: "rgba(244,244,241,0.06)", outline: "1px solid rgba(244,244,241,0.14)" }}>
              <Icon name={tool.domainInput ? "globe" : "search"} size={15} className="shrink-0 opacity-60" />
              <span className="sr-only">{t.title}</span>
              <input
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
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[10.5px] tracking-[0.2em] uppercase" style={{ color: "#9fd3b9" }}>{t.title}</span>
          <button type="button" onClick={() => setResult(null)} aria-label={page.run.close} className="cursor-pointer rounded-full p-1.5 opacity-60 hover:opacity-100">
            <Icon name="x" size={14} />
          </button>
        </div>
        <Answer result={result} lang={lang} startUrl={startUrl()} signedIn={signedIn} />
      </section>
    )}
    </Fragment>
  );
}

function Answer({ result, lang, startUrl, signedIn }: { result: Result; lang: ToolLang; startUrl: string; signedIn: boolean }) {
  const r = TOOLS_PAGE[lang].run;
  const note = (text: string, link?: [string, string]) => (
    <p className="mt-4 text-[14px] leading-[1.6]" style={{ color: "rgba(244,244,241,0.7)" }}>
      {text} {link && <a href={link[0]} className="underline underline-offset-4" style={{ color: "#f4f4f1" }}>{link[1]}</a>}
    </p>
  );
  if (result.kind === "none") return note(r.none);
  if (result.kind === "error") return note(r.error);
  if (result.kind === "cap") return note(r.cap, [`/login?lang=${lang}`, r.capCta]);

  if (result.kind === "similar") {
    return (
      <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3" data-testid="tool-answer">
        {result.companies.map((c) => (
          <li key={c.domain}>
            <a href={`/gtm/${c.domain}?lang=${lang}`} className="flex h-full flex-col gap-1 rounded-[14px] p-4 transition-colors hover:bg-white/10" style={{ background: "rgba(244,244,241,0.06)", outline: "1px solid rgba(244,244,241,0.12)" }}>
              <span className="flex items-center justify-between gap-2">
                <span className="text-[15px] font-medium">{c.name}</span>
                <span className="font-mono text-[10.5px] tracking-[0.14em] uppercase opacity-60">{r.plan} →</span>
              </span>
              <span dir="ltr" className="font-latin text-[13px] opacity-55 rtl:text-end">{c.domain}</span>
              {(c.industry || c.keywords.length > 0) && <span className="text-[13px] opacity-70">{[c.industry, ...c.keywords].filter(Boolean).slice(0, 3).join(" · ")}</span>}
            </a>
          </li>
        ))}
      </ul>
    );
  }

  const c = result.company;
  return (
    <div className="mt-4 flex flex-col gap-3" data-testid="tool-answer">
      {c && (
        <div className="rounded-[14px] p-4" style={{ background: "rgba(244,244,241,0.06)", outline: "1px solid rgba(244,244,241,0.12)" }}>
          <p className="text-[16px] font-medium">{c.name} <span dir="ltr" className="font-latin text-[13px] opacity-55">{c.domain}</span></p>
          {c.description && <p className="mt-1.5 text-[14px] leading-[1.6] opacity-75">{c.description}</p>}
          <p className="mt-2 font-mono text-[11px] tracking-[0.1em] uppercase opacity-55">
            {[c.industry, c.size && `${r.size} ${c.size}`, c.founded && `${r.founded} ${c.founded}`].filter(Boolean).join(" · ")}
          </p>
        </div>
      )}
      {result.rows.length > 0 && (
        <div className="rounded-[14px] bg-white p-2 text-ink">
          {!signedIn && <span className="block px-2 pt-1 pb-2 text-[12.5px] font-medium text-subtle">{r.masked}</span>}
          <PreviewList lang={lang} rows={result.rows} market="SA" locked={!signedIn} />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <a href={startUrl} data-testid="tool-unlock" className="flex h-11 w-fit items-center gap-2 rounded-full px-5 text-[14.5px] font-medium" style={{ background: "#f4f4f1", color: "#141613" }}>
          {signedIn ? r.openApp : r.unlock(result.total)}<Icon name="arrow-right" size={14} flip={lang === "ar"} />
        </a>
        {result.more > 0 && <span className="text-[13px] opacity-60">{r.more(result.more)}</span>}
      </div>
    </div>
  );
}
