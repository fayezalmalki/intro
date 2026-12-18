/**
 * The tools on the front door (/ and /ar). One entry per box: the grid, its
 * order and its copy come from here, so adding a tool is adding an entry (and,
 * for a live one, its runner in components/site/ToolBox.tsx).
 *
 * Every live tool runs signed out, inside its box, under the free-preview caps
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
  /** Live tools run in their box; "soon" boxes are dimmed and do nothing. */
  status: "live" | "soon";
  kind?: ToolKind;
  /** The input is a website (LTR, url keyboard) rather than free text. */
  domainInput?: boolean;
  copy: Record<ToolLang, ToolCopy>;
}

export const TOOLS: Tool[] = [
  {
    slug: "gtm", status: "live", kind: "gtm", domainInput: true,
    copy: {
      en: { title: "Go-to-market plan", desc: "From a website: who buys from it, target companies in Saudi, and who decides at each.", placeholder: "foodics.com", go: "Build plan" },
      ar: { title: "خطة دخول السوق", desc: "من موقع الشركة: مين يشتري منها، والشركات المستهدفة في السعودية، وصاحب القرار في كل وحدة.", placeholder: "foodics.com", go: "ابنِ الخطة" },
    },
  },
  {
    slug: "places", status: "live", kind: "places",
    copy: {
      en: { title: "Find places", desc: "Cafés, clinics, shops: what and where. See them on a map with ratings, phone and website.", placeholder: "Specialty coffee in Riyadh", go: "Find" },
      ar: { title: "لقّ الأماكن", desc: "مقاهي، عيادات، محلات: وش ووين. تشوفها على الخريطة بتقييمها ورقمها وموقعها.", placeholder: "مقهى مختص في الرياض", go: "ابحث" },
    },
  },
  {
    slug: "people", status: "live", kind: "people",
    copy: {
      en: { title: "Who holds this role", desc: "Type a role. See who holds it at Saudi companies, decision makers first.", placeholder: "Head of Procurement", go: "Find" },
      ar: { title: "مين في هالمنصب", desc: "اكتب المنصب، ونوريك مين فيه في الشركات السعودية، أصحاب القرار أول.", placeholder: "مدير المشتريات", go: "ابحث" },
    },
  },
  {
    slug: "company", status: "live", kind: "company", domainInput: true,
    copy: {
      en: { title: "Read a company", desc: "From its website: what it does, its size, and the people at the top.", placeholder: "tabby.ai", go: "Read" },
      ar: { title: "اقرأ شركة", desc: "من موقعها: وش تسوي، وحجمها، والناس اللي في القمة.", placeholder: "tabby.ai", go: "اقرأ" },
    },
  },
  {
    slug: "similar", status: "live", kind: "similar", domainInput: true,
    copy: {
      en: { title: "Companies like this", desc: "One website in, its lookalikes in Saudi out. Each opens its own plan.", placeholder: "lean.sa", go: "Find" },
      ar: { title: "شركات تشبهها", desc: "تعطينا موقع واحد، ونطلع لك الشركات الشبيهة في السعودية، وكل وحدة تفتح خطتها.", placeholder: "lean.sa", go: "ابحث" },
    },
  },
  {
    slug: "trends", status: "soon",
    copy: {
      en: { title: "Trending in Saudi", desc: "Companies in the news and hiring this week, by sector." },
      ar: { title: "الرائج في السعودية", desc: "الشركات اللي في الأخبار وتوظّف هالأسبوع، حسب القطاع." },
    },
  },
  {
    slug: "pdf", status: "soon",
    copy: {
      en: { title: "Strategy PDF to points", desc: "Drop a strategy deck. Get the points that matter and who to talk to about them." },
      ar: { title: "من ملف الاستراتيجية لنقاط", desc: "ارفع ملف الاستراتيجية، وتطلع لك أهم النقاط ومين تكلّم عنها." },
    },
  },
];

