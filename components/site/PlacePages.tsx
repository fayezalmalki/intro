import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import * as repo from "@/lib/db/repo";
import { SITE } from "@/lib/seo";
import {
  MIN_PLACES, PLACE_CATEGORIES, PLACE_CITIES, PLACE_COPY, monthYear, placeCategory, placeCity, placePath, placeToolHref, placesHubPath,
} from "@/lib/site/place-pages";
import type { ToolLang } from "@/lib/site/tools";
import type { Place } from "@/lib/sourcing/treg";
import { ToolsShell } from "./ToolsShell";
import { Icon } from "./ui";

/**
 * The directory pages (lib/site/place-pages.ts): the hub at /places and one
 * page per city and category. Server-rendered from what the nightly build
 * stored, so a crawler reads the whole list without running a search.
 */

const muted = { color: "#5f5c54" };
const card = { background: "#fff", outline: "1px solid #e4e1d8" };
const ld = (data: unknown) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
const signedInNow = async () => Boolean(await getSessionUser(await headers()).catch(() => null));

function langAlternates(en: string, ar: string, lang: ToolLang) {
  return { canonical: `${SITE}${lang === "ar" ? ar : en}`, languages: { en: `${SITE}${en}`, ar: `${SITE}${ar}`, "x-default": `${SITE}${en}` } };
}

// ── One page: "Cafés in Riyadh" ────────────────────────────────

type PageParams = { params: Promise<{ city: string; category: string }> };

async function load(params: PageParams["params"], lang: ToolLang) {
  const { city: c, category: k } = await params;
  const city = placeCity(c), category = placeCategory(k);
  if (!city || !category) return null;
  const row = await repo.placePage(city.id, category.id, lang).catch(() => null);
  return { city, category, places: (row?.places ?? []) as Place[], builtAt: row?.builtAt ?? null };
}

export async function placePageMetadata(params: PageParams["params"], lang: ToolLang): Promise<Metadata> {
  const p = await load(params, lang);
  if (!p) return {};
  const t = PLACE_COPY[lang];
  const cat = p.category[lang], city = p.city[lang];
  const title = t.title(cat, city), description = t.description(cat, city, p.places.length || 20);
  const url = `${SITE}${placePath(p.city.id, p.category.id, lang)}`;
  return {
    title, description,
    alternates: langAlternates(placePath(p.city.id, p.category.id, "en"), placePath(p.city.id, p.category.id, "ar"), lang),
    // Too few real results is a thin page: kept out of the index until a build fills it.
    robots: p.places.length >= MIN_PLACES ? undefined : { index: false, follow: true },
    openGraph: { title, description, url, siteName: "Intro", locale: lang === "ar" ? "ar_SA" : "en_US", type: "website", images: [{ url: `/brand/og-${lang}.png`, width: 1200, height: 630, alt: title }] },
  };
}

