import { Geist, Inter_Tight } from "next/font/google";
import { INCLUDED, PACKAGES, checkoutHref, packFeatures } from "@/lib/billing/packages";
import type { PricingCopy } from "@/lib/site/pricing";
import { SiteFooter, SiteHeader } from "./SiteChrome";
import { Container, Icon, PillLink, cx } from "./ui";
import "../../app/site.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
const interTight = Inter_Tight({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-inter-tight", display: "swap" });

const fmt = (n: number) => n.toLocaleString("en");

/**
 * Pricing, English (/pricing) and Arabic (/ar/pricing). Each pack's Buy button
 * goes to /billing/checkout for that pack: a signed-out visitor signs in (and
 * onboards) first and lands on the same checkout, one click from Moyasar.
 */
export function PricingPage({ t, signedIn }: { t: PricingCopy; signedIn: boolean }) {
  const lang = t.locale;
  const other = lang === "ar" ? "/pricing" : "/ar/pricing";
  return (
    <div lang={lang} dir={t.dir} data-dir={t.dir} className={`site ${geist.variable} ${interTight.variable} bg-white`}>
      <SiteHeader lang={lang} signedIn={signedIn} active="pricing" otherHref={other} />
      <main id="main">
        <section aria-labelledby="pricing-heading" className="pt-14 pb-10 sm:pt-20">
          <Container className="flex flex-col items-center gap-4 text-center">
            <span className="rounded-full bg-mint px-3 py-1 text-[13px] font-medium text-brand">{t.hero.eyebrow}</span>
            <h1 id="pricing-heading" className="display max-w-[760px] font-display text-[38px] leading-[1.08] font-medium tracking-[-1.5px] text-balance text-ink sm:text-[54px] sm:tracking-[-2.4px] rtl:leading-[1.3] rtl:tracking-normal">{t.hero.heading}</h1>
            <p className="max-w-[620px] text-[17px] leading-[27px] text-muted rtl:leading-[30px]">{t.hero.sub}</p>
            {!signedIn && <p className="flex items-center gap-2 text-[14px] font-medium text-brand"><Icon name="sparkles" size={14} />{t.hero.free}</p>}
          </Container>
        </section>

        <section aria-label={t.hero.eyebrow} className="pb-16">
          <Container className="flex flex-col gap-4">
            <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {PACKAGES.map((p) => {
                const popular = "popular" in p && p.popular;
                return (
                  <li key={p.id} data-testid={`pack-${p.id}`} className={cx("relative flex flex-col gap-5 rounded-[22px] bg-white p-6 outline -outline-offset-1", popular ? "outline-2 outline-brand shadow-[0_18px_40px_-24px_rgba(14,90,74,0.45)]" : "outline-1 outline-line")}>
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-[17px] font-semibold text-ink">{p[lang]}</h2>
                      {popular && <span className="rounded-full bg-mint px-2.5 py-0.5 text-[12px] font-medium text-brand">{t.packs.popular}</span>}
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="font-display text-[44px] leading-none font-medium tracking-[-1.5px] text-ink">{fmt(p.sar)} <span className="text-[16px] font-normal tracking-normal text-muted">{t.packs.currency}</span></span>
                      <span className="text-[13px] text-subtle">{t.packs.perCredit((p.sar / p.credits).toFixed(2))}</span>
                    </div>
                    <p className="text-[14.5px] leading-[22px] text-ink-2 rtl:leading-[25px]">{p.fit[lang]}</p>
                    <PillLink href={checkoutHref(p.id, lang)} variant={popular ? "primary" : "secondary"} className="h-11 px-5" data-testid={`buy-${p.id}`}>
                      {t.packs.buy}<Icon name="arrow-right" size={14} flip={lang === "ar"} />
                    </PillLink>
                    <ul className="flex flex-col gap-2.5 border-t border-line-2 pt-4">
                      {packFeatures(p, lang).map((f) => (
                        <li key={f} className="flex gap-2.5 text-[14px] leading-[21px] text-ink-2 rtl:leading-[24px]"><Icon name="check" size={15} className="mt-[3px] shrink-0 text-brand" />{f}</li>
                      ))}
                    </ul>
                  </li>
                );
              })}
              <li className="flex flex-col gap-5 rounded-[22px] bg-brand p-6 text-white">
                <h2 className="text-[17px] font-semibold">{t.custom.name}</h2>
                <span className="font-display text-[34px] leading-[44px] font-medium tracking-[-1px] rtl:tracking-normal">{t.custom.price}</span>
                <p className="text-[14.5px] leading-[22px] text-white/80 rtl:leading-[25px]">{t.custom.fit}</p>
                <PillLink href="mailto:hello@intro.sa?subject=Intro%20custom%20credits" variant="light" className="h-11 px-5">{t.custom.cta}<Icon name="mail" size={14} /></PillLink>
                <ul className="flex flex-col gap-2.5 border-t border-white/15 pt-4">
                  {t.custom.items.map((f) => (
                    <li key={f} className="flex gap-2.5 text-[14px] leading-[21px] text-white/85 rtl:leading-[24px]"><Icon name="check" size={15} className="mt-[3px] shrink-0" />{f}</li>
                  ))}
                </ul>
              </li>
            </ul>
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-subtle">
              <span className="flex items-center gap-1.5"><Icon name="lock" size={12} />{t.secure}</span>
              {!signedIn && <span>{t.packs.signedOutNote}</span>}
            </p>
          </Container>
        </section>

        <section aria-labelledby="included-heading" className="border-t border-line-2 bg-surface-3 py-16">
          <Container className="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
            <div className="flex flex-col gap-2">
              <h2 id="included-heading" className="display font-display text-[30px] leading-[1.15] font-medium tracking-[-1px] text-ink rtl:leading-[1.35] rtl:tracking-normal">{t.included.heading}</h2>
              <p className="text-[15.5px] leading-[25px] text-muted rtl:leading-[28px]">{t.included.body}</p>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2">
              {INCLUDED[lang].map((f) => (
                <li key={f} className="flex items-center gap-3 rounded-[14px] bg-white px-4 py-3.5 text-[14.5px] text-ink outline outline-1 -outline-offset-1 outline-line">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-[8px] bg-mint text-brand"><Icon name="check" size={14} /></span>{f}
                </li>
              ))}
            </ul>
          </Container>
        </section>

        <section aria-labelledby="costs-heading" className="py-16">
          <Container className="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
            <div className="flex flex-col gap-2">
              <h2 id="costs-heading" className="display font-display text-[30px] leading-[1.15] font-medium tracking-[-1px] text-ink rtl:leading-[1.35] rtl:tracking-normal">{t.costs.heading}</h2>
              <p className="text-[15.5px] leading-[25px] text-muted rtl:leading-[28px]">{t.costs.body}</p>
            </div>
            <ul className="flex flex-col divide-y divide-line border-y border-line">
              {t.costs.rows.map((r) => (
                <li key={r.t} className="flex items-center gap-4 py-4">
                  <span className="flex min-w-0 flex-1 flex-col"><span className="text-[15.5px] font-semibold text-ink">{r.t}</span><span className="text-[13.5px] text-muted">{r.d}</span></span>
                  <span className="shrink-0 text-[15px] font-semibold text-ink">{r.v}</span>
                </li>
              ))}
            </ul>
          </Container>
        </section>

        <section aria-labelledby="steps-heading" className="border-t border-line-2 py-16">
          <Container className="flex flex-col gap-8">
            <h2 id="steps-heading" className="display font-display text-[30px] leading-[1.15] font-medium tracking-[-1px] text-ink rtl:leading-[1.35] rtl:tracking-normal">{t.steps.heading}</h2>
            <ol className="grid gap-4 md:grid-cols-3">
              {t.steps.items.map((s, i) => (
                <li key={s.t} className="flex flex-col gap-2 rounded-[18px] bg-surface-3 p-5">
                  <span className="flex size-8 items-center justify-center rounded-full bg-brand font-latin text-[14px] font-semibold text-white">{i + 1}</span>
                  <strong className="text-[16px] text-ink">{s.t}</strong>
                  <span className="text-[14px] leading-[21px] text-muted rtl:leading-[24px]">{s.d}</span>
                </li>
              ))}
            </ol>
          </Container>
        </section>

        <section aria-labelledby="faq-heading" className="border-t border-line-2 bg-surface-3 py-16">
          <Container className="grid gap-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
            <h2 id="faq-heading" className="display font-display text-[30px] leading-[1.15] font-medium tracking-[-1px] text-ink rtl:leading-[1.35] rtl:tracking-normal">{t.faq.heading}</h2>
            <div className="flex flex-col gap-2">
              {t.faq.items.map((f) => (
                <details key={f.q} className="group rounded-[16px] bg-white px-5 py-4 outline outline-1 -outline-offset-1 outline-line">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[16px] font-semibold text-ink [&::-webkit-details-marker]:hidden">
                    {f.q}
                    <Icon name="chevron-down" className="shrink-0 text-subtle transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="pt-2.5 text-[15px] leading-[24px] text-muted rtl:leading-[27px]">{f.a}</p>
                </details>
              ))}
            </div>
          </Container>
        </section>
      </main>
      <SiteFooter lang={lang} otherHref={other} />
    </div>
  );
}
