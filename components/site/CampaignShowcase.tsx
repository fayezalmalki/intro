import { Icon } from "@/components/site/ui";
import { DIRECTORY_SIZE, showcase } from "@/lib/campaigns/showcase";

type Lang = "ar" | "en";

const COPY = {
  en: {
    eyebrow: "Campaigns",
    heading: "Ready company lists, one message",
    body: (n: number) => `Pick a list for your goal: PIF companies, listed groups, startups, a sector, or cafés in your city. Choose who to reach at each, and write one message that fits them all. ${n.toLocaleString("en")} Saudi companies to start, and every company anyone finds joins them.`,
    companies: (n: number) => `${n.toLocaleString("en")} companies`,
    byCity: "By city, from Google Maps",
    open: "Open the list",
    all: "See every list",
  },
  ar: {
    eyebrow: "الحملات",
    heading: "قوائم شركات جاهزة، ورسالة واحدة",
    body: (n: number) => `اختر قائمة لهدفك: شركات الصندوق، الشركات المدرجة، الناشئة، قطاع بعينه، أو المقاهي في مدينتك. حدد من تتواصل معه في كل شركة، واكتب رسالة واحدة تناسبها كلها. نبدأ بـ ${n.toLocaleString("ar-SA")} شركة سعودية، وكل شركة يلقاها أي أحد تنضم لها.`,
    companies: (n: number) => `${n.toLocaleString("ar-SA")} شركة`,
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
    <section id="campaigns" aria-labelledby="campaigns-heading" className="mb-14 flex scroll-mt-20 flex-col gap-6" data-testid="campaign-showcase">
      <div className="flex max-w-[720px] flex-col gap-2">
        <span className="font-mono text-[11px] tracking-[0.18em] uppercase" style={{ color: "#5f5c54" }}>{c.eyebrow}</span>
        <h2 id="campaigns-heading" className="display font-display text-[24px] leading-[1.15] font-medium tracking-[-0.6px] text-ink sm:text-[28px]">{c.heading}</h2>
        <p className="text-[15px] leading-[1.65]" style={{ color: "#5f5c54" }}>{c.body(DIRECTORY_SIZE)}</p>
      </div>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(({ goal, count, names }) => (
          <li key={goal.id}>
            <a href={`/campaigns?t=${goal.id}&lang=${lang}`} data-goal={goal.id}
              className="group flex h-full flex-col gap-2 rounded-[18px] bg-white p-4 outline outline-1 -outline-offset-1 outline-line transition-shadow hover:shadow-[0_18px_40px_-24px_#14161359]">
              <span className="flex items-center justify-between gap-2">
                <span className="flex size-9 items-center justify-center rounded-[10px] bg-mint text-brand"><Icon name={goal.icon} size={16} /></span>
                <span className="rounded-full bg-surface px-2.5 py-0.5 text-[12px] font-medium text-ink-2">{count === null ? c.byCity : c.companies(count)}</span>
              </span>
              <span className="text-[15.5px] font-semibold text-ink">{lang === "ar" ? goal.ar : goal.en}</span>
              <span className="flex-1 text-[13.5px] leading-[22px] text-muted">
                {names.length ? names.map((n) => (lang === "ar" ? n.ar : n.en)).join(lang === "ar" ? "، " : ", ") : lang === "ar" ? goal.hintAr : goal.hintEn}
              </span>
              <span className="flex items-center gap-1 text-[13.5px] font-medium text-brand">{c.open}<Icon name="arrow-right" size={13} flip /></span>
            </a>
          </li>
        ))}
      </ul>
      <a href={`/campaigns?lang=${lang}`} className="flex h-11 w-fit items-center gap-2 rounded-full bg-brand px-5 text-[14.5px] font-medium text-white hover:bg-brand-2">{c.all}<Icon name="arrow-right" size={14} flip /></a>
    </section>
  );
}
