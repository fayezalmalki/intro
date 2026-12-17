"use client";

import { useState } from "react";
import { PreviewList, type PreviewRow } from "@/components/app/PreviewList";
import type { CompanyRead, Place, SimilarCompany } from "@/lib/sourcing/treg";
import { TOOLS_PAGE, type ToolLang } from "@/lib/site/tools";
import { Icon } from "./ui";

export type ToolResult =
  | { kind: "people"; rows: PreviewRow[]; total: number; more: number; company?: CompanyRead | null; shareId?: string }
  | { kind: "similar"; companies: SimilarCompany[]; total: number; shareId?: string }
  | { kind: "places"; places: Place[]; q?: string }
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

  if (result.kind === "places") return <PlacesAnswer places={result.places} q={result.q} lang={lang} startUrl={startUrl} signedIn={signedIn} />;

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
 * Places from a maps search: pins on a plain map, drawn from their own
 * coordinates (no map tiles, so no third-party requests), and the list beside
 * it with rating, reviews, phone and links. Hovering a row lights its pin.
 */
function PlacesAnswer({ places, q, lang, startUrl, signedIn }: { places: Place[]; q?: string; lang: ToolLang; startUrl: string; signedIn: boolean }) {
  const r = TOOLS_PAGE[lang].run;
  const [hot, setHot] = useState<number | null>(null);
  const [save, setSave] = useState<"idle" | "busy" | "fail" | number>("idle");
  async function saveAll() {
    setSave("busy");
    try {
      const res = await fetch("/api/leads/places", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ places, q }) });
      if (!res.ok) throw new Error(String(res.status));
      setSave(((await res.json()) as { saved: number }).saved);
    } catch {
      setSave("fail");
    }
  }
  const pinned = places.map((p, i) => ({ p, i })).filter(({ p }) => p.lat !== undefined && p.lng !== undefined);
  const lats = pinned.map(({ p }) => p.lat!), lngs = pinned.map(({ p }) => p.lng!);
  const [minLat, maxLat, minLng, maxLng] = [Math.min(...lats), Math.max(...lats), Math.min(...lngs), Math.max(...lngs)];
  const pos = (p: Place) => ({
    left: `${8 + 84 * (maxLng === minLng ? 0.5 : (p.lng! - minLng) / (maxLng - minLng))}%`,
    top: `${16 + 76 * (maxLat === minLat ? 0.5 : (maxLat - p.lat!) / (maxLat - minLat))}%`,
  });
  return (
    <div className="mt-4 flex flex-col gap-3" data-testid="tool-answer">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {pinned.length > 0 && (
          <div aria-label={r.map} role="img" dir="ltr" className="relative aspect-[4/3] overflow-hidden rounded-[14px] lg:sticky lg:top-24 lg:aspect-auto lg:h-[420px]" style={{ background: "#20241f", outline: "1px solid rgba(244,244,241,0.12)" }}>
            <svg aria-hidden className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100">
              {[14, 32, 50, 68, 86].map((v) => <line key={`h${v}`} x1="0" x2="100" y1={v} y2={v} stroke="rgba(244,244,241,0.06)" strokeWidth="0.4" />)}
              {[14, 32, 50, 68, 86].map((v) => <line key={`v${v}`} y1="0" y2="100" x1={v} x2={v} stroke="rgba(244,244,241,0.06)" strokeWidth="0.4" />)}
            </svg>
            {pinned.map(({ p, i }) => (
              <a key={i} href={p.mapsUrl} target="_blank" rel="noreferrer" title={p.name} onMouseEnter={() => setHot(i)} onMouseLeave={() => setHot(null)}
                className="absolute flex flex-col items-center transition-transform" style={{ ...pos(p), transform: `translate(-50%, -100%) scale(${hot === i ? 1.25 : 1})`, zIndex: hot === i ? 2 : 1 }}>
                <span className="rounded-full px-1.5 text-[10.5px] font-medium" style={{ background: hot === i ? "#9fd3b9" : "#f4f4f1", color: "#141613" }}>{i + 1}</span>
                <span className="h-2 w-px" style={{ background: "#f4f4f1" }} />
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: "#e2583e" }} />
              </a>
            ))}
          </div>
        )}
        <ol className="flex flex-col gap-2">
          {places.map((p, i) => (
            <li key={`${p.placeId ?? p.name}-${i}`} onMouseEnter={() => setHot(i)} onMouseLeave={() => setHot(null)}
              className="flex items-start gap-3 rounded-[14px] p-3.5 transition-colors" style={{ ...panel, background: hot === i ? "rgba(244,244,241,0.1)" : panel.background }}>
              <span className="mt-0.5 rounded-full px-1.5 text-[10.5px] font-medium" style={{ background: "#f4f4f1", color: "#141613" }}>{i + 1}</span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span dir="auto" className="text-[15px] font-medium">{p.name}</span>
                <span className="text-[12.5px] opacity-65">
                  {[p.rating !== undefined && `★ ${p.rating}`, p.reviews !== undefined && r.reviews(p.reviews), p.category].filter(Boolean).join(" · ")}
                </span>
                {p.address && <span dir="auto" className="truncate text-[12.5px] opacity-50">{p.address}</span>}
                <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[12.5px]">
                  {p.phone && <a href={`tel:${p.phone}`} dir="ltr" className="font-latin opacity-80 hover:opacity-100">{p.phone}</a>}
                  {p.website && <a href={p.website} target="_blank" rel="noreferrer" className="underline underline-offset-4 opacity-80 hover:opacity-100">{r.website}</a>}
                  {p.mapsUrl && <a href={p.mapsUrl} target="_blank" rel="noreferrer" className="underline underline-offset-4 opacity-80 hover:opacity-100">Google Maps</a>}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <a href={startUrl} data-testid="tool-unlock" className="flex h-11 w-fit items-center gap-2 rounded-full px-5 text-[14.5px] font-medium" style={{ background: "#f4f4f1", color: "#141613" }}>
          {r.placesCta}<Icon name="arrow-right" size={14} flip={lang === "ar"} />
        </a>
        {typeof save === "number" ? (
          <span className="flex items-center gap-2 text-[14px]" data-testid="places-saved">
            <Icon name="check-circle" size={15} />{r.saved(save)}
            <a href={`/leads?lang=${lang}`} className="underline underline-offset-4">{r.openLeads}</a>
          </span>
        ) : signedIn ? (
          <button type="button" onClick={() => void saveAll()} disabled={save === "busy"} data-testid="places-save"
            className="flex h-11 cursor-pointer items-center gap-2 rounded-full px-5 text-[14.5px] font-medium disabled:opacity-60" style={panel}>
            <Icon name="plus" size={14} />{save === "busy" ? r.saving : r.saveAll(places.length)}
          </button>
        ) : (
          <a href={`/login?lang=${lang}`} data-testid="places-save" className="flex h-11 items-center gap-2 rounded-full px-5 text-[14.5px] font-medium" style={panel}>
            <Icon name="plus" size={14} />{r.saveAll(places.length)}
          </a>
        )}
        {save === "fail" && <span className="text-[13px] opacity-70">{r.saveFail}</span>}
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
