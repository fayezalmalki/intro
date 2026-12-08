"use client";

import { useState } from "react";
import { PreviewList, type PreviewRow } from "@/components/app/PreviewList";
import type { CompanyRead, SimilarCompany } from "@/lib/sourcing/treg";
import { TOOLS_PAGE, type ToolLang } from "@/lib/site/tools";
import { Icon } from "./ui";

export type ToolResult =
  | { kind: "people"; rows: PreviewRow[]; total: number; more: number; company?: CompanyRead | null; shareId?: string }
  | { kind: "similar"; companies: SimilarCompany[]; total: number; shareId?: string }
  | { kind: "none" }
  | { kind: "cap" }
  | { kind: "error" };

const panel = { background: "rgba(244,244,241,0.06)", outline: "1px solid rgba(244,244,241,0.12)" };

/**
 * A tool's answer, on a dark ground: in the front-door panel (components/site/ToolBox.tsx)
 * and on a shared result's page (/r/<id>). Signed in, people rows carry the
 * app's Unlock; signed out, they are masked and the way on is `startUrl`.
 */
export function ToolAnswer({ result, lang, startUrl, signedIn }: { result: ToolResult; lang: ToolLang; startUrl: string; signedIn: boolean }) {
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
            <a href={`/gtm/${c.domain}?lang=${lang}`} className="flex h-full flex-col gap-1 rounded-[14px] p-4 transition-colors hover:bg-white/10" style={panel}>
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
        <div className="rounded-[14px] p-4" style={panel}>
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

/**
 * Copy the link, or post it on X with a line of text. The link is absolute so a
 * copied URL works anywhere; X builds its card from the page's own tags.
 */
export function ShareBar({ path, text, lang }: { path: string; text: string; lang: ToolLang }) {
  const r = TOOLS_PAGE[lang].run;
  const [copied, setCopied] = useState(false);
  const url = () => new URL(path, window.location.origin).toString();
  const button = "flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-colors hover:bg-white/10";
  return (
    <div className="flex flex-wrap items-center gap-2" data-testid="share-bar">
      <button
        type="button" className={button} style={panel} data-testid="share-copy"
        onClick={() => { void navigator.clipboard?.writeText(url()).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }); }}
      >
        <Icon name={copied ? "check" : "link"} size={13} />{copied ? r.copied : r.copy}
      </button>
      <a
        className={button} style={panel} data-testid="share-x" target="_blank" rel="noreferrer"
        href={`https://x.com/intent/post?${new URLSearchParams({ text, url: `https://intro.sa${path}` })}`}
      >
        <span aria-hidden className="font-latin text-[13px] font-semibold">𝕏</span>{r.postX}
      </a>
    </div>
  );
}
