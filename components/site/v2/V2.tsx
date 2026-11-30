import { Geist, Instrument_Serif } from "next/font/google";
import { PACKAGES } from "@/lib/billing/packages";
import { MARKETS } from "@/lib/search/markets";
import type { V2Copy } from "@/lib/site/v2";
import { Icon, Wordmark, cx, type IconKey } from "../ui";
import { V2FooterBar, V2Nav, wrap } from "./Chrome";
import { V2Count } from "./V2Count";
import { V2Goal } from "./V2Goal";
import { V2Search } from "./V2Search";
import "../../../app/site.css";
import "../../../app/v2.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", variable: "--font-serif", display: "swap" });

const REASON_ICONS: IconKey[] = ["briefcase", "newspaper", "globe"];
const OUT_ICONS: IconKey[] = ["trend", "user-check", "clock", "message", "refresh"];
const WAY_ICONS: IconKey[] = ["target", "building", "users", "file-text"];
const GULF_ICONS: IconKey[] = ["languages", "map-pin", "link", "send"];

/**
 * Landing v2 (preview at /v2 and /ar/v2). One dark grain moment (the hero),
 * a light page after it, and the guardrail numbers as the one band. Copy:
 * lib/site/v2.ts.
 */
export function V2({ t, signedIn }: { t: V2Copy; signedIn: boolean }) {
  const ar = t.locale === "ar";
  const n = t.nav;
  const start = `/login?lang=${t.locale}`;
  const app = `/home?lang=${t.locale}`;
  const wayHref = (h: V2Copy["ways"]["items"][number]["href"]) =>
    h === "gtm" ? `/gtm?lang=${t.locale}`
      : h === "search" ? "#company"
        : h === "list" ? `/start?lang=${t.locale}&to=new`
          : signedIn ? `/leads/import?lang=${t.locale}` : `/login?lang=${t.locale}&next=${encodeURIComponent(`/leads/import?lang=${t.locale}`)}`;

  return (
    <div lang={t.locale} dir={t.dir} data-dir={t.dir} className={`site v2 ${geist.variable} ${serif.variable} bg-[var(--v2-paper)] text-ink`}>
      {/* 1 · Hero, Linear-style: one calm dark field, the promise centred, then the product itself */}
      <header className="v2-hero relative overflow-hidden text-white">
        <V2Nav t={t} signedIn={signedIn} other={n.other.href} />
        <div className={cx(wrap, "flex flex-col items-center gap-6 pt-32 text-center sm:pt-40")}>
          <a href={`/gtm?lang=${t.locale}`} className="v2-rise group flex items-center gap-2 rounded-full bg-white/[0.06] py-1 ps-1.5 pe-3 text-[13px] text-white/80 outline outline-1 -outline-offset-1 outline-white/15 hover:bg-white/10">
            <span className="rounded-full bg-[var(--v2-signal)] px-2 py-0.5 text-[11.5px] font-semibold text-[#3b2503]">GTM</span>
            {t.hero.chip}<Icon name="arrow-right" size={12} flip={ar} className="transition-transform group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />
          </a>
          <h1 className={cx("v2-serif v2-rise max-w-[960px] text-white [text-wrap:balance]", ar ? "text-[38px] leading-[1.4] sm:text-[56px]" : "text-[44px] leading-[1.02] sm:text-[72px]")} style={{ animationDelay: "60ms" }}>
            {t.hero.lines.map((l) => <span key={l} className="block">{l}</span>)}
          </h1>
          <p className="v2-rise max-w-[640px] text-[17px] leading-[27px] text-white/70 sm:text-[19px] sm:leading-[30px] rtl:leading-[32px]" style={{ animationDelay: "120ms" }}>{t.hero.sub}</p>
          <div className="v2-rise w-full max-w-[720px] text-start" style={{ animationDelay: "180ms" }}>
            <V2Search locale={t.locale} signedIn={signedIn} id="search" />
          </div>
        </div>
        <div className={cx(wrap, "relative mt-16 sm:mt-20")}>
          <ProductWindow p={t.pulse} />
        </div>
      </header>

      <main>
        {/* 2 · Markets */}
        <section className="border-b border-line bg-white" aria-label={t.markets.label}>
          <div className={cx(wrap, "flex flex-wrap items-center gap-x-6 gap-y-2 py-5")}>
            <span className="text-[13.5px] font-semibold text-ink">{t.markets.label}</span>
            <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-[14px] text-muted">
              {(Object.keys(MARKETS) as (keyof typeof MARKETS)[]).map((m) => <li key={m}>{MARKETS[m][t.locale]}</li>)}
            </ul>
          </div>
        </section>

        {/* 3 · The problem: a CRM that stands still while the market moves */}
        <section aria-labelledby="problem-h">
          <div className={cx(wrap, "grid gap-10 py-20 sm:py-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]")}>
            <Head id="problem-h" heading={t.problem.heading} body={t.problem.body} />
            <ul className="flex flex-col divide-y divide-line border-y border-line">
              {t.problem.items.map((x, i) => (
                <li key={x.t} className="flex gap-4 py-5">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--v2-signal-soft)] text-[#7a4b06]"><Icon name={(["clock", "pulse", "target"] as IconKey[])[i]} size={16} /></span>
                  <span className="flex flex-col gap-1"><span className="text-[17px] font-semibold text-ink">{x.t}</span><span className="text-[15px] leading-[24px] text-ink-2 rtl:leading-[27px]">{x.d}</span></span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 4 · How it knows: signals → your market → what you get */}
        <section id="how" aria-labelledby="how-h" className="scroll-mt-6">
          <div className={cx(wrap, "flex flex-col gap-10 py-20 sm:py-24")}>
            <Head id="how-h" heading={t.reason.heading} body={t.reason.body} />
            <div className="grid items-center gap-6 lg:grid-cols-[minmax(0,4fr)_minmax(0,1fr)_220px_minmax(0,1fr)_minmax(0,4fr)] lg:gap-0 lg:pt-8">
              <Column label={t.reason.signalsLabel} items={t.reason.signals} icons={REASON_ICONS} />
              <Connector side="start" />
              <div className="v2-grain flex aspect-square w-full max-w-[220px] flex-col items-center justify-center gap-3 justify-self-center rounded-full p-6 text-center text-white">
                <Icon name="pulse" size={28} />
                <span className="text-[15px] font-semibold leading-[21px]">{t.reason.hub}</span>
              </div>
              <Connector side="end" />
              <Column label={t.reason.outputsLabel} items={t.reason.outputs} icons={OUT_ICONS} />
            </div>
          </div>
        </section>

        {/* 5 · Start from where you stand */}
        <section id="ways" aria-labelledby="ways-h" className="scroll-mt-6 border-y border-line bg-white">
          <div className={cx(wrap, "flex flex-col gap-10 py-20 sm:py-24")}>
            <Head id="ways-h" heading={t.ways.heading} body={t.ways.body} />
            <ul className="grid gap-4 md:grid-cols-2">
              {t.ways.items.map((w, i) => (
                <li key={w.title} className="flex flex-col gap-3 rounded-[22px] bg-[var(--v2-paper)] p-6 outline outline-1 -outline-offset-1 outline-line">
                  <span className="flex size-10 items-center justify-center rounded-[12px] bg-mint text-brand"><Icon name={WAY_ICONS[i]} size={18} /></span>
                  <div className="flex flex-col gap-1">
                    <h3 className="text-[19px] font-semibold text-ink">{w.title}</h3>
                    <span className="text-[13px] font-medium text-[var(--v2-verified)]">{w.cost}</span>
                  </div>
                  <p className="text-[15px] leading-[24px] text-ink-2 rtl:leading-[27px]">{w.body}</p>
                  <WayPreview kind={w.href} p={t.ways.previews} />
                  <a href={wayHref(w.href)} className="mt-auto flex h-10 w-fit items-center gap-2 rounded-full bg-[#0f2a20] px-4 text-[14px] font-medium text-white hover:opacity-90" data-testid={`v2-way-${w.href}`}>
                    {w.cta}<Icon name="arrow-right" size={13} flip={ar} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 6 · Pick a goal */}
        <section id="try" aria-labelledby="try-h" className="scroll-mt-6">
          <div className={cx(wrap, "flex flex-col gap-10 py-20 sm:py-24")}>
            <Head id="try-h" heading={t.goal.heading} body={t.goal.body} />
            <V2Goal g={t.goal} locale={t.locale} />
          </div>
        </section>

        {/* 7 · Built for the Gulf, with the guardrail numbers as the one band */}
        <section aria-labelledby="gulf-h" className="border-y border-line bg-white">
          <div className={cx(wrap, "flex flex-col gap-10 py-20 sm:py-24")}>
            <Head id="gulf-h" heading={t.gulf.heading} body={t.gulf.body} />
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {t.gulf.points.map((p, i) => (
                <li key={p.t} className="flex flex-col gap-2">
                  <Icon name={GULF_ICONS[i]} size={18} className="text-brand" />
                  <h3 className="text-[16px] font-semibold text-ink">{p.t}</h3>
                  <p className="text-[14.5px] leading-[23px] text-muted rtl:leading-[26px]">{p.d}</p>
                </li>
              ))}
            </ul>
            <div className="v2-grain overflow-hidden rounded-[24px] p-6 text-white sm:p-8" data-testid="v2-guardrails">
              <h3 className="text-[15px] font-semibold text-white/85">{t.gulf.guardsHeading}</h3>
              <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {t.gulf.guards.map((g) => (
                  <li key={g.n} className="flex flex-col gap-2 border-white/15 lg:border-s lg:ps-6 lg:first:border-0 lg:first:ps-0">
                    <span className="v2-serif text-[64px] leading-none text-white" dir="ltr"><V2Count n={g.n} /></span>
                    <p className="text-[14px] leading-[22px] text-white/75 rtl:leading-[25px]">{g.t}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 8 · Pricing */}
        <section id="pricing" aria-labelledby="pricing-h" className="scroll-mt-6">
          <div className={cx(wrap, "flex flex-col gap-10 py-20 sm:py-24")}>
            <Head id="pricing-h" heading={t.pricing.heading} body={t.pricing.body} />
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
              <div className="flex flex-col rounded-[22px] bg-[#0f2a20] p-6 text-white">
                <span className="text-[13.5px] font-semibold text-white/70">{t.pricing.costsLabel}</span>
                {t.pricing.costs.map((c) => (
                  <div key={c.label} className="flex items-center justify-between gap-4 border-b border-white/12 py-3 last:border-0">
                    <span className="text-[14.5px] text-white/85">{c.label}</span>
                    <span className="shrink-0 text-[14.5px] font-semibold">{c.value}</span>
                  </div>
                ))}
                <a href={signedIn ? app : start} className="mt-4 flex h-11 items-center justify-center rounded-full bg-white px-5 text-[14.5px] font-medium text-[#0f2a20]">{signedIn ? n.myAccount : t.pricing.cta}</a>
              </div>
              <div className="flex flex-col gap-3">
                <span className="text-[14px] font-medium text-subtle">{t.pricing.packs}</span>
                <Packs t={t} />
                <p className="text-[13px] text-muted">{t.pricing.note}</p>
              </div>
            </div>
          </div>
        </section>

        {/* 9 · FAQ */}
        <section id="faq" aria-labelledby="faq-h" className="scroll-mt-6 border-t border-line bg-white">
          <div className={cx(wrap, "grid gap-8 py-20 sm:py-24 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]")}>
            <h2 id="faq-h" className={cx("v2-serif text-ink", ar ? "text-[34px] leading-[1.35]" : "text-[44px] leading-[1.05]")}>{t.faq.heading}</h2>
            <Faq items={t.faq.items} />
          </div>
        </section>
      </main>

      {/* 10 · Closing, then the footer */}
      <footer className="v2-grain text-white">
        <div className={cx(wrap, "flex flex-col gap-6 py-20")}>
          <h2 className={cx("v2-serif max-w-[760px] text-white", ar ? "text-[38px] leading-[1.35]" : "text-[52px] leading-[1.02]")}>{t.close.heading}</h2>
          <p className="text-[17px] text-white/75">{t.close.sub}</p>
          <div className="max-w-[720px]"><V2Search locale={t.locale} signedIn={signedIn} id="search-close" /></div>
        </div>
        <V2FooterBar t={t} other={n.other.href} />
      </footer>
    </div>
  );
}

export function Head({ id, heading, body }: { id: string; heading: string; body: string }) {
  return (
    <div className="flex max-w-[760px] flex-col gap-3">
      <h2 id={id} className="v2-serif text-[40px] leading-[1.06] text-ink sm:text-[48px] rtl:text-[32px] rtl:leading-[1.4] rtl:sm:text-[38px]">{heading}</h2>
      {body && <p className="text-[17px] leading-[27px] text-ink-2 rtl:leading-[30px]">{body}</p>}
    </div>
  );
}

function Column({ label, items, icons }: { label: string; items: { t: string; d: string }[]; icons: IconKey[] }) {
  return (
    <div className="relative flex flex-col gap-2">
      <span className="text-[13px] font-semibold text-muted lg:absolute lg:-top-7">{label}</span>
      <ul className="flex flex-col gap-2">
        {items.map((x, i) => (
          <li key={x.t} className="relative flex items-center gap-3 rounded-[14px] bg-white px-4 py-3 outline outline-1 -outline-offset-1 outline-line">
            <Icon name={icons[i]} size={16} className="shrink-0 text-brand" />
            <span className="flex min-w-0 flex-col"><span className="text-[14.5px] font-semibold text-ink">{x.t}</span><span className="text-[13px] text-muted">{x.d}</span></span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Joins a column of pills to the hub: a rail along the pills' edge, and one
 * line from its middle into the hub, with a dot travelling toward the outputs.
 */
function Connector({ side }: { side: "start" | "end" }) {
  return (
    <div className="relative hidden h-full min-h-[180px] lg:block" aria-hidden>
      <span className={cx("absolute inset-y-[22px] w-px bg-brand/30", side === "start" ? "start-0" : "end-0")} />
      <span className="v2-wire absolute inset-x-0 top-1/2" />
    </div>
  );
}

/**
 * The hero's product shot: the app itself, showing this week's market
 * (growth, new markets, budget moves at named companies, each dated) with
 * one company open on the side. An example, labelled so; the live version
 * is the signals feed on Home.
 */
function ProductWindow({ p }: { p: V2Copy["pulse"] }) {
  const w = p.window;
  return (
    <figure className="v2-window v2-rise relative mx-auto max-w-[1080px] overflow-hidden rounded-t-[18px] border border-b-0 border-white/12 bg-[#101c17] text-start" style={{ animationDelay: "260ms" }} aria-label={p.example}>
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden>{[0, 1, 2].map((i) => <span key={i} className="size-2.5 rounded-full bg-white/15" />)}</span>
        <span className="mx-auto font-latin text-[12px] text-white/40" dir="ltr">intro.sa/home</span>
        <span className="rounded-full bg-white/10 px-2 py-0.5 text-[11px] text-white/60">{p.example}</span>
      </div>
      <div className="grid min-h-[380px] grid-cols-1 md:grid-cols-[170px_minmax(0,1fr)] lg:grid-cols-[170px_minmax(0,1fr)_300px]">
        <ul className="hidden flex-col gap-0.5 border-e border-white/10 p-3 md:flex">
          {w.rail.map((r, i) => <li key={r} className={cx("rounded-[8px] px-2.5 py-1.5 text-[13px]", i === 1 ? "bg-white/10 text-white" : "text-white/55")}>{r}</li>)}
        </ul>
        <div className="flex flex-col">
          <div className="flex items-baseline justify-between gap-3 border-b border-white/10 px-5 py-3.5">
            <span className="text-[14.5px] font-semibold text-white">{p.title}</span>
            <span className="truncate text-[12px] text-white/45">{p.scope}</span>
          </div>
          <ul className="flex flex-col">
            {p.items.map((x, i) => (
              <li key={x.t} className={cx("flex items-start gap-3 border-b border-white/[0.07] px-5 py-3.5", i === 0 && "bg-white/[0.04]")}>
                <span className="mt-1.5 size-2 shrink-0 rounded-full bg-[var(--v2-signal)]" />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-[14px] font-medium leading-[21px] text-white rtl:leading-[24px]">{x.t}</span>
                  <span className="text-[12.5px] text-white/50">{x.d}</span>
                </span>
                <span className="hidden shrink-0 flex-col items-end gap-1 sm:flex">
                  <span className="rounded-full bg-[var(--v2-signal)]/15 px-2 py-0.5 text-[11px] font-medium text-[#f5c46b]">{x.kind}</span>
                  <span className="text-[11px] text-white/40">{x.source}</span>
                </span>
              </li>
            ))}
          </ul>
          <span className="px-5 py-3 text-[12.5px] text-white/45">{p.foot}</span>
        </div>
        <aside className="hidden flex-col gap-3 border-s border-white/10 p-4 lg:flex">
          <span className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-[10px] bg-mint text-[14px] font-semibold text-brand">{w.company[0]}</span>
            <span className="flex flex-col"><span className="text-[14px] font-semibold text-white">{w.company}</span><span className="text-[11.5px] text-white/45">{w.meta}</span></span>
          </span>
          <span className="rounded-[10px] bg-[var(--v2-signal)]/12 px-3 py-2 text-[12.5px] text-[#f5c46b]">{w.why}</span>
          <span className="mt-1 text-[11.5px] font-semibold text-white/50">{w.decides}</span>
          {w.people.map((x, i) => (
            <span key={x.n} className="flex items-center gap-2.5">
              <span className="flex size-7 items-center justify-center rounded-full bg-white/10 text-[11px] font-semibold text-white">{x.n[0]}</span>
              <span className="flex min-w-0 flex-1 flex-col"><span className="truncate text-[13px] font-medium text-white">{x.n}</span><span className="truncate text-[11.5px] text-white/45">{x.r}</span></span>
              {i > 0 && <span className="shrink-0 rounded-full px-2 py-0.5 text-[10.5px] text-white/60 outline outline-1 -outline-offset-1 outline-white/20">{w.unlock}</span>}
            </span>
          ))}
        </aside>
      </div>
    </figure>
  );
}

/** The small working preview on each "way to start" card: what that product looks like in use. */
export function WayPreview({ kind, p }: { kind: V2Copy["ways"]["items"][number]["href"]; p: V2Copy["ways"]["previews"] }) {
  const box = "rounded-[14px] bg-white p-3 outline outline-1 -outline-offset-1 outline-line text-[13px]";
  if (kind === "gtm") return (
    <div className={box} aria-hidden>
      <div className="mb-2 flex items-center gap-2 rounded-[10px] bg-surface-2 px-2.5 py-1.5"><Icon name="globe" size={12} className="text-subtle" /><span className="font-latin text-ink" dir="ltr">{p.gtm.site}</span></div>
      <ul className="flex flex-col gap-1.5">
        {p.gtm.steps.map((st) => <li key={st} className="flex items-center gap-2 text-ink"><span className="flex size-4 items-center justify-center rounded-full bg-brand text-white"><Icon name="check" size={9} /></span>{st}</li>)}
        <li className="flex items-center gap-2 text-muted"><span className="flex size-4 items-center justify-center rounded-full bg-surface"><Icon name="lock" size={9} /></span>{p.gtm.locked}</li>
      </ul>
    </div>
  );
  if (kind === "search") return (
    <div className={box} aria-hidden>
      <span className="font-semibold text-ink">{p.company.name}</span>
      <ul className="mt-2 flex flex-col divide-y divide-line">
        {p.company.rows.map((r, i) => (
          <li key={r.n} className="flex items-center gap-2 py-1.5">
            <span className="flex min-w-0 flex-1 flex-col"><span className="font-medium text-ink">{r.n}</span><span className="truncate text-[12px] text-muted">{r.r}</span></span>
            <span className={cx("shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium", i === 0 ? "bg-success-soft text-success-ink" : "bg-surface text-subtle")}>{r.tag}</span>
          </li>
        ))}
      </ul>
      <div className="mt-1.5 flex flex-wrap items-center gap-2 rounded-[10px] bg-[var(--v2-signal-soft)] px-2.5 py-1.5"><span className="size-1.5 rounded-full bg-[var(--v2-signal)]" /><span className="text-ink">{p.company.signal}</span><span className="text-[11.5px] text-[#7a4b06]">{p.company.source}</span></div>
    </div>
  );
  if (kind === "list") return (
    <div className={box} aria-hidden>
      <span className="text-[12px] text-muted">{p.list.goal}</span>
      <ul className="mt-2 flex flex-col gap-1.5">
        {p.list.rows.map((r) => (
          <li key={r.n} className="flex items-center gap-2 rounded-[10px] bg-surface-2 px-2.5 py-2">
            <span className="flex size-6 items-center justify-center rounded-full bg-mint text-[11px] font-semibold text-brand">{r.n[0]}</span>
            <span className="flex min-w-0 flex-1 flex-col"><span className="font-medium text-ink">{r.n}</span><span className="text-[12px] text-muted">{r.r}</span></span>
            <span className="shrink-0 rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-medium text-success-ink">{r.fit}</span>
          </li>
        ))}
      </ul>
    </div>
  );
  return (
    <div className={cx(box, "overflow-hidden p-0")} aria-hidden>
      <table className="w-full text-start text-[12.5px]">
        <thead className="bg-surface-2 text-muted"><tr>{p.import.cols.map((c) => <th key={c} className="px-3 py-1.5 text-start font-semibold">{c}</th>)}</tr></thead>
        <tbody>{p.import.rows.map((r) => <tr key={r[0]} className="border-t border-line">{r.map((c, i) => <td key={c} className={cx("px-3 py-1.5", i === 0 ? "font-medium text-ink" : "text-muted")}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

/** The three credit packs, from lib/billing/packages.ts. */
export function Packs({ t }: { t: V2Copy }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-3">
      {PACKAGES.map((k) => {
        const popular = "popular" in k && k.popular;
        return (
          <li key={k.id} className={cx("flex flex-col gap-1 rounded-[20px] bg-white p-5 outline -outline-offset-1", popular ? "outline-2 outline-brand" : "outline-1 outline-line")}>
            <span className="flex items-center justify-between gap-2 text-[14px] font-semibold text-ink">
              {k[t.locale]}
              {popular && <span className="rounded-full bg-mint px-2 py-0.5 text-[11.5px] font-medium text-brand">{t.pricing.popular}</span>}
            </span>
            <span className="font-latin text-[36px] font-medium tracking-[-1px] text-ink">{k.sar} <span className="text-[15px] font-normal text-muted">{t.pricing.currency}</span></span>
            <span className="text-[14px] text-ink-2">{t.pricing.perCredits(k.credits)}</span>
            <span className="text-[12.5px] text-subtle">{t.pricing.perCredit((k.sar / k.credits).toFixed(2))}</span>
          </li>
        );
      })}
    </ul>
  );
}

/** Questions as an accordion. */
export function Faq({ items }: { items: V2Copy["faq"]["items"] }) {
  return (
    <div className="flex flex-col divide-y divide-line border-y border-line">
      {items.map((f) => (
        <details key={f.q} className="group py-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-semibold text-ink">
            {f.q}<Icon name="chevron-down" size={16} className="shrink-0 text-subtle transition-transform group-open:rotate-180" />
          </summary>
          <p className="mt-3 text-[15px] leading-[25px] text-ink-2 rtl:leading-[28px]">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
