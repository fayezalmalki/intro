import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app/AppShell";
import { SubmitButton } from "@/components/app/SubmitButton";
import { Badge, Card, PageHeader, Tip } from "@/components/app/ui";
import { pickLang } from "@/components/site/AuthShell";
import { Icon, cx } from "@/components/site/ui";
import { buyCredits } from "@/lib/actions";
import { creditsAr } from "@/lib/app-copy";
import { EXPIRY_DAYS, formatDate } from "@/lib/billing/expiry";
import { moyasarIsLive, moyasarKey } from "@/lib/billing/moyasar";
import { INCLUDED, PACKAGES, checkoutHref, packFeatures } from "@/lib/billing/packages";
import * as repo from "@/lib/db/repo";
import { canManageTeam, pageAccount } from "@/lib/session";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Checkout · Intro", robots: { index: false, follow: false } };

const C = {
  en: {
    title: "Checkout", sub: "Check your pack, then pay on Moyasar's secure page. Credits are added the moment the payment clears.",
    choose: "Your pack", change: "Switch pack", popular: "Most popular", sar: "SAR",
    credits: (n: number) => `${n.toLocaleString("en")} credits`, unit: (v: string) => `${v} SAR per credit`,
    total: "Total today", once: "One-time payment. Nothing renews.",
    after: "credits",
    pay: (sar: number) => `Pay ${sar} SAR with mada or card`, paying: "Opening secure checkout…",
    request: "Request this pack", requesting: "Sending…",
    soon: "Card payments are being switched on. Choosing a pack notifies our team, who'll add the credits to your account, usually the same day.",
    test: "Test mode: use a Moyasar test card. No real money is charged.",
    included: "Included", secure: "Payments are processed by Moyasar. We never see your card details.",
    back: "All prices",
    valid: "Valid until",
    rollover: (n: number) => `Your current ${n} credits roll over to the same date.`,
  },
  ar: {
    title: "الدفع", sub: "تأكد من باقتك، وبعدها ادفع في صفحة ميسّر الآمنة. يُضاف رصيدك أول ما يتأكد الدفع.",
    choose: "باقتك", change: "غيّر الباقة", popular: "الأكثر طلبًا", sar: "ريال",
    credits: (n: number) => creditsAr(n), unit: (v: string) => `${v} ريال للرصيد`,
    total: "الإجمالي اليوم", once: "دفعة وحدة، وما يتجدد شيء.",
    after: "رصيد",
    pay: (sar: number) => `ادفع ${sar} ريال بمدى أو البطاقة`, paying: "نفتح صفحة الدفع الآمنة…",
    request: "اطلب هذي الباقة", requesting: "نرسل…",
    soon: "الدفع بالبطاقة قيد التفعيل. اختيارك للباقة يرسل طلبًا لفريقنا، ويضيفون الرصيد لحسابك عادةً في نفس اليوم.",
    test: "وضع التجربة: استخدم بطاقة اختبار ميسّر، وما يُخصم أي مبلغ حقيقي.",
    included: "موجود في كل باقة", secure: "المدفوعات عبر ميسّر، وما نطّلع على بيانات بطاقتك.",
    back: "كل الأسعار",
    valid: "صالح حتى",
    rollover: (n: number) => `ورصيدك الحالي (${creditsAr(n)}) ينتقل لنفس التاريخ.`,
  },
};

/**
 * One pack, one button to Moyasar. The pricing page's Buy links land here,
 * through sign-in and onboarding when needed (middleware and pageAccount keep
 * this URL as `next`), so a new visitor is one click from paying.
 */
