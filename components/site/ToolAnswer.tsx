"use client";

import { useState } from "react";
import { PreviewList, type PreviewRow } from "@/components/app/PreviewList";
import type { CompanyRead, Place, SimilarCompany } from "@/lib/sourcing/treg";
import { LANDING } from "@/lib/site/landing";
import { TOOLS_PAGE, type ToolLang } from "@/lib/site/tools";
import { packRow } from "@/lib/unlock-row";
import { Icon, cx } from "./ui";

export type ToolResult =
  | { kind: "people"; rows: PreviewRow[]; total: number; more: number; company?: CompanyRead | null; shareId?: string }
  | { kind: "similar"; companies: SimilarCompany[]; total: number; shareId?: string }
  | { kind: "places"; places: Place[]; q?: string }
  | { kind: "none" }
  | { kind: "cap" }
  /** Needs the full search, which runs in an account. */
  | { kind: "wide" }
  | { kind: "error" };

const panel = "rounded-[14px] bg-paper outline outline-1 -outline-offset-1 outline-rule";
const primary = "flex h-11 w-fit items-center gap-2 rounded-[12px] bg-brand px-5 text-[14.5px] font-medium text-white hover:bg-brand-2";
const secondary = "flex h-11 w-fit cursor-pointer items-center gap-2 rounded-[12px] bg-white px-5 text-[14.5px] font-medium text-ink outline outline-1 -outline-offset-1 outline-rule hover:bg-surface disabled:opacity-60";

/** Only rows straight from a live run can be unlocked by id; a shared page's rows are renumbered. */
const unlockable = (p: PreviewRow) => !p.id.startsWith("shared-");

/**
 * A tool's answer: in the front door's panel (components/site/AnswerPanel.tsx)
 * and on a shared result's page (/r/<id>). People rows carry Unlock either
 * way: signed in it runs here; signed out it signs the visitor in and unlocks
 * that same person on arrival (/start?to=unlock → /login → /unlock), paid by
 * the welcome credits. `startUrl` is the way to everything else.
 */
