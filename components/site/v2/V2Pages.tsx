import type { ReactNode } from "react";
import { Geist, Instrument_Serif } from "next/font/google";
import type { PagesCopy } from "@/lib/site/v2-pages";
import type { V2Copy } from "@/lib/site/v2";
import { Icon, cx, type IconKey } from "../ui";
import { V2FooterBar, V2Nav, v2Base, wrap } from "./Chrome";
import { Faq, Head, Packs, WayPreview } from "./V2";
import "../../../app/site.css";
import "../../../app/v2.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", variable: "--font-serif", display: "swap" });

type Page = "product" | "company" | "leads" | "who" | "pricing";
const PATH: Record<Page, string> = { product: "/product", company: "/product/company", leads: "/product/leads", who: "/who", pricing: "/pricing" };
const NAV: Record<Page, "product" | "who" | "pricing"> = { product: "product", company: "product", leads: "product", who: "who", pricing: "pricing" };

/** A v2 sub-page: the grain header with nav and the page's title, light sections, a grain closing band. */
function Frame({ t, page, signedIn, title, sub, actions, children, cta }: {
  t: V2Copy; page: Page; signedIn: boolean; title: string; sub: string; actions?: ReactNode; children: ReactNode;
  cta: { heading: string; sub: string; button: string; href: string };
}) {
  const ar = t.locale === "ar";
  const other = `${v2Base(ar ? "en" : "ar")}${PATH[page]}`;
  return (
    <div lang={t.locale} dir={t.dir} data-dir={t.dir} className={`site v2 ${geist.variable} ${serif.variable} bg-[var(--v2-paper)] text-ink`}>
      <header className="v2-grain text-white">
        <V2Nav t={t} signedIn={signedIn} other={other} current={NAV[page]} />
        <div className={cx(wrap, "flex flex-col gap-5 pt-12 pb-16 lg:pt-16 lg:pb-20")}>
          <h1 className={cx("v2-serif max-w-[880px] text-white", ar ? "text-[38px] leading-[1.35] sm:text-[48px]" : "text-[48px] leading-[1.02] sm:text-[68px]")}>{title}</h1>
          <p className="max-w-[680px] text-[17px] leading-[27px] text-white/80 sm:text-[18.5px] sm:leading-[29px] rtl:leading-[31px]">{sub}</p>
          {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
        </div>
      </header>
      <main>{children}</main>
      <footer className="v2-grain text-white">
        <div className={cx(wrap, "flex flex-col items-start gap-4 py-16")}>
          <h2 className={cx("v2-serif max-w-[760px] text-white", ar ? "text-[34px] leading-[1.35]" : "text-[44px] leading-[1.05]")}>{cta.heading}</h2>
          <p className="text-[17px] text-white/75">{cta.sub}</p>
          <a href={cta.href} className="flex h-12 items-center gap-2 rounded-full bg-white px-6 text-[15px] font-medium text-[#0f2a20]" data-testid="v2-page-cta">{cta.button}<Icon name="arrow-right" size={14} flip={ar} /></a>
        </div>
        <V2FooterBar t={t} other={other} />
      </footer>
    </div>
  );
}

const btnLight = "flex h-11 items-center gap-2 rounded-full bg-white px-5 text-[14.5px] font-medium text-[#0f2a20]";
const btnGhost = "flex h-11 items-center gap-2 rounded-full px-5 text-[14.5px] font-medium text-white outline outline-1 -outline-offset-1 outline-white/30 hover:bg-white/10";
const section = (alt?: boolean) => cx(alt && "border-y border-line bg-white");

function Features({ heading, items, icons }: { heading: string; items: { t: string; d: string; cost: string }[]; icons: IconKey[] }) {
  return (
    <section className={section(true)}>
      <div className={cx(wrap, "flex flex-col gap-10 py-20")}>
        <Head id="features-h" heading={heading} body="" />
        <ul className="grid gap-4 sm:grid-cols-2">
          {items.map((f, i) => (
            <li key={f.t} className="flex flex-col gap-2 rounded-[20px] bg-[var(--v2-paper)] p-6 outline outline-1 -outline-offset-1 outline-line">
              <span className="flex size-10 items-center justify-center rounded-[12px] bg-mint text-brand"><Icon name={icons[i] ?? "check"} size={18} /></span>
              <h3 className="mt-1 text-[18px] font-semibold text-ink">{f.t}</h3>
              <p className="text-[15px] leading-[24px] text-ink-2 rtl:leading-[27px]">{f.d}</p>
              <span className="mt-auto w-fit rounded-full bg-success-soft px-2.5 py-0.5 text-[12.5px] font-medium text-success-ink">{f.cost}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** A short real sequence (numbered because it is one). */
function Sequence({ heading, body, steps }: { heading: string; body: string; steps: { t: string; d: string }[] }) {
  return (
    <section>
      <div className={cx(wrap, "flex flex-col gap-10 py-20")}>
        <Head id="seq-h" heading={heading} body={body} />
        <ol className="grid gap-3 md:grid-cols-3">
          {steps.map((s, i) => (
            <li key={s.t} className="flex items-start gap-4 rounded-[20px] bg-white p-5 outline outline-1 -outline-offset-1 outline-line">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#0f2a20] font-latin text-[14px] font-semibold text-white">{i + 1}</span>
              <span className="flex flex-col gap-0.5"><span className="text-[16px] font-semibold text-ink">{s.t}</span><span className="text-[14px] text-muted">{s.d}</span></span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- /product ---------- */
export function ProductPage({ t, p, signedIn }: { t: V2Copy; p: PagesCopy; signedIn: boolean }) {
  const c = p.product;
  const ar = t.locale === "ar";
  const base = v2Base(t.locale);
  const more: Record<string, string> = { gtm: `/gtm?lang=${t.locale}`, search: `${base}/product/company`, list: `${base}/who`, import: `${base}/product/leads` };
  return (
    <Frame t={t} page="product" signedIn={signedIn} title={c.title} sub={c.sub}
      cta={{ ...c.cta, href: `/gtm?lang=${t.locale}` }}>
      <section>
        <div className={cx(wrap, "py-20")}>
          <ul className="grid gap-4 md:grid-cols-2">
            {t.ways.items.map((w) => (
              <li key={w.title} className="flex flex-col gap-3 rounded-[22px] bg-white p-6 outline outline-1 -outline-offset-1 outline-line">
                <div className="flex flex-col gap-1">
                  <h2 className="text-[21px] font-semibold text-ink">{w.title}</h2>
                  <span className="text-[13px] font-medium text-[var(--v2-verified)]">{w.cost}</span>
                </div>
                <p className="text-[15px] leading-[24px] text-ink-2 rtl:leading-[27px]">{w.body}</p>
                <WayPreview kind={w.href} p={t.ways.previews} />
                <a href={more[w.href]} className="mt-auto flex h-10 w-fit items-center gap-2 rounded-full bg-[#0f2a20] px-4 text-[14px] font-medium text-white">{w.cta}<Icon name="arrow-right" size={13} flip={ar} /></a>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section className={section(true)}>
        <div className={cx(wrap, "flex flex-col gap-8 py-20")}>
          <Head id="split-h" heading={c.splitHeading} body="" />
          <div className="grid gap-4 md:grid-cols-2">
            {[c.free, c.account].map((col, i) => (
              <div key={col.label} className={cx("flex flex-col gap-4 rounded-[22px] p-6", i ? "v2-grain text-white" : "bg-[var(--v2-paper)] outline outline-1 -outline-offset-1 outline-line")}>
                <div className="flex flex-col"><span className="text-[19px] font-semibold">{col.label}</span><span className={cx("text-[14px]", i ? "text-white/70" : "text-muted")}>{col.sub}</span></div>
                <ul className="flex flex-col gap-2.5">
                  {col.items.map((it) => <li key={it} className="flex items-center gap-2.5 text-[15px]"><Icon name={i ? "sparkles" : "check"} size={15} className={i ? "text-[var(--v2-signal)]" : "text-brand"} />{it}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Frame>
  );
}

/* ---------- /product/company ---------- */
export function CompanyPage({ t, p, signedIn }: { t: V2Copy; p: PagesCopy; signedIn: boolean }) {
  const c = p.company;
  const m = c.mock;
  const base = v2Base(t.locale);
  return (
    <Frame t={t} page="company" signedIn={signedIn} title={c.title} sub={c.sub}
      actions={<><a href={`${base}#company`} className={btnLight}>{c.primary}</a><a href={`${base}/pricing`} className={btnGhost}>{c.secondary}</a></>}
      cta={{ ...c.cta, href: `${base}#company` }}>
      <section>
        <div className={cx(wrap, "py-16")}>
          <div className="overflow-hidden rounded-[22px] bg-white shadow-[0_40px_100px_-50px_#0f2a2080] outline outline-1 -outline-offset-1 outline-line" aria-label={m.example}>
            <div className="flex flex-wrap items-center gap-4 border-b border-line p-5">
              <span className="flex size-12 items-center justify-center rounded-[14px] bg-mint text-[17px] font-semibold text-brand">{m.name[0]}</span>
              <span className="flex flex-1 flex-col"><span className="text-[19px] font-semibold text-ink">{m.name}</span><span className="text-[13.5px] text-muted">{m.meta}</span></span>
              <span className="rounded-full bg-surface px-2.5 py-1 text-[12px] font-medium text-subtle">{m.example}</span>
            </div>
            <div className="flex gap-1 border-b border-line px-4">
              {m.tabs.map((tab, i) => <span key={tab} className={cx("px-3 py-3 text-[14px] font-medium", i ? "text-muted" : "border-b-2 border-brand text-ink")}>{tab}</span>)}
            </div>
            <div className="grid lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[560px] text-[14px]">
                  <thead className="bg-surface-2 text-[12.5px] text-muted"><tr>{m.cols.map((h) => <th key={h} className="px-5 py-2.5 text-start font-semibold">{h}</th>)}</tr></thead>
                  <tbody>
                    {m.rows.map((r) => (
                      <tr key={r.n} className="border-t border-line">
                        <td className="px-5 py-3"><span className="flex items-center gap-3"><span className="flex size-8 items-center justify-center rounded-full bg-avatar text-[12px] font-semibold">{r.n[0]}</span><span className="font-semibold text-ink">{r.n}</span></span></td>
                        <td className="px-5 py-3 text-ink-2">{r.r}</td>
                        <td className="px-5 py-3">{r.open
                          ? <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2.5 py-1 text-[12px] font-semibold text-success-ink"><Icon name="check" size={11} />{m.verified}</span>
                          : <span className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12.5px] font-medium text-ink outline outline-1 -outline-offset-1 outline-line"><Icon name="lock" size={11} />{m.unlock}</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <aside className="flex flex-col gap-3 border-line p-5 lg:border-s">
                <span className="flex items-center gap-1.5 text-[13px] font-semibold text-[#7a4b06]"><span className="size-2 rounded-full bg-[var(--v2-signal)]" />{m.whyLabel}</span>
                {m.why.map((w) => (
                  <div key={w.t} className="flex flex-col gap-1 rounded-[14px] bg-[var(--v2-signal-soft)] p-3.5">
                    <span className="text-[14px] font-medium text-ink">{w.t}</span><span className="text-[12px] text-[#7a4b06]">{w.s}</span>
                  </div>
                ))}
              </aside>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-1 border-t border-line bg-surface-2 px-5 py-3 text-[12.5px] text-muted">{m.legend.map((l) => <span key={l}>{l}</span>)}</div>
          </div>
        </div>
      </section>
      <Features heading={c.featuresHeading} items={c.features} icons={["user-check", "lock", "newspaper", "building"]} />
      <Sequence heading={c.nextHeading} body={c.nextBody} steps={c.steps} />
    </Frame>
  );
}

/* ---------- /product/leads ---------- */
export function LeadsPage({ t, p, signedIn }: { t: V2Copy; p: PagesCopy; signedIn: boolean }) {
  const c = p.leads;
  const m = c.mock;
  const leadsHref = (path: string) => (signedIn ? `${path}?lang=${t.locale}` : `/login?lang=${t.locale}&next=${encodeURIComponent(`${path}?lang=${t.locale}`)}`);
  return (
    <Frame t={t} page="leads" signedIn={signedIn} title={c.title} sub={c.sub}
      actions={<><a href={leadsHref("/leads")} className={btnLight}>{c.primary}</a><a href={leadsHref("/leads/import")} className={btnGhost}>{c.secondary}</a></>}
      cta={{ ...c.cta, href: leadsHref("/leads") }}>
      <section>
        <div className={cx(wrap, "py-16")}>
          <div className="flex flex-col gap-4 rounded-[22px] bg-white p-5 shadow-[0_40px_100px_-50px_#0f2a2080] outline outline-1 -outline-offset-1 outline-line" aria-label={m.example}>
            <div className="flex flex-wrap items-center gap-2">
              {m.tabs.map((tab, i) => <span key={tab} className={cx("rounded-full px-3 py-1.5 text-[13.5px] font-medium", i ? "text-muted" : "bg-[#0f2a20] text-white")}>{tab}</span>)}
              <span className="flex-1" />
              <span className="rounded-full bg-surface px-2.5 py-1 text-[12px] font-medium text-subtle">{m.example}</span>
            </div>
            <div className="grid gap-3 lg:grid-cols-[repeat(4,minmax(0,1fr))_minmax(0,1.1fr)]">
              {m.columns.map((col) => (
                <div key={col.name} className="flex flex-col gap-2 rounded-[16px] bg-surface-2 p-2.5">
                  <span className="flex items-center justify-between px-1 text-[13px] font-semibold text-ink">{col.name}<span className="text-subtle">{col.cards.length}</span></span>
                  {col.cards.map((k) => (
                    <div key={k.n} className="flex flex-col gap-1 rounded-[12px] bg-white p-3 outline outline-1 -outline-offset-1 outline-line">
                      <span className="text-[14px] font-semibold text-ink">{k.n}</span>
                      <span className="text-[12px] text-muted">{k.r}</span>
                      <span className="mt-1 flex items-center justify-between gap-2 text-[12px]"><span className="text-ink-2">{k.note}</span><span className="shrink-0 text-subtle">{k.when}</span></span>
                    </div>
                  ))}
                </div>
              ))}
              <div className="v2-grain flex flex-col gap-2 rounded-[16px] p-3 text-white">
                <span className="text-[13px] font-semibold">{m.dueLabel} · {m.due.length}</span>
                {m.due.map((d) => <div key={d.t} className="flex flex-col rounded-[12px] bg-white/10 p-2.5"><span className="text-[13.5px] font-medium">{d.t}</span><span className="text-[12px] text-white/65">{d.who}</span></div>)}
              </div>
            </div>
          </div>
        </div>
      </section>
      <Features heading={c.featuresHeading} items={c.features} icons={["target", "message", "calendar-check", "file-text"]} />
      <Sequence heading={c.sendHeading} body={c.sendBody} steps={c.steps} />
    </Frame>
  );
}

/* ---------- /who ---------- */
export function WhoPage({ t, p, signedIn }: { t: V2Copy; p: PagesCopy; signedIn: boolean }) {
  const c = p.who;
  const base = v2Base(t.locale);
  const tryHref = (key: string, q: string) => (key === "brief" ? `/start?${new URLSearchParams({ lang: t.locale, to: "new", q })}` : key === "person" || key === "customers" ? `/start?${new URLSearchParams({ lang: t.locale, mode: key === "person" ? "person" : "companies", q })}` : `${base}#search`);
  return (
    <Frame t={t} page="who" signedIn={signedIn} title={c.title} sub={c.sub} cta={{ ...c.cta, href: `${base}#search` }}>
      <section className="border-b border-line bg-white">
        <ul className={cx(wrap, "grid gap-px py-0 sm:grid-cols-2 lg:grid-cols-4")}>
          {c.kinds.map((k, i) => (
            <li key={k.t} className="flex flex-col gap-1 py-6 lg:px-5 lg:first:ps-0">
              <Icon name={(["building", "users", "user-search", "newspaper"] as IconKey[])[i]} size={17} className="text-brand" />
              <span className="mt-1 text-[15.5px] font-semibold text-ink">{k.t}</span>
              <span className="text-[13.5px] text-muted">{k.d}</span>
              <span className="mt-1 w-fit rounded-full bg-success-soft px-2 py-0.5 text-[12px] font-medium text-success-ink">{k.cost}</span>
            </li>
          ))}
        </ul>
      </section>
      {c.types.map((ty, i) => (
        <section key={ty.key} className={section(i % 2 === 1)}>
          <div className={cx(wrap, "grid items-center gap-10 py-20 lg:grid-cols-2")}>
            <div className={cx("flex flex-col gap-5", i % 2 === 1 && "lg:order-2")}>
              <h2 className="v2-serif text-[38px] leading-[1.08] text-ink rtl:text-[30px] rtl:leading-[1.4]">{ty.t}</h2>
              <p className="text-[17px] leading-[27px] text-ink-2 rtl:leading-[30px]">{ty.d}</p>
              <Chips label={c.seeLabel} items={ty.see} />
              <Chips label={c.reasonsLabel} items={ty.reasons} signal />
            </div>
            <div className="flex flex-col gap-3 rounded-[22px] bg-white p-4 shadow-[0_30px_80px_-50px_#0f2a2080] outline outline-1 -outline-offset-1 outline-line">
              <div className="flex items-center gap-2 rounded-[14px] bg-surface-2 px-3.5 py-3"><Icon name="search" size={15} className="text-subtle" /><span className="text-[14.5px] text-ink">{ty.query}</span></div>
              <ul className="flex flex-col divide-y divide-line">
                {ty.results.map((r) => (
                  <li key={r.n} className="flex items-center gap-3 py-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-mint text-[13px] font-semibold text-brand">{r.n[0]}</span>
                    <span className="flex min-w-0 flex-1 flex-col"><span className="text-[14.5px] font-semibold text-ink">{r.n}</span><span className="text-[12.5px] text-muted">{r.r}</span></span>
                    <span className="max-w-[45%] shrink-0 rounded-full bg-[var(--v2-signal-soft)] px-2.5 py-1 text-[12px] text-[#7a4b06]">{r.note}</span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[12px] text-subtle">{c.exampleLabel}</span>
                <a href={tryHref(ty.key, ty.query)} className="flex h-9 items-center gap-1.5 rounded-full bg-[#0f2a20] px-3.5 text-[13px] font-medium text-white" data-testid={`v2-who-${ty.key}`}>{c.tryLabel}</a>
              </div>
            </div>
          </div>
        </section>
      ))}
    </Frame>
  );
}

function Chips({ label, items, signal }: { label: string; items: string[]; signal?: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-[13px] font-semibold text-muted">{label}</span>
      <span className="flex flex-wrap gap-1.5">{items.map((x) => <span key={x} className={cx("rounded-full px-3 py-1 text-[13.5px]", signal ? "bg-[var(--v2-signal-soft)] text-[#7a4b06]" : "bg-white text-ink outline outline-1 -outline-offset-1 outline-line")}>{x}</span>)}</span>
    </div>
  );
}

/* ---------- /pricing ---------- */
export function PricingPage({ t, p, signedIn }: { t: V2Copy; p: PagesCopy; signedIn: boolean }) {
  const c = p.pricing;
  return (
    <Frame t={t} page="pricing" signedIn={signedIn} title={c.title} sub={c.sub} cta={{ ...c.cta, href: signedIn ? `/billing?lang=${t.locale}` : `/login?lang=${t.locale}` }}>
      <section>
        <div className={cx(wrap, "flex flex-col gap-3 py-16")}>
          <Packs t={t} />
          <p className="text-[13px] text-muted">{t.pricing.note}</p>
        </div>
      </section>
      <section className={section(true)}>
        <div className={cx(wrap, "grid gap-10 py-20 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]")}>
          <Head id="credits-h" heading={c.tableHeading} body={c.tableBody} />
          <ul className="flex flex-col divide-y divide-line border-y border-line">
            {c.rows.map((r) => (
              <li key={r.t} className="flex items-center gap-4 py-4">
                <span className="flex min-w-0 flex-1 flex-col"><span className="text-[15.5px] font-semibold text-ink">{r.t}</span><span className="text-[13.5px] text-muted">{r.d}</span></span>
                <span className="shrink-0 text-[15px] font-semibold text-ink">{r.v}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <section>
        <div className={cx(wrap, "grid gap-8 py-20 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]")}>
          <h2 className="v2-serif text-[40px] leading-[1.06] text-ink rtl:text-[32px] rtl:leading-[1.4]">{c.faqHeading}</h2>
          <Faq items={t.faq.items} />
        </div>
      </section>
    </Frame>
  );
}
