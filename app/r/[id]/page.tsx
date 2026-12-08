import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ShareBar, ToolAnswer, type ToolResult } from "@/components/site/ToolAnswer";
import { ToolsShell } from "@/components/site/ToolsShell";
import { Icon } from "@/components/site/ui";
import { getSessionUser } from "@/lib/auth";
import * as repo from "@/lib/db/repo";
import { SITE } from "@/lib/seo";
import { isIndexable, isShareId, sharePath, type SharedPeople, type SharedResult, type SharedSimilar } from "@/lib/share";
import { RESULT_PAGE, TOOLS, type ToolLang } from "@/lib/site/tools";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ lang?: string }> };

const langOf = (sp: { lang?: string }, r: SharedResult): ToolLang => (sp.lang === "ar" || sp.lang === "en" ? sp.lang : r.lang);
const headingOf = (r: SharedResult, lang: ToolLang) => RESULT_PAGE[lang].heading[r.tool](r.query);

/**
 * A front-door answer, shared: /r/<id>. Anyone with the link sees what the
 * person who ran it saw signed out — masked people, companies, counts — with
 * a way to run their own and to unlock. Lookalike answers name only
 * companies and may be indexed; anything with people stays out of the index
 * (lib/seo.ts, lib/share.ts isIndexable). The social card is /r/<id>/image.
 */
export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { id } = await params;
  const r = isShareId(id) ? await repo.getShared(id, { count: false }) : null;
  if (!r) return { title: "Intro", robots: { index: false } };
  const lang = langOf(await searchParams, r);
  const title = `${headingOf(r, lang)} · ${lang === "ar" ? "انترو" : "Intro"}`;
  const description = RESULT_PAGE[lang].post(headingOf(r, lang)).replace(/:$/, ".");
  const url = `${SITE}${sharePath(id)}`;
  const image = { url: `${SITE}${sharePath(id)}/image`, width: 1200, height: 630, alt: headingOf(r, lang) };
  return {
    title, description,
    // People answers: not indexed, but followed; X and LinkedIn still read the card (robots.txt allows /r/).
    robots: { index: isIndexable(r), follow: true },
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: "Intro", type: "article", locale: lang === "ar" ? "ar_SA" : "en_US", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

export default async function SharedResultPage({ params, searchParams }: Props) {
  const { id } = await params;
  if (!isShareId(id)) notFound();
  const r = await repo.getShared(id);
  if (!r) notFound();
  const lang = langOf(await searchParams, r);
  const copy = RESULT_PAGE[lang];
  const signedIn = Boolean(await getSessionUser(await headers()).catch(() => null));
  const tool = TOOLS.find((x) => x.kind === r.tool);
  const heading = headingOf(r, lang);
  const home = lang === "ar" ? "/ar" : "/";
  const startUrl = `/start?${new URLSearchParams(r.tool === "people" ? { lang, mode: "people", q: r.query, market: r.market } : { lang, to: "company", domain: r.query })}`;

  let result: ToolResult;
  if (r.tool === "similar") {
    const d = r.data as SharedSimilar;
    result = { kind: "similar", companies: d.companies, total: d.total };
  } else {
    const d = r.data as SharedPeople;
    // Shared rows carry no provider id: unlocking goes through the app, from startUrl.
    const rows = d.people.map((p, i) => ({ ...p, id: `shared-${i}` }));
    result = { kind: "people", rows, total: d.total, more: Math.max(0, d.total - rows.length), company: d.company };
  }
  const updated = new Date(r.updatedAt).toLocaleDateString(lang === "ar" ? "ar-SA" : "en-GB", { day: "numeric", month: "short", year: "numeric" });

  return (
    <ToolsShell lang={lang} signedIn={signedIn} otherHref={`${sharePath(id)}?lang=${lang === "ar" ? "en" : "ar"}`}>
      <section className="mb-8 flex max-w-[820px] flex-col gap-4">
        <span className="font-mono text-[11px] tracking-[0.18em] uppercase" style={{ color: "#5f5c54" }}>
          {copy.eyebrow}{tool ? ` · ${tool.copy[lang].title}` : ""}
        </span>
        <h1 className="display font-display text-[32px] leading-[1.1] font-medium tracking-[-1.2px] text-ink sm:text-[46px] sm:tracking-[-1.8px]" data-testid="result-heading">{heading}</h1>
        <p className="font-mono text-[12px] tracking-[0.08em] uppercase" style={{ color: "#6e6b63" }}>
          {copy.total(result.total)} · {copy.updated} {updated}
        </p>
      </section>

      <section className="relative p-6 sm:p-8" style={{ background: "#141613", color: "#f4f4f1", border: "1px solid #2a2d28" }} data-testid="shared-result">
        <ShareBar path={sharePath(id)} lang={lang} text={copy.post(heading)} />
        <ToolAnswer result={result} lang={lang} startUrl={startUrl} signedIn={false} />
      </section>

      <section className="mt-4 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:p-8" style={{ background: "#1b1e1a", color: "#f4f4f1", border: "1px solid #2a2d28" }}>
        <div className="flex flex-1 flex-col gap-1.5">
          <h2 className="display font-display text-[22px] font-medium">{copy.yours}</h2>
          <p className="text-[14.5px]" style={{ color: "rgba(244,244,241,0.66)" }}>{copy.yoursSub}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {tool && (
            <a href={`${home}#${tool.slug}`} data-testid="run-yours" className="flex h-11 items-center gap-2 rounded-full px-5 text-[14.5px] font-medium" style={{ background: "#f4f4f1", color: "#141613" }}>
              {tool.copy[lang].title}<Icon name="arrow-right" size={14} flip={lang === "ar"} />
            </a>
          )}
          <a href={home} className="flex h-11 items-center rounded-full px-5 text-[14.5px] font-medium" style={{ outline: "1px solid rgba(244,244,241,0.2)" }}>{copy.allTools}</a>
        </div>
      </section>
    </ToolsShell>
  );
}