export function ToolAnswer({ result, lang, startUrl, signedIn }: { result: ToolResult; lang: ToolLang; startUrl: string; signedIn: boolean }) {
  const r = TOOLS_PAGE[lang].run;
  if (result.kind === "none" || result.kind === "error") return <p className="mt-4 text-[15px] leading-[1.6] text-muted">{result.kind === "none" ? r.none : r.error}</p>;
  if (result.kind === "cap" || result.kind === "wide") {
    const g = LANDING[lang][result.kind];
    return (
      <div className="mt-4 flex flex-col gap-3" data-testid={`tool-${result.kind}`}>
        <h3 className="text-[19px] font-medium text-ink">{g.heading}</h3>
        <p className="max-w-[62ch] text-[15px] leading-[1.7] text-muted rtl:leading-[1.9]">{g.body}</p>
        <a href={startUrl} data-track="Full results clicked" className={cx(primary, "mt-1")}>{g.cta}<Icon name="arrow-right" size={14} flip /></a>
      </div>
    );
  }

  if (result.kind === "places") return <PlacesAnswer places={result.places} q={result.q} lang={lang} startUrl={startUrl} signedIn={signedIn} />;

  if (result.kind === "similar") {
    return (
      <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3" data-testid="tool-answer">
        {result.companies.map((c) => (
          <li key={c.domain}>
            <a href={`/gtm/${c.domain}?lang=${lang}`} className={cx(panel, "flex h-full flex-col gap-1 p-4 transition-colors hover:bg-wash")}>
              <span className="flex items-center justify-between gap-2">
                <span className="text-[15px] font-medium">{c.name}</span>
                <span className="flex shrink-0 items-center gap-1 text-[13px] font-medium text-brand">{r.plan}<Icon name="arrow-right" size={12} flip /></span>
              </span>
              <span dir="ltr" className="font-latin text-[13px] text-muted rtl:text-end">{c.domain}</span>
              {(c.industry || c.keywords.length > 0) && <span className="text-[13px] text-muted">{[c.industry, ...c.keywords].filter(Boolean).slice(0, 3).join(" · ")}</span>}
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
        <div className={cx(panel, "p-4")}>
          <p className="text-[16px] font-medium">{c.name} <span dir="ltr" className="font-latin text-[13px] text-muted">{c.domain}</span></p>
          {c.description && <p className="mt-1.5 text-[14px] leading-[1.7] text-ink-2" dir="auto">{c.description}</p>}
          <p className="mt-2 text-[13px] text-muted">
            {[c.industry, c.size && `${r.size} ${c.size}`, c.founded && `${r.founded} ${c.founded}`].filter(Boolean).join(" · ")}
          </p>
        </div>
      )}
      {result.rows.length > 0 && (
        <div>
          {!signedIn && <span className="block pb-2 text-[13px] text-muted">{r.masked}</span>}
          <PreviewList lang={lang} rows={result.rows} market="SA" locked={!signedIn}
            signedOutUnlock={!signedIn && result.rows.every(unlockable) ? (p) => `/start?${new URLSearchParams({ lang, to: "unlock", row: packRow({ ...p, market: "SA" }) })}` : undefined} />
        </div>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <a href={startUrl} data-testid="tool-unlock" data-track="Full results clicked" className={primary}>
          {signedIn ? r.openApp : r.unlock(result.total)}<Icon name="arrow-right" size={14} flip />
        </a>
        {result.more > 0 && <span className="text-[13px] text-muted">{r.more(result.more)}</span>}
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
          <div aria-label={r.map} role="img" dir="ltr" className="relative aspect-[4/3] overflow-hidden rounded-[14px] bg-wash outline outline-1 -outline-offset-1 outline-wash-2 lg:sticky lg:top-24 lg:aspect-auto lg:h-[420px]">
            <svg aria-hidden className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100">
              {[14, 32, 50, 68, 86].map((v) => <line key={`h${v}`} x1="0" x2="100" y1={v} y2={v} stroke="#fff" strokeWidth="0.8" />)}
              {[14, 32, 50, 68, 86].map((v) => <line key={`v${v}`} y1="0" y2="100" x1={v} x2={v} stroke="#fff" strokeWidth="0.8" />)}
            </svg>
            {pinned.map(({ p, i }) => (
              <a key={i} href={p.mapsUrl} target="_blank" rel="noreferrer" title={p.name} onMouseEnter={() => setHot(i)} onMouseLeave={() => setHot(null)}
                className="absolute flex flex-col items-center transition-transform" style={{ ...pos(p), transform: `translate(-50%, -100%) scale(${hot === i ? 1.25 : 1})`, zIndex: hot === i ? 2 : 1 }}>
                <span className="rounded-full px-1.5 text-[10.5px] font-medium" style={{ background: hot === i ? "#c8432b" : "#1d3d33", color: "#fff" }}>{i + 1}</span>
                <span className="h-2 w-px bg-brand" />
                <span className="h-1.5 w-1.5 rounded-full bg-brand" />
              </a>
            ))}
          </div>
        )}
        <ol className="flex max-h-[560px] flex-col gap-2 overflow-y-auto">
          {places.map((p, i) => (
            <li key={`${p.placeId ?? p.name}-${i}`} onMouseEnter={() => setHot(i)} onMouseLeave={() => setHot(null)}
              className={cx(panel, "flex items-start gap-3 p-3.5 transition-colors", hot === i && "bg-wash")}>
              <span className="mt-0.5 rounded-full px-1.5 text-[10.5px] font-medium" style={{ background: "#1d3d33", color: "#fff" }}>{i + 1}</span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span dir="auto" className="text-[15px] font-medium">{p.name}</span>
                <span className="text-[13px] text-muted">
                  {[p.rating !== undefined && `★ ${p.rating}`, p.reviews !== undefined && r.reviews(p.reviews), p.category].filter(Boolean).join(" · ")}
                </span>
                {p.address && <span dir="auto" className="truncate text-[13px] text-subtle">{p.address}</span>}
                <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[13px] text-brand">
                  {p.phone && <a href={`tel:${p.phone}`} dir="ltr" className="font-latin">{p.phone}</a>}
                  {p.website && <a href={p.website} target="_blank" rel="noreferrer" className="underline underline-offset-4">{r.website}</a>}
                  {p.mapsUrl && <a href={p.mapsUrl} target="_blank" rel="noreferrer" className="underline underline-offset-4">Google Maps</a>}
                </span>
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <a href={startUrl} data-testid="tool-unlock" data-track="Full results clicked" className={primary}>
          {r.placesCta}<Icon name="arrow-right" size={14} flip />
        </a>
        {typeof save === "number" ? (
          <span className="flex items-center gap-2 text-[14px]" data-testid="places-saved">
            <Icon name="check-circle" size={15} />{r.saved(save)}
            <a href={`/leads?lang=${lang}`} className="underline underline-offset-4">{r.openLeads}</a>
          </span>
        ) : signedIn ? (
          <button type="button" onClick={() => void saveAll()} disabled={save === "busy"} data-testid="places-save"
            className={secondary}>
            <Icon name="plus" size={14} />{save === "busy" ? r.saving : r.saveAll(places.length)}
          </button>
        ) : (
          <a href={`/login?lang=${lang}`} data-testid="places-save" data-track="Full results clicked" className={secondary}>
            <Icon name="plus" size={14} />{r.saveAll(places.length)}
          </a>
        )}
        {save === "fail" && <span className="text-[13px] text-accent-ink">{r.saveFail}</span>}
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
  const button = "flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-white px-3.5 text-[13px] font-medium text-ink outline outline-1 -outline-offset-1 outline-rule transition-colors hover:bg-surface";
  return (
    <div className="flex flex-wrap items-center gap-2" data-testid="share-bar">
      <button
        type="button" className={button} data-testid="share-copy"
        onClick={() => { void navigator.clipboard?.writeText(url()).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }); }}
      >
        <Icon name={copied ? "check" : "link"} size={13} />{copied ? r.copied : r.copy}
      </button>
      <a
        className={button} data-testid="share-x" target="_blank" rel="noreferrer"
        href={`https://x.com/intent/post?${new URLSearchParams({ text, url: `https://intro.sa${path}` })}`}
      >
        <span aria-hidden className="font-latin text-[13px] font-semibold">𝕏</span>{r.postX}
      </a>
    </div>
  );
}