export async function PlacePageView({ params, lang }: { params: PageParams["params"]; lang: ToolLang }) {
  const p = await load(params, lang);
  if (!p) notFound();
  const { city, category, places, builtAt } = p;
  const t = PLACE_COPY[lang];
  const signedIn = await signedInNow();
  const other: ToolLang = lang === "ar" ? "en" : "ar";
  const tool = placeToolHref(city, category, lang);
  const reach = signedIn ? tool : `/login?lang=${lang}&next=${encodeURIComponent(tool)}`;
  const url = `${SITE}${placePath(city.id, category.id, lang)}`;
  const heading = t.heading(category[lang], city[lang]);
  const built = await repo.placePageIndex().catch(() => []);
  const ready = new Set(built.filter((b) => b.lang === lang && b.count >= MIN_PLACES).map((b) => `${b.city}/${b.category}`));

  return (
    <ToolsShell lang={lang} signedIn={signedIn} otherHref={placePath(city.id, category.id, other)}>
      {places.length > 0 && ld({
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "BreadcrumbList", itemListElement: [
            { "@type": "ListItem", position: 1, name: t.crumbs, item: `${SITE}${placesHubPath(lang)}` },
            { "@type": "ListItem", position: 2, name: heading, item: url },
          ] },
          { "@type": "ItemList", name: heading, url, numberOfItems: places.length, itemListElement: places.map((x, i) => ({
            "@type": "ListItem", position: i + 1,
            item: { "@type": "LocalBusiness", name: x.name, ...(x.address && { address: x.address }), ...(x.website && { url: x.website }) },
          })) },
        ],
      })}

      <nav aria-label="breadcrumb" className="mb-6 text-[13px]" style={muted}>
        <a href={placesHubPath(lang)} className="underline underline-offset-4 hover:text-ink">{t.crumbs}</a>
        <span className="mx-2">/</span><span>{city[lang]}</span>
      </nav>

      <section className="mb-8 flex max-w-[760px] flex-col gap-3">
        <span className="font-mono text-[11px] tracking-[0.18em] uppercase" style={muted}>{t.eyebrow}</span>
        <h1 className="display font-display text-[34px] leading-[1.1] font-medium tracking-[-1.2px] text-ink sm:text-[44px]">{heading}</h1>
        {places.length > 0 && builtAt && <p className="text-[16px] leading-[1.65] rtl:leading-[1.85]" style={muted}>{t.sub(category[lang], city[lang], places.length, monthYear(builtAt, lang))}</p>}
        <div className="mt-2 flex flex-wrap gap-3">
          <a href={tool} className="flex h-11 items-center gap-2 rounded-full px-5 text-[14.5px] font-medium text-white" style={{ background: "#1d3d33" }}>
            {t.fresh}<Icon name="arrow-right" size={14} flip={lang === "ar"} />
          </a>
          <a href={reach} className="flex h-11 items-center gap-2 rounded-full px-5 text-[14.5px] font-medium text-ink" style={card}>
            <Icon name="plus" size={14} />{t.reach}
          </a>
        </div>
      </section>

      {places.length > 0 ? (
        <ol className="grid gap-3 sm:grid-cols-2" data-testid="place-list">
          {places.map((x, i) => (
            <li key={`${x.name}-${i}`} className="flex items-start gap-3 rounded-[14px] p-4" style={card}>
              <span className="mt-0.5 rounded-full px-1.5 text-[11px] font-medium text-white" style={{ background: "#1d3d33" }}>{i + 1}</span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <h2 dir="auto" className="text-[15.5px] font-medium text-ink">{x.name}</h2>
                <span className="text-[13px]" style={muted}>
                  {[x.rating !== undefined && `★ ${x.rating}`, x.reviews !== undefined && t.reviews(x.reviews), x.category].filter(Boolean).join(" · ")}
                </span>
                {x.address && <span dir="auto" className="text-[13px]" style={muted}>{x.address}</span>}
                <span className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[13px]" style={{ color: "#1d3d33" }}>
                  {x.website && <a href={x.website} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-4">{t.website}</a>}
                  {x.mapsUrl && <a href={x.mapsUrl} target="_blank" rel="nofollow noopener noreferrer" className="underline underline-offset-4">{t.maps}</a>}
                </span>
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <p className="rounded-[14px] p-5 text-[15px]" style={{ ...card, ...muted }}>{t.soon}</p>
      )}

      <p className="mt-6 max-w-[760px] text-[13px] leading-[1.7]" style={muted}>{t.method}</p>

      <section className="mt-12 grid gap-8 sm:grid-cols-2">
        <LinkList title={t.otherCities(category[lang])} links={PLACE_CITIES.filter((c) => c.id !== city.id && ready.has(`${c.id}/${category.id}`)).map((c) => ({ href: placePath(c.id, category.id, lang), label: c[lang] }))} />
        <LinkList title={t.otherCategories(city[lang])} links={PLACE_CATEGORIES.filter((c) => c.id !== category.id && ready.has(`${city.id}/${c.id}`)).map((c) => ({ href: placePath(city.id, c.id, lang), label: c[lang] }))} />
      </section>
      <p className="mt-8 text-[14px]"><a href={placesHubPath(lang)} className="underline underline-offset-4" style={{ color: "#1d3d33" }}>{t.all}</a></p>
    </ToolsShell>
  );
}

function LinkList({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  if (!links.length) return null;
  return (
    <div>
      <h2 className="mb-3 text-[15px] font-medium text-ink">{title}</h2>
      <ul className="flex flex-wrap gap-2">
        {links.map((l) => (
          <li key={l.href}><a href={l.href} className="inline-flex rounded-full px-3 py-1.5 text-[13.5px] text-[#3b3a35]" style={{ outline: "1px solid #d6d2c6" }}>{l.label}</a></li>
        ))}
      </ul>
    </div>
  );
}

// ── The hub: /places ───────────────────────────────────────────

export function placesHubMetadata(lang: ToolLang): Metadata {
  const t = PLACE_COPY[lang];
  return {
    title: t.hubTitle, description: t.hubDescription,
    alternates: langAlternates("/places", "/ar/places", lang),
    openGraph: { title: t.hubTitle, description: t.hubDescription, url: `${SITE}${placesHubPath(lang)}`, siteName: "Intro", locale: lang === "ar" ? "ar_SA" : "en_US", type: "website", images: [{ url: `/brand/og-${lang}.png`, width: 1200, height: 630, alt: t.hubTitle }] },
  };
}

export async function PlacesHub({ lang }: { lang: ToolLang }) {
  const t = PLACE_COPY[lang];
  const signedIn = await signedInNow();
  const built = await repo.placePageIndex().catch(() => []);
  const ready = new Set(built.filter((b) => b.lang === lang && b.count >= MIN_PLACES).map((b) => `${b.city}/${b.category}`));
  return (
    <ToolsShell lang={lang} signedIn={signedIn} otherHref={placesHubPath(lang === "ar" ? "en" : "ar")}>
      <section className="mb-10 flex max-w-[760px] flex-col gap-3">
        <span className="font-mono text-[11px] tracking-[0.18em] uppercase" style={muted}>{t.hubEyebrow}</span>
        <h1 className="display font-display text-[34px] leading-[1.1] font-medium tracking-[-1.2px] text-ink sm:text-[44px]">{t.hubHeading}</h1>
        <p className="text-[16px] leading-[1.65] rtl:leading-[1.85]" style={muted}>{t.hubSub}</p>
      </section>
      <div className="grid gap-10">
        {PLACE_CITIES.map((city) => {
          // Only lists that are built and big enough get a link, so the hub never points a crawler at a thin page.
          const links = PLACE_CATEGORIES.filter((c) => ready.has(`${city.id}/${c.id}`)).map((c) => ({ href: placePath(city.id, c.id, lang), label: c[lang] }));
          return links.length ? <LinkList key={city.id} title={city[lang]} links={links} /> : null;
        })}
        {ready.size === 0 && <p className="text-[15px]" style={muted}>{t.soon}</p>}
      </div>
    </ToolsShell>
  );
}
