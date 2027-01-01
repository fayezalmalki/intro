import { ProductName } from "@/components/site/ProductMark";
import { Icon } from "@/components/site/ui";
import { DIRECTORY_SIZE, showcase } from "@/lib/campaigns/showcase";

type Lang = "ar" | "en";

const COPY = {
  en: {
    heading: "Or start from a ready list",
    body: (n: number) => `Pick a list, choose who to reach at each company, and write one message that fits them all. ${n.toLocaleString("en")} Saudi companies to start, and the list grows as people search.`,
    companies: (n: number) => `${n.toLocaleString("en")} companies`,
    byCity: "By city, from Google Maps",
    open: "Open the list",
    all: "See every list",
  },
  ar: {
    heading: "أو ابدأ من قائمة جاهزة",
    body: (n: number) => `اختر القائمة، وحدّد من تريد في كل شركة، واكتب رسالة واحدة تناسبهم كلهم. نبدأ بـ${n.toLocaleString("en")} شركة سعودية، وتكبر القائمة مع كل بحث.`,
    companies: (n: number) => `${n.toLocaleString("en")} شركة`,
    byCity: "حسب المدينة، من خرائط Google",
    open: "افتح القائمة",
    all: "كل القوائم",
  },
};

/**
 * The landing's campaigns block (/, /ar and /about): the ready lists from
 * lib/campaigns/goals with their real size today, each opening /campaigns?t=.
 * Signed out, the link goes through sign-in and lands on the list.
 */
export function CampaignShowcase({ lang }: { lang: Lang }) {
  const c = COPY[lang];
  const items = showcase();
  return (
    <section id="map" aria-labelledby="campaigns-heading" className="flex scroll-mt-24 flex-col gap-8" data-testid="campaign-showcase">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-10">
        <div className="flex max-w-[680px] flex-col gap-3">
          <ProductName id="map" lang={lang} />
          <h2 id="campaigns-heading" className="display font-display text-[30px] leading-[1.15] font-medium tracking-[-0.9px] text-balance text-ink sm:text-[40px] sm:tracking-[-1.3px]">{c.heading}</h2>
          <p className="text-[16.5px] leading-[1.65] text-muted rtl:leading-[1.9]">{c.body(DIRECTORY_SIZE)}</p>
        </div>
        <a href={`/campaigns?lang=${lang}`} data-track="Ready list opened" className="flex h-11 w-fit shrink-0 items-center gap-2 rounded-[12px] bg-white px-5 text-[15px] font-medium text-ink outline outline-1 -outline-offset-1 outline-rule hover:bg-wash">{c.all}<Icon name="arrow-right" size={14} flip /></a>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(({ goal, count, names }, i) => (
          <li key={goal.id} className={i > 4 ? "max-sm:hidden" : undefined}>
            <a href={`/campaigns?t=${goal.id}&lang=${lang}`} data-goal={goal.id} data-track="Ready list opened"
              className="group flex h-full flex-col gap-2 rounded-[20px] bg-white p-5 outline outline-1 -outline-offset-1 outline-rule transition-colors hover:outline-brand">
              <span className="flex items-center justify-between gap-2">
                <span className="flex size-9 items-center justify-center rounded-[10px] bg-wash text-brand"><Icon name={goal.icon} size={16} /></span>
                <span className="rounded-full bg-wash px-3 py-1 text-[13px] text-brand">{count === null ? c.byCity : c.companies(count)}</span>
              </span>
              <span className="mt-2 text-[17px] font-medium text-ink">{lang === "ar" ? goal.ar : goal.en}</span>
              <span className="flex-1 text-[14.5px] leading-[24px] text-muted">
                {names.length ? names.map((n) => (lang === "ar" ? n.ar : n.en)).join(lang === "ar" ? "، " : ", ") : lang === "ar" ? goal.hintAr : goal.hintEn}
              </span>
              <span className="flex items-center gap-1.5 pt-1 text-[14.5px] font-medium text-brand">{c.open}<Icon name="arrow-right" size={13} flip /></span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