export default async function Checkout({ searchParams }: { searchParams: Promise<{ package?: string; lang?: string }> }) {
  const { package: id, lang: l } = await searchParams;
  const pack = PACKAGES.find((p) => p.id === id) ?? PACKAGES.find((p) => "popular" in p && p.popular) ?? PACKAGES[0];
  const account = await pageAccount(checkoutHref(pack.id, l === "en" ? "en" : "ar"));
  const lang = pickLang(l, undefined, account.locale ?? "ar");
  const t = C[lang];
  // Members spend the team's credits but don't buy them; billing says who does.
  if (!canManageTeam(account)) redirect(`/billing?lang=${lang}`);
  const [credits, expiresAt] = await Promise.all([repo.creditBalance(account.id), repo.creditExpiry(account.id)]);
  const windowEnd = new Date(Date.now() + (EXPIRY_DAYS[pack.id] ?? 30) * 86_400_000).toISOString();
  const validUntil = expiresAt && expiresAt > windowEnd ? expiresAt : windowEnd;
  const live = Boolean(moyasarKey());
  const testMode = live && !moyasarIsLive();
  const after = credits + pack.credits;

  return (
    <AppShell account={account} lang={lang} on="billing" credits={credits}>
      <div className="mx-auto flex w-full max-w-[880px] flex-col gap-6">
        <PageHeader title={t.title} sub={t.sub} actions={<a href={lang === "ar" ? "/ar/pricing" : "/pricing"} className="text-[13.5px] font-medium text-brand">{t.back}</a>} />
        {testMode && <Tip icon="shield-check" tone="sand">{t.test}</Tip>}
        {!live && <Tip icon="clock" tone="sand">{t.soon}</Tip>}

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex flex-col gap-4">
            <nav aria-label={t.change} className="grid grid-cols-3 gap-2">
              {PACKAGES.map((p) => (
                <a key={p.id} href={checkoutHref(p.id, lang)} aria-current={p.id === pack.id ? "true" : undefined} data-testid={`switch-${p.id}`}
                  className={cx("flex flex-col gap-0.5 rounded-[14px] px-4 py-3 outline -outline-offset-1", p.id === pack.id ? "bg-mint/60 outline-2 outline-brand" : "bg-white outline-1 outline-line hover:bg-surface-3")}>
                  <span className="text-[13.5px] font-semibold text-ink">{p[lang]}</span>
                  <span className="text-[12.5px] text-muted">{p.sar} {t.sar} · {t.credits(p.credits)}</span>
                </a>
              ))}
            </nav>
            <Card className="flex flex-col gap-4 p-6">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-[18px] font-semibold text-ink">{pack[lang]}</h2>
                {"popular" in pack && pack.popular && <Badge tone="brand">{t.popular}</Badge>}
              </div>
              <p className="text-[14.5px] text-ink-2">{pack.fit[lang]}</p>
              <ul className="flex flex-col gap-2.5">
                {packFeatures(pack, lang).map((f) => (
                  <li key={f} className="flex gap-2.5 text-[14px] leading-[21px] text-ink-2 rtl:leading-[24px]"><Icon name="check" size={15} className="mt-[3px] shrink-0 text-brand" />{f}</li>
                ))}
              </ul>
              <details className="group border-t border-line-2 pt-3">
                <summary className="flex cursor-pointer list-none items-center justify-between text-[13.5px] font-medium text-muted [&::-webkit-details-marker]:hidden">
                  {t.included}<Icon name="chevron-down" size={14} className="transition-transform group-open:rotate-180" />
                </summary>
                <ul className="grid gap-1.5 pt-3 sm:grid-cols-2">
                  {INCLUDED[lang].map((f) => <li key={f} className="flex gap-2 text-[13px] text-muted"><Icon name="check" size={13} className="mt-[3px] shrink-0 text-brand" />{f}</li>)}
                </ul>
              </details>
            </Card>
          </div>

          <Card as="section" className="flex h-fit flex-col gap-4 p-6">
            <span className="text-[13px] text-subtle">{t.total}</span>
            <span className="font-display text-[44px] leading-none font-medium tracking-[-1.5px] text-ink" data-testid="checkout-total">{pack.sar} <span className="text-[16px] tracking-normal text-muted">{t.sar}</span></span>
            <dl className="flex flex-col gap-1.5 text-[13.5px]">
              <div className="flex justify-between gap-3"><dt className="text-muted">{t.credits(pack.credits)}</dt><dd className="text-ink-2">{t.unit((pack.sar / pack.credits).toFixed(2))}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted">{lang === "ar" ? "رصيدك بعد الدفع" : "Balance after"}</dt><dd className="font-semibold text-ink" data-testid="checkout-after">{after} {t.after}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-muted">{t.valid}</dt><dd className="text-ink-2" data-testid="checkout-valid">{formatDate(validUntil, lang)}</dd></div>
            </dl>
            <form action={buyCredits}>
              <input type="hidden" name="package" value={pack.id} />
              <input type="hidden" name="lang" value={lang} />
              <SubmitButton pending={live ? t.paying : t.requesting} className="w-full" testId="checkout-pay">{live ? t.pay(pack.sar) : t.request}</SubmitButton>
            </form>
            <p className="text-[12.5px] text-subtle">{t.once}{credits > 0 ? ` ${t.rollover(credits)}` : ""}</p>
            <p className="flex items-start gap-2 text-[12.5px] text-subtle"><Icon name="lock" size={12} className="mt-[3px] shrink-0" />{t.secure}</p>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
