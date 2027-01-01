import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { GtmShell } from "@/components/site/GtmShell";
import { Icon } from "@/components/site/ui";
import { cleanDomain } from "@/lib/pending";
import { GTM_URLS, shareMeta } from "@/lib/seo";

const C = {
  en: {
    title: "Your Saudi go-to-market plan, from your website",
    sub: "Type your company's website. Intro reads it, names who buys from you, finds those companies in Saudi Arabia and shows who decides at each.",
    ph: "yourcompany.sa", go: "Build my plan", chip: "Free, no account needed", bad: "Type a website, like foodics.com",
    examples: "Examples", flowFree: "Free plan", flowAcct: "Your account",
    free: ["Read your site", "Who buys from you", "Similar companies", "Target companies", "Who decides, surnames hidden"],
    acct: ["Full names and work emails", "Why now: news and jobs", "First email, drafted", "Leads and follow-ups"],
    handoff: "Where the plan ends and your account begins",
  },
  ar: {
    title: "خطة دخولك للسوق السعودي، من موقعك",
    sub: "اكتب موقع شركتك. انترو يقرأه، ويحدد مين يشتري منك، ويلقى هالشركات في السعودية، ويوريك صاحب القرار في كل وحدة.",
    ph: "yourcompany.sa", go: "ابنِ خطتي", chip: "مجانًا، بدون حساب", bad: "اكتب موقع، مثل foodics.com",
    examples: "أمثلة", flowFree: "الخطة المجانية", flowAcct: "حسابك",
    free: ["قراءة موقعك", "مين يشتري منك", "شركات مشابهة", "الشركات المستهدفة", "صاحب القرار، بدون اسم العائلة"],
    acct: ["الأسماء الكاملة وبريد العمل", "ليش الحين: أخبار ووظائف", "أول رسالة جاهزة", "العملاء والمتابعة"],
    handoff: "وين تخلص الخطة ويبدأ حسابك",
  },
};

export async function generateMetadata({ searchParams }: { searchParams: Promise<{ lang?: string }> }): Promise<Metadata> {
  const lang = (await searchParams).lang === "ar" ? "ar" : "en";
  const t = C[lang];
  const title = lang === "ar" ? "خطة دخول السوق السعودي من موقع شركتك | انترو" : "Saudi go-to-market plan from your website, free | Intro";
  const description = lang === "ar"
    ? "اكتب موقع شركتك، ويقرؤه انترو ويحدّد من يشتري منك، ويجد هذه الشركات في السعودية، ويُظهر صاحب القرار في كل منها. مجانًا وبلا حساب."
    : "Type your company's website. Intro reads it, names who buys from you, finds those companies in Saudi Arabia and shows who decides at each. Free, no account.";
  return { title, description, alternates: GTM_URLS.alternates(lang), ...shareMeta(lang, title, description, GTM_URLS.urls[lang]) };
}

export default async function GtmHome({ searchParams }: { searchParams: Promise<{ lang?: string; d?: string }> }) {
  const sp = await searchParams;
  const lang = sp.lang === "ar" ? "ar" : "en";
  const t = C[lang];
  const d = sp.d ? cleanDomain(sp.d) : null;
  if (d) redirect(`/gtm/${d}?lang=${lang}`);
  const rtl = lang === "ar";
  return (
    <GtmShell lang={lang} switchHref={`/gtm?lang=${rtl ? "en" : "ar"}`}>
      <section className="flex max-w-[900px] flex-col gap-5">
        <span className="w-fit rounded-full bg-mint px-3 py-1.5 text-[13.5px] font-semibold text-brand">{t.chip}</span>
        <h1 className="display font-display text-[40px] leading-[1.06] font-medium tracking-[-1.5px] text-ink sm:text-[56px]">{t.title}</h1>
        <p className="max-w-[720px] text-[17px] leading-[27px] text-ink-2 sm:text-[19px] rtl:leading-[31px]">{t.sub}</p>
        <form action="/gtm" className="flex w-full max-w-[640px] items-center gap-2 rounded-[16px] bg-white p-2 ps-4 outline outline-1 -outline-offset-1 outline-line focus-within:outline-2 focus-within:outline-brand">
          <input type="hidden" name="lang" value={lang} />
          <Icon name="globe" size={18} className="shrink-0 text-muted" />
          <input name="d" required dir="ltr" inputMode="url" autoComplete="url" placeholder={t.ph} aria-label={t.ph} className="h-11 min-w-0 flex-1 bg-transparent font-latin text-[16px] text-ink outline-none placeholder:text-subtle" />
          <button className="h-11 shrink-0 cursor-pointer rounded-[12px] bg-brand px-4 text-[15px] font-semibold text-white">{t.go}</button>
        </form>
        {sp.d && !d && <p className="text-[14px] text-accent-ink">{t.bad}</p>}
        <p className="flex flex-wrap items-center gap-2 text-[13.5px] text-muted">
          {t.examples}:
          {["foodics.com", "tabby.ai", "lean.sa"].map((x) => <a key={x} href={`/gtm/${x}?lang=${lang}`} dir="ltr" className="rounded-full bg-white px-3 py-1 font-latin text-ink outline outline-1 -outline-offset-1 outline-line hover:bg-surface">{x}</a>)}
        </p>
      </section>

      <section className="mt-16 flex flex-col gap-5 rounded-[22px] bg-white p-6 outline outline-1 -outline-offset-1 outline-line sm:p-8">
        <h2 className="text-[22px] font-semibold text-ink">{t.handoff}</h2>
        {[[t.flowFree, t.free, false], [t.flowAcct, t.acct, true]].map(([label, steps, acct]) => (
          <div key={String(label)} className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <span className={`w-36 shrink-0 text-[14px] font-semibold ${acct ? "text-brand" : "text-muted"}`}>{label as string}</span>
            <ol className="flex flex-wrap items-center gap-2">
              {(steps as string[]).map((s, i, all) => (
                <li key={s} className="flex items-center gap-2">
                  <span className={`rounded-[10px] px-3 py-2 text-[14px] font-medium text-ink ${acct ? "bg-mint" : "outline outline-1 -outline-offset-1 outline-line"}`}>{s}</span>
                  {i < all.length - 1 && <Icon name="arrow-right" size={13} flip={rtl} className="text-subtle" />}
                </li>
              ))}
            </ol>
          </div>
        ))}
      </section>
    </GtmShell>
  );
}
