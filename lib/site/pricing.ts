/** Words for the public pricing page (/pricing, /ar/pricing). Packs themselves: lib/billing/packages.ts. */
export interface PricingCopy {
  locale: "en" | "ar";
  dir: "ltr" | "rtl";
  meta: { title: string; description: string };
  hero: { eyebrow: string; heading: string; sub: string; free: string };
  packs: { popular: string; currency: string; perCredit: (v: string) => string; buy: string; buyFree: string; signedOutNote: string };
  custom: { name: string; price: string; fit: string; items: string[]; cta: string };
  included: { heading: string; body: string };
  costs: { heading: string; body: string; rows: { t: string; d: string; v: string }[] };
  steps: { heading: string; items: { t: string; d: string }[] };
  faq: { heading: string; items: { q: string; a: string }[] };
  secure: string;
}

export const pricingEn: PricingCopy = {
  locale: "en",
  dir: "ltr",
  meta: {
    title: "Pricing: pay once from 99 SAR, no subscription | Intro",
    description: "Intro pricing: free previews, 20 credits when you sign up, then packs from 99 SAR for 100 credits. Pay once with mada or card, no subscription. Bigger packs last longer.",
  },
  hero: {
    eyebrow: "Pricing",
    heading: "Pick a pack. Start in a minute.",
    sub: "Every pack opens the whole product. Pay once with mada or card, no subscription. Bigger packs last longer, and leftover credits roll over when you buy again.",
    free: "New here? Your account starts with 20 free credits.",
  },
  packs: {
    popular: "Most popular",
    currency: "SAR",
    perCredit: (v) => `${v} SAR per credit`,
    buy: "Buy now",
    buyFree: "Start free",
    signedOutNote: "You'll sign in with your email, then go straight to payment.",
  },
  custom: {
    name: "Custom",
    price: "On request",
    fit: "Need more than 1,000 credits? Tell us how many.",
    items: ["A credit amount that fits your plan", "The same tools as every pack"],
    cta: "Email us",
  },
  included: { heading: "Included in every pack", body: "Packs differ in how much you can do, never in which tools you get." },
  costs: {
    heading: "What a credit buys",
    body: "Repeating a search you just ran is free, and empty results are refunded.",
    rows: [
      { t: "Preview people or a company", d: "Roles, first names, what the company does", v: "Free" },
      { t: "Unlock a person", d: "Full name, LinkedIn and work email, saved to your leads", v: "1 credit" },
      { t: "A company or news search", d: "Open jobs, news, similar companies", v: "1 credit" },
      { t: "Find a work email for an imported lead", d: "Once per person", v: "1 credit" },
      { t: "A full list for your goal", d: "The best-fit people, refunded if we find no one", v: "5 credits" },
      { t: "Nothing found", d: "Unlock, email or search that comes back empty", v: "Credit back" },
    ],
  },
  steps: {
    heading: "From this page to your first list",
    items: [
      { t: "Pick a pack", d: "Buy now takes you to sign in with your email, no password." },
      { t: "Pay with mada or card", d: "On Moyasar's secure page. We never see your card." },
      { t: "Credits land at once", d: "Your balance updates the moment the payment clears." },
    ],
  },
  faq: {
    heading: "Questions about paying",
    items: [
      { q: "Is this a subscription?", a: "No. Each pack is a one-time payment. Nothing renews and nothing is charged again unless you buy another pack." },
      { q: "Do credits expire?", a: "Yes. Starter credits last 1 month, Growth 3 months and Scale 6 months, and the 20 free sign-up credits last 14 days. When you buy any pack, everything left on your balance moves onto the new pack's window, so you never lose credits by topping up. Your billing page shows the date." },
      { q: "How do I pay?", a: "With mada, Visa or Mastercard on Moyasar's secure checkout. Prices are in Saudi riyals." },
      { q: "What if a search finds nothing?", a: "The credit comes back on its own. The same goes for a person or an email we can't find, and a full list that finds no one." },
      { q: "Can I try it before paying?", a: "Yes. Previews are free without an account, and a new account comes with 20 credits." },
      { q: "What if I need more than 1,000 credits?", a: "Email hello@intro.sa with how many you need, and we'll set up a pack that fits." },
    ],
  },
  secure: "Payments are processed by Moyasar. We never see your card details.",
};

