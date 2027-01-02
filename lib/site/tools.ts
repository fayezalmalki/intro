/**
 * The tools on the front door (/ and /ar). One entry per box: the grid, its
 * order and its copy come from here, so adding a tool is adding an entry (and
 * its runner in components/site/use-tool.ts).
 *
 * Every tool runs signed out, on the page, under the free-preview caps
 * (lib/preview.ts). Signing in is asked for at the paid step only: unlocking a
 * person, or a full list.
 */

export type ToolLang = "ar" | "en";
export type ToolKind = "gtm" | "places" | "people" | "company" | "similar";

export interface ToolCopy {
  title: string;
  desc: string;
  placeholder?: string;
  go?: string;
}

export interface Tool {
  slug: string;
  kind: ToolKind;
  /** The input is a website (LTR, url keyboard) rather than free text. */
  domainInput?: boolean;
  copy: Record<ToolLang, ToolCopy>;
}

export const TOOLS: Tool[] = [
  {
    slug: "gtm", kind: "gtm", domainInput: true,
    copy: {
      en: { title: "Go-to-market plan", desc: "From a website: who buys from it, target companies in Saudi, and who decides at each.", placeholder: "foodics.com", go: "Build plan" },
      ar: { title: "خطة دخول السوق", desc: "من موقع الشركة: من يشتري منها، والشركات المستهدفة في السعودية، وصاحب القرار في كل واحدة.", placeholder: "foodics.com", go: "ابنِ الخطة" },
    },
  },
  {
    slug: "places", kind: "places",
    copy: {
      en: { title: "Find places", desc: "Hotels, clinics, schools, stores: what and where. See them on a map with ratings, phone and website.", placeholder: "Hotels in Riyadh", go: "Find" },
      ar: { title: "ابحث عن الأماكن", desc: "فنادق وعيادات ومدارس ومتاجر: اكتب النوع والمدينة، وتظهر على الخريطة بتقييمها ورقمها وموقعها.", placeholder: "فنادق في الرياض", go: "ابحث" },
    },
  },
  {
    slug: "people", kind: "people",
    copy: {
      en: { title: "Who holds this role", desc: "Type a role. See who holds it at Saudi companies, decision makers first.", placeholder: "Head of Procurement", go: "Find" },
      ar: { title: "من يشغل هذا المنصب", desc: "اكتب المنصب، وشاهد من يشغله في الشركات السعودية، وأصحاب القرار أولًا.", placeholder: "مدير المشتريات", go: "ابحث" },
    },
  },
  {
    slug: "company", kind: "company", domainInput: true,
    copy: {
      en: { title: "Read a company", desc: "From its website: what it does, its size, and the people at the top.", placeholder: "tabby.ai", go: "Read" },
      ar: { title: "اقرأ شركة", desc: "من موقعها: ماذا تفعل، وحجمها، ومن يقودها.", placeholder: "tabby.ai", go: "اقرأ" },
    },
  },
  {
    slug: "similar", kind: "similar", domainInput: true,
    copy: {
      en: { title: "Companies like this", desc: "One website in, its lookalikes in Saudi out. Each opens its own plan.", placeholder: "lean.sa", go: "Find" },
      ar: { title: "شركات تشبهها", desc: "اكتب موقعًا واحدًا، وتظهر لك الشركات الشبيهة في السعودية، وكل واحدة تفتح خطتها.", placeholder: "lean.sa", go: "ابحث" },
    },
  },
];

/** The page's own words, outside the boxes. */
export const TOOLS_PAGE = {
  en: {
    nav: { other: { label: "العربية", href: "/ar" } },
    run: {
      busy: "Working…", none: "Nothing found. Try another.", error: "Couldn't run that right now. Try again.",
      masked: "Surnames hidden until you unlock", more: (n: number) => `+${n} more`,
      unlock: (n: number) => (n > 0 ? `See all ${n} and unlock contacts` : "Unlock contacts"),
      plan: "Open plan", founded: "Founded", size: "Size", close: "Close", openApp: "Open in the app",
      share: "Share", copy: "Copy link", copied: "Link copied", postX: "Post on X",
      reviews: (n: number) => `${n.toLocaleString("en")} reviews`, website: "Website", map: "Map",
      saveAll: (n: number) => `Save all ${n} to leads`, saving: "Saving…", saved: (n: number) => `Saved ${n} to your leads`, openLeads: "Open leads", saveFail: "Couldn't save. Try again.",
      placesCta: "Find who decides at these", placesSeed: (q: string) => `Find the owner or decision maker at each of these places: ${q}. Then draft an intro message for each.`,
    },
  },
  ar: {
    nav: { other: { label: "English", href: "/" } },
    run: {
      busy: "نبحث…", none: "لم نجد شيئًا. جرّب كلمة أخرى.", error: "تعذّر التشغيل الآن. جرّب مرة أخرى.",
      masked: "اسم العائلة يظهر بعد الكشف", more: (n: number) => `+${n} غيرهم`,
      unlock: (n: number) => (n > 0 ? `شاهد الـ${n} كلهم واكشف التواصل` : "اكشف التواصل"),
      plan: "افتح الخطة", founded: "التأسيس", size: "الحجم", close: "إغلاق", openApp: "افتحها في التطبيق",
      share: "شارك", copy: "انسخ الرابط", copied: "تم النسخ", postX: "انشر على X",
      reviews: (n: number) => `${n.toLocaleString("en")} تقييم`, website: "الموقع", map: "الخريطة",
      saveAll: (n: number) => `احفظ الـ${n} في العملاء`, saving: "نحفظ…", saved: (n: number) => `حُفظ ${n} في عملائك`, openLeads: "افتح العملاء", saveFail: "تعذّر الحفظ. جرّب مرة أخرى.",
      placesCta: "اعرف من يقرّر فيها", placesSeed: (q: string) => `طلّع لي المالك أو صاحب القرار في كل مكان من هالأماكن: ${q}. واكتب رسالة تعريف لكل واحد.`,
    },
  },
} as const;

export type ToolsPageCopy = (typeof TOOLS_PAGE)[ToolLang];

/** A shared answer's page (/r/<id>) and the text a share starts with. */
export const RESULT_PAGE = {
  en: {
    heading: { people: (q: string) => `Who holds “${q}” in Saudi`, company: (q: string) => `${q}, read by Intro`, similar: (q: string) => `Companies like ${q} in Saudi` },
    eyebrow: "Shared result", updated: "Updated", total: (n: number) => `${n.toLocaleString("en")} found`,
    yours: "Run your own", yoursSub: "Free, no account. Every tool runs right on intro.sa.", allTools: "All tools",
    post: (heading: string) => `${heading}. Free on intro.sa, no account:`,
    gone: "This result isn't here any more. Run it again, it's free.",
  },
  ar: {
    heading: { people: (q: string) => `من يشغل منصب «${q}» في السعودية`, company: (q: string) => `${q} كما قرأها انترو`, similar: (q: string) => `شركات تشبه ${q} في السعودية` },
    eyebrow: "نتيجة مشتركة", updated: "آخر تحديث", total: (n: number) => `${n.toLocaleString("en")} نتيجة`,
    yours: "جرّبها بنفسك", yoursSub: "مجانية وبلا حساب. كل الأدوات تعمل مباشرة على intro.sa.", allTools: "كل الأدوات",
    post: (heading: string) => `${heading}. مجانًا على intro.sa وبدون حساب:`,
    gone: "هذه النتيجة لم تعد موجودة. شغّلها مرة أخرى مجانًا.",
  },
} as const;
