import type { ReactNode } from "react";
import { PACKAGES, checkoutHref, packFeatures } from "@/lib/billing/packages";
import { DIRECTORY_SIZE } from "@/lib/campaigns/showcase";
import { STAGE_LABEL } from "@/lib/crm";
import { EXAMPLES, EXAMPLES_PAGE, STARTER_IDS, exampleHref } from "@/lib/site/examples";
import { BUY_FIRST, LANDING } from "@/lib/site/landing";
import { placesHubPath } from "@/lib/site/place-pages";
import { PRODUCTS } from "@/lib/site/products";
import { TOOLS, type ToolLang } from "@/lib/site/tools";
import { Audiences } from "./Audiences";
import { CampaignShowcase } from "./CampaignShowcase";
import { Flows } from "./Flows";
import { CloseSearch, HeroSearch } from "./HeroSearch";
import { ProductMark, ProductName } from "./ProductMark";
import { ReadTabs } from "./ReadTabs";
import { ToolBox } from "./ToolBox";
import { ToolsShell } from "./ToolsShell";
import { Container, Icon, cx } from "./ui";

/**
 * The front door (/ and /ar). The search box answers on the page before any
 * account, then the page follows one example, a software company
 * selling to an insurer, through the products in the order the work happens:
 * who decides, what the company does, the message, the follow-up. Before the
 * story: the three kinds of companies to reach, and the packs. After it: the
 * other ways in (use cases, ready lists, free tools) and one more search box.
 * Words, and the switch that puts buying credits first (BUY_FIRST):
 * lib/site/landing.ts.
 */