export const pricingAr: PricingCopy = {
  locale: "ar",
  dir: "rtl",
  meta: {
    title: "الأسعار: ادفع مرة واحدة من 99 ريالًا بلا اشتراك | انترو",
    description: "أسعار انترو: معاينة مجانية، و20 رصيدًا عند التسجيل، وباقات تبدأ من 99 ريالًا مقابل 100 رصيد. ادفع مرة واحدة بمدى أو بالبطاقة، بلا اشتراك.",
  },
  hero: {
    eyebrow: "الأسعار",
    heading: "اختر باقتك، وابدأ خلال دقيقة",
    sub: "كل باقة تفتح لك المنتج كامل. ادفع مرة وحدة بمدى أو البطاقة، بدون اشتراك. الباقات الأكبر تدوم أطول، والرصيد المتبقي ينتقل معك لما تشتري مرة ثانية.",
    free: "جديد علينا؟ حسابك يبدأ بـ20 رصيد مجانًا.",
  },
  packs: {
    popular: "الأكثر طلبًا",
    currency: "ريال",
    perCredit: (v) => `${v} ريال للرصيد`,
    buy: "اشترِ الحين",
    buyFree: "ابدأ مجانًا",
    signedOutNote: "تسجّل دخولك ببريدك، وبعدها تروح للدفع مباشرة.",
  },
  custom: {
    name: "باقة خاصة",
    price: "حسب الطلب",
    fit: "تحتاج أكثر من 1,000 رصيد؟ قل لنا كم.",
    items: ["كمية رصيد تناسب خطتك", "نفس الأدوات اللي في كل باقة"],
    cta: "راسلنا",
  },
  included: { heading: "موجود في كل باقة", body: "الباقات تختلف في كمية الشغل، مو في الأدوات اللي تحصل عليها." },
  costs: {
    heading: "وش يشتري الرصيد",
    body: "تكرار بحث سويته قبل شوي مجاني، والنتائج الفاضية يرجع رصيدها.",
    rows: [
      { t: "معاينة الأشخاص أو الشركة", d: "المناصب، الأسماء الأولى، ووش تسوي الشركة", v: "مجاني" },
      { t: "كشف شخص", d: "الاسم الكامل ولينكدإن وبريد العمل، ويُحفظ في عملائك", v: "رصيد واحد" },
      { t: "بحث شركة أو أخبار", d: "الوظائف المفتوحة، الأخبار، والشركات المشابهة", v: "رصيد واحد" },
      { t: "بريد العمل لعميل رفعته", d: "مرة وحدة لكل شخص", v: "رصيد واحد" },
      { t: "قائمة كاملة لهدفك", d: "أنسب الأشخاص، ويرجع الرصيد إذا ما لقينا أحدًا", v: "5 أرصدة" },
      { t: "ما لقينا شيئًا", d: "كشف أو بريد أو بحث رجع فاضي", v: "يرجع رصيدك" },
    ],
  },
  steps: {
    heading: "من هالصفحة إلى أول قائمة",
    items: [
      { t: "اختر باقة", d: "«اشترِ الحين» يوديك لتسجيل الدخول ببريدك، بدون كلمة مرور." },
      { t: "ادفع بمدى أو البطاقة", d: "في صفحة ميسّر الآمنة، وما نشوف بيانات بطاقتك." },
      { t: "يوصلك الرصيد فورًا", d: "يتحدّث رصيدك أول ما يتأكد الدفع." },
    ],
  },
  faq: {
    heading: "أسئلة عن الدفع",
    items: [
      { q: "هل هو اشتراك؟", a: "لا. كل باقة تدفعها مرة وحدة، وما يتجدد شيء ولا يُخصم منك مرة ثانية إلا إذا اشتريت باقة جديدة." },
      { q: "هل ينتهي الرصيد؟", a: "إيه. رصيد البداية صالح شهر، والنمو 3 أشهر، والتوسّع 6 أشهر، والـ20 رصيد المجانية عند التسجيل صالحة 14 يوم. ولما تشتري أي باقة، ينتقل كل رصيدك المتبقي لمدة الباقة الجديدة، فما تخسر شيء لما تشحن. التاريخ موجود في صفحة الرصيد." },
      { q: "كيف أدفع؟", a: "بمدى أو فيزا أو ماستركارد في صفحة الدفع الآمنة من ميسّر. الأسعار بالريال السعودي." },
      { q: "وإذا البحث ما لقى شيء؟", a: "يرجع الرصيد تلقائيًا. ونفس الشي للشخص أو البريد اللي ما نلقاه، والقائمة الكاملة اللي ما تلقى أحد." },
      { q: "أقدر أجرّب قبل ما أدفع؟", a: "أكيد. المعاينة مجانية بدون حساب، والحساب الجديد يجيك معه 20 رصيد." },
      { q: "وإذا احتجت أكثر من 1,000 رصيد؟", a: "راسلنا على hello@intro.sa بعدد الأرصدة اللي تحتاجها، ونجهّز لك باقة تناسبك." },
    ],
  },
  secure: "المدفوعات عبر ميسّر، وما نطّلع على بيانات بطاقتك.",
};