/** The page's own words, outside the boxes. */
export const TOOLS_PAGE = {
  en: {
    meta: { title: "Intro · Tools for reaching the right people in Saudi", description: "Free tools: a go-to-market plan from a website, places on a map, who holds a role, a company read, and lookalike companies in Saudi Arabia. No account needed." },
    eyebrow: "Tools",
    heading: "Find who to talk to in Saudi.",
    sub: "Small tools that run right here. Free, no account. Sign in only when you want full names and contacts.",
    live: "Live", soon: "Soon", free: "Free",
    nav: { tools: "Tools", about: "About", signIn: "Sign in", open: "Open the app", other: { label: "العربية", href: "/ar" } },
    foot: { about: "About Intro", privacy: "Privacy", terms: "Terms" },
    run: {
      busy: "Working…", none: "Nothing found. Try another.", error: "Couldn't run that right now. Try again.",
      cap: "That's today's free runs on this device.", capCta: "Sign in for more",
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
    meta: { title: "انترو · أدوات توصلك للناس الصح في السعودية", description: "أدوات مجانية: خطة دخول السوق من موقع، والأماكن على الخريطة، ومين في المنصب، وقراءة شركة، والشركات الشبيهة في السعودية. بدون حساب." },
    eyebrow: "الأدوات",
    heading: "اعرف مين تكلّم في السعودية.",
    sub: "أدوات صغيرة تشتغل هنا مباشرة. مجانية وبدون حساب، وتسجّل بس إذا تبغى الأسماء الكاملة والتواصل.",
    live: "شغّالة", soon: "قريبًا", free: "مجانية",
    nav: { tools: "الأدوات", about: "عن انترو", signIn: "دخول", open: "افتح التطبيق", other: { label: "English", href: "/" } },
    foot: { about: "عن انترو", privacy: "الخصوصية", terms: "الشروط" },
    run: {
      busy: "نشتغل…", none: "ما لقينا شيئًا. جرّب غيره.", error: "ما قدرنا نشغّلها الحين. جرّب مرة ثانية.",
      cap: "خلصت التجارب المجانية لليوم على هالجهاز.", capCta: "سجّل دخول للمزيد",
      masked: "اسم العائلة يظهر بعد الكشف", more: (n: number) => `+${n} غيرهم`,
      unlock: (n: number) => (n > 0 ? `شوف الـ${n} كلهم واكشف التواصل` : "اكشف التواصل"),
      plan: "افتح الخطة", founded: "التأسيس", size: "الحجم", close: "إغلاق", openApp: "افتحها في التطبيق",
      share: "شارك", copy: "انسخ الرابط", copied: "تم النسخ", postX: "انشر على X",
      reviews: (n: number) => `${n.toLocaleString("ar-SA")} تقييم`, website: "الموقع", map: "الخريطة",
      saveAll: (n: number) => `احفظ الـ${n} في العملاء`, saving: "نحفظ…", saved: (n: number) => `انحفظت ${n} في عملائك`, openLeads: "افتح العملاء", saveFail: "ما قدرنا نحفظ. جرّب مرة ثانية.",
      placesCta: "اعرف مين يقرّر فيها", placesSeed: (q: string) => `طلّع لي المالك أو صاحب القرار في كل مكان من هالأماكن: ${q}. واكتب رسالة تعريف لكل واحد.`,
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
    heading: { people: (q: string) => `مين في منصب «${q}» في السعودية`, company: (q: string) => `${q} كما قرأها انترو`, similar: (q: string) => `شركات تشبه ${q} في السعودية` },
    eyebrow: "نتيجة مشتركة", updated: "آخر تحديث", total: (n: number) => `${n.toLocaleString("ar-SA")} نتيجة`,
    yours: "جرّبها بنفسك", yoursSub: "مجانية وبدون حساب. كل الأدوات تشتغل مباشرة على intro.sa.", allTools: "كل الأدوات",
    post: (heading: string) => `${heading}. مجانًا على intro.sa وبدون حساب:`,
    gone: "هالنتيجة ما عادت موجودة. شغّلها مرة ثانية، مجانًا.",
  },
} as const;