export function Landing({ lang, signedIn }: { lang: ToolLang; signedIn: boolean }) {
  const t = LANDING[lang];
  const ar = lang === "ar";
  const fmt = (n: number) => n.toLocaleString("en");
  const examplesHref = ar ? "/ar/examples" : "/examples";
  const buyer = t.hero.people.flat().find((p) => p.decides)!;
  const from = fmt(Math.min(...PACKAGES.map((p) => p.sar)));
  const offer = <Offer lang={lang} />;
  return (
    <ToolsShell lang={lang} signedIn={signedIn} current="tools" bleed>
      <section aria-labelledby="hero-h" className="bg-[linear-gradient(180deg,#e9f1ee_0%,#f1f5f1_62%,#fafaf7_100%)] pt-12 pb-12 sm:pt-16 sm:pb-16">
        <div className="mx-auto mb-7 flex max-w-[860px] flex-col items-center px-4 text-center">
          <p className="text-[15px] font-medium text-success-ink">{t.hero.eyebrow(fmt(DIRECTORY_SIZE))}</p>
          <h1 id="hero-h" className="display mt-4 font-display text-[40px] leading-[1.08] font-medium tracking-[-1.6px] text-ink text-balance sm:text-[64px] sm:tracking-[-2.6px]">{t.hero.heading[0]} <br className="max-sm:hidden" />{t.hero.heading[1]}</h1>
          <p className="mt-5 max-w-[620px] text-[17px] leading-[1.6] text-pretty text-ink-2 sm:text-[19px] rtl:leading-[1.85]">{t.hero.sub}</p>
          {BUY_FIRST && (
            <>
              <a href="#offer" data-testid="hero-buy" data-track="Buy credits clicked" className="mt-7 flex h-14 items-center gap-2.5 rounded-[14px] bg-brand px-7 text-[17px] font-medium text-white hover:bg-brand-2">{t.hero.buy(from)}<Icon name="arrow-right" size={16} flip /></a>
              <p className="mt-3 text-[14px] leading-[1.6] text-muted">{t.hero.buyNote}</p>
            </>
          )}
        </div>
        <HeroSearch lang={lang} signedIn={signedIn} />
      </section>

      <Band id="who" labelledBy="who-h">
        <div className="mb-10 max-w-[680px]">
          <H2 id="who-h">{t.who.heading}</H2>
          <Body className="mt-3">{t.who.body}</Body>
        </div>
        <Audiences lang={lang} />
      </Band>

      {BUY_FIRST && offer}

      <Band id="decide" labelledBy="decide-h">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="flex flex-col gap-5">
            <ProductName id="decide" lang={lang} />
            <H2 id="decide-h">{t.decide.heading}</H2>
            {t.decide.body.map((p) => <Body key={p}>{p}</Body>)}
            <More href="#people">{t.decide.link}</More>
          </div>
          <div className="rounded-[24px] bg-white p-6 outline outline-1 -outline-offset-1 outline-rule sm:p-8">
            <div className="flex items-center gap-4 pb-5">
              <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-accent text-[21px] font-medium text-white">{buyer.initial}</span>
              <span className="flex min-w-0 flex-1 flex-col"><span className="text-[20px] font-medium text-ink">{buyer.name}</span><span className="text-[14.5px] text-muted">{buyer.role}</span></span>
              <span className="shrink-0 rounded-full bg-accent-soft px-3 py-1.5 text-[13px] font-medium text-accent-ink">{t.decide.badge}</span>
            </div>
            <dl>
              {t.decide.rows.map((r) => (
                <div key={r.label} className="flex items-start justify-between gap-5 border-t border-rule py-4">
                  <dt className="flex shrink-0 items-center gap-2.5 text-[14.5px] text-muted"><Icon name={r.icon} size={17} />{r.label}</dt>
                  <dd className="flex min-w-0 flex-col text-end"><span dir={r.ltr ? "ltr" : undefined} className={cx("text-[15.5px] text-ink", r.ltr && "font-latin max-sm:text-[13.5px] whitespace-nowrap rtl:text-left")}>{r.value}</span><span className="text-[13px] text-subtle">{r.source}</span></dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <div className="mt-14 grid gap-8 border-t border-rule pt-10 sm:grid-cols-2 sm:gap-20">
          {[t.decide.byHand, t.decide.withIntro].map(([h, p], i) => (
            <div key={h}><h3 className={cx("text-[18px] font-medium", i ? "text-brand" : "text-ink")}>{h}</h3><p className="mt-2 text-[15.5px] leading-[1.7] text-muted rtl:leading-[1.9]">{p}</p></div>
          ))}
        </div>
      </Band>

      <Band id="read" labelledBy="read-h" className="bg-wash">
        <div className="flex flex-col items-center text-center">
          <ProductName id="read" lang={lang} />
          <H2 id="read-h" className="mt-5">{t.read.heading}</H2>
          <Body className="mt-4 mb-8 max-w-[640px]">{t.read.body}</Body>
          <ReadTabs lang={lang} />
          <p className="mt-5 text-[13.5px] text-muted">{t.read.note}. {t.hero.sample}</p>
        </div>
      </Band>

      <Band id="write" labelledBy="write-h">
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <div className="flex flex-col gap-5">
            <ProductName id="write" lang={lang} />
            <H2 id="write-h">{t.write.heading}</H2>
            {t.write.body.map((p) => <Body key={p}>{p}</Body>)}
            <More href={examplesHref}>{t.write.link}</More>
          </div>
          <div className="flex flex-col gap-3">
            <p className="text-[14px] text-muted">{t.write.addLabel}</p>
            <p className="rounded-[16px] bg-white px-5 py-4 text-[15.5px] text-ink outline outline-1 -outline-offset-1 outline-rule">{t.write.add}</p>
            <div className="overflow-hidden rounded-[24px] bg-white outline outline-1 -outline-offset-1 outline-rule">
              <div className="flex items-center gap-4 bg-accent-soft px-6 py-5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-[17px] font-medium text-white">{buyer.initial}</span>
                <span className="flex flex-col"><span className="text-[16px] font-medium text-ink">{t.write.to}</span><span className="text-[14px] text-ink-2">{buyer.role}</span></span>
              </div>
              <div className="flex flex-col gap-4 px-6 py-6 text-[16px] leading-[1.7] text-ink rtl:leading-[1.95]">
                <p className="flex items-center gap-2 text-[14px] text-muted"><Icon name="sparkles" size={15} className="text-brand" />{t.write.draft}</p>
                {t.write.lines.map((l) => <p key={l}>{l}</p>)}
                <div aria-hidden className="flex gap-2.5 pt-1 text-[14.5px] font-medium">
                  <span className="flex h-11 items-center rounded-[12px] px-5 outline outline-1 -outline-offset-1 outline-rule">{t.write.edit}</span>
                  <span className="flex h-11 items-center rounded-[12px] bg-brand px-5 text-white">{t.write.send}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Band>

      <Band id="follow" labelledBy="follow-h" className="bg-brand text-white">
        <ProductName id="follow" lang={lang} onDark />
        <div className="mt-5 grid gap-5 lg:grid-cols-2 lg:items-end lg:gap-20">
          <H2 id="follow-h" onDark>{t.follow.heading}</H2>
          <p className="text-[16.5px] leading-[1.7] text-white/80 rtl:leading-[1.9]">{t.follow.body}</p>
        </div>
        <div className="my-9 flex flex-col gap-2 border-y border-white/15 py-5 text-[15px] leading-[1.7] lg:flex-row lg:justify-between lg:gap-10">
          <span className="flex shrink-0 items-center gap-2.5 font-medium"><Icon name="edit" size={17} className="text-[#9fd3b9]" />{t.follow.noteLabel}</span>
          <span className="text-white/80">{t.follow.note}</span>
        </div>
        <ul className="-mx-4 flex snap-x scroll-px-4 items-start gap-3 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:px-0 lg:pb-0">
          {t.follow.columns.map((c) => (
            <li key={c.stage} className="w-[220px] shrink-0 snap-start rounded-[18px] bg-white/[0.08] p-3 lg:w-auto">
              <p className="flex items-center justify-between px-2 pt-1 pb-3 text-[15px] font-medium">{STAGE_LABEL[c.stage][lang]}<span className="text-white/65">{c.cards.length}</span></p>
              <ul className="flex flex-col gap-2.5">
                {c.cards.map((x) => <li key={x.name} className={cx("rounded-[13px] px-4 py-3.5", x.hot ? "bg-accent-soft" : "bg-white")}><p className="text-[15.5px] font-medium text-ink">{x.name}</p><p className="mt-0.5 text-[13.5px] text-muted">{x.meta}</p></li>)}
              </ul>
            </li>
          ))}
        </ul>
      </Band>

      <Band><Flows lang={lang} /></Band>

      <Band className="bg-wash">
        <CampaignShowcase lang={lang} />
        <div className="mt-6"><More href={placesHubPath(lang)}>{ar ? "أو تصفّح دليل الأماكن حسب المدينة" : "Or browse the places directory by city"}</More></div>
      </Band>

      <Band id="tools" labelledBy="tools-h">
        <div className="mb-8 max-w-[680px]">
          <H2 id="tools-h">{t.tools.heading}</H2>
          <Body className="mt-3">{t.tools.body}</Body>
        </div>
        <div className="grid grid-flow-row-dense grid-cols-1 gap-4 md:grid-cols-2" data-testid="tools-grid">
          {TOOLS.map((tool, i) => <ToolBox key={tool.slug} tool={tool} lang={lang} signedIn={signedIn} wide={TOOLS.length % 2 === 1 && i === 0} />)}
        </div>
        <div className="mt-8 flex flex-col gap-3" data-testid="starters">
          <p className="text-[15px] text-muted">{EXAMPLES_PAGE[lang].starters}</p>
          <ul className="flex flex-wrap gap-2">
            {STARTER_IDS.map((id) => EXAMPLES.find((e) => e.id === id)!).map((e) => (
              <li key={e.id}><a href={exampleHref(e, lang)} className="flex h-10 items-center rounded-full bg-white px-4 text-[14px] text-ink outline outline-1 -outline-offset-1 outline-rule hover:bg-wash">{e.title[lang]}</a></li>
            ))}
            <li><a href={examplesHref} data-testid="examples-link" className="flex h-10 items-center gap-1.5 rounded-full px-3 text-[14px] font-medium text-brand hover:underline">{t.tools.examples}<Icon name="arrow-right" size={13} flip /></a></li>
          </ul>
        </div>
      </Band>

      {!BUY_FIRST && offer}

      <Band id="faq" labelledBy="faq-h" className="border-t border-rule">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-20">
          <H2 id="faq-h">{t.faq.heading}</H2>
          <div>
            {t.faq.items.map((f) => (
              <details key={f.q} className="group border-t border-rule first:border-t-0 first:[&>summary]:pt-1">
                <summary className="flex cursor-pointer items-center justify-between gap-4 py-5 text-[17px] font-medium text-ink">{f.q}<Icon name="plus" size={16} className="text-muted transition-transform group-open:rotate-45" /></summary>
                <p className="max-w-[64ch] pb-6 text-[15.5px] leading-[1.75] text-muted rtl:leading-[1.95]">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Band>

      <section aria-labelledby="close-h" className="bg-[#0f2a20] px-4 py-20 text-white sm:py-28">
        <div className="mx-auto flex max-w-[760px] flex-col items-center gap-5 text-center">
          <H2 id="close-h" onDark>{t.close.heading}</H2>
          <p className="mb-3 text-[17px] text-white/75">{t.close.body}</p>
          {BUY_FIRST && <a href="#offer" data-testid="close-buy" data-track="Buy credits clicked" className="mb-3 flex h-14 items-center rounded-[14px] bg-white px-8 text-[17px] font-medium text-brand hover:bg-wash">{t.close.buy}</a>}
          <CloseSearch lang={lang} />
          <a href={examplesHref} className="mt-2 flex items-center gap-2 text-[15px] text-white/85 underline-offset-4 hover:underline">{t.close.browse}<Icon name="arrow-right" size={14} flip /></a>
        </div>
      </section>
    </ToolsShell>
  );
}

/** What a pack costs and holds, then what is free and what uses credits. */
function Offer({ lang }: { lang: ToolLang }) {
  const t = LANDING[lang].offer;
  const fmt = (n: number) => n.toLocaleString("en");
  return (
    <Band id="offer" labelledBy="offer-h" className="border-y border-rule bg-white">
      <div className="mb-10 max-w-[680px]">
        <H2 id="offer-h">{t.heading}</H2>
        <Body className="mt-3">{t.body}</Body>
      </div>
      <ul className="grid gap-4 lg:grid-cols-3">
        {PACKAGES.map((p) => {
          const popular = "popular" in p && p.popular;
          return (
            <li key={p.id} className={cx("flex flex-col rounded-[24px] p-6 sm:p-7", popular ? "bg-brand text-white" : "bg-paper text-ink outline outline-1 -outline-offset-1 outline-rule")}>
              <h3 className="flex items-center justify-between gap-3 text-[18px] font-medium">{p[lang]}{popular && <span className="rounded-full bg-white/15 px-3 py-1 text-[13px] font-normal">{t.popular}</span>}</h3>
              <p className="mt-4 text-[44px] leading-none font-medium tracking-[-1.5px]">{fmt(p.sar)} <span className={cx("text-[16px] font-normal tracking-normal", popular ? "text-white/80" : "text-muted")}>{t.currency}</span></p>
              <ul className={cx("mt-5 mb-7 flex flex-col gap-2.5 border-t pt-5 text-[15px] leading-[1.6]", popular ? "border-white/15" : "border-rule")}>
                {packFeatures(p, lang).map((f) => <li key={f} className="flex items-start gap-2.5"><Icon name="check" size={14} className={cx("mt-[5px] shrink-0", popular ? "text-[#9fd3b9]" : "text-success-ink")} />{f}</li>)}
              </ul>
              <a href={checkoutHref(p.id, lang)} aria-label={`${t.buy}: ${p[lang]}`} data-testid={`landing-pack-${p.id}`} data-track="Pack clicked" className={cx("mt-auto flex h-12 items-center justify-center rounded-[12px] text-[16px] font-medium", popular ? "bg-white text-brand hover:bg-wash" : "bg-brand text-white hover:bg-brand-2")}>{t.buy}</a>
            </li>
          );
        })}
      </ul>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-x-5 gap-y-2">
        <span className="text-[14.5px] text-muted">{t.packs}. {t.packsBody} {t.welcome}</span>
        <More href={lang === "ar" ? "/ar/pricing" : "/pricing"}>{t.all}</More>
      </div>

      <h3 className="mt-14 mb-5 text-[22px] font-medium text-ink">{t.table}</h3>
      <table className="w-full border-collapse text-start text-[15px] max-sm:block">
        <thead className="max-sm:sr-only">
          <tr className="text-[14px] text-muted">{[t.product, t.free, t.paid].map((h) => <th key={h} scope="col" className="pe-4 pb-3 text-start font-normal">{h}</th>)}</tr>
        </thead>
        <tbody className="max-sm:block">
          {PRODUCTS.map((p) => (
            <tr key={p.id} className="border-t border-rule align-top max-sm:block max-sm:py-5">
              <th scope="row" className="py-4 pe-4 text-start font-normal max-sm:block max-sm:p-0 sm:w-[28%]">
                <a href={`#${p.id}`} className="flex items-center gap-3 text-[16.5px] font-medium text-ink hover:underline"><ProductMark id={p.id} size={34} />{p[lang]}</a>
              </th>
              <td className="py-4 pe-4 leading-[1.6] text-success-ink max-sm:block max-sm:px-0 max-sm:pt-3 max-sm:pb-0 sm:w-[36%]"><span className="text-muted sm:hidden">{t.free}: </span>{p.free[lang]}</td>
              <td className="py-4 leading-[1.6] text-ink-2 max-sm:block max-sm:px-0 max-sm:pt-1 max-sm:pb-0"><span className="text-muted sm:hidden">{t.paid}: </span>{p.paid[lang]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Band>
  );
}

function Band({ id, labelledBy, className, children }: { id?: string; labelledBy?: string; className?: string; children: ReactNode }) {
  return <section id={id} aria-labelledby={labelledBy} className={cx("scroll-mt-16 py-16 sm:py-24", className)}><Container>{children}</Container></section>;
}

function H2({ id, onDark, className, children }: { id: string; onDark?: boolean; className?: string; children: ReactNode }) {
  return <h2 id={id} className={cx("display font-display text-[32px] leading-[1.12] font-medium tracking-[-1px] text-balance sm:text-[44px] sm:tracking-[-1.6px]", onDark ? "text-white" : "text-ink", className)}>{children}</h2>;
}

function Body({ className, children }: { className?: string; children: ReactNode }) {
  return <p className={cx("text-[16.5px] leading-[1.7] text-pretty text-muted rtl:leading-[1.95]", className)}>{children}</p>;
}

function More({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} className="flex w-fit items-center gap-2 text-[15.5px] font-medium text-success-ink underline-offset-4 hover:underline">{children}<Icon name="arrow-right" size={14} flip /></a>;
}
