import type { ToolLang } from "./tools";

/**
 * Starters: ready examples a visitor can run in one click, on the front door
 * (a few under the flows) and all of them at /examples (searchable).
 *
 * Each one runs a real free tool, prefilled: Find places, Who holds this role,
 * Read a company, Companies like this, the GTM plan, or a full request (behind
 * sign-in). Nothing here is a promise of a result: the tool answers live.
 */

export type ExampleTool = "places" | "people" | "company" | "similar" | "gtm" | "request";

export type ExampleCategory = "local" | "people" | "company" | "similar" | "gtm" | "sell" | "hire" | "partner" | "invest" | "enter";

export interface Example {
  id: string;
  cat: ExampleCategory;
  tool: ExampleTool;
  /** The card's title: the goal in a few words. */
  title: Record<ToolLang, string>;
  /** What runs: a place search, a role, a website, or a request in a sentence. */
  q: Record<ToolLang, string>;
}

/** Biggest buyers first: enterprises, partnerships, then shops and branches on the map. */
export const EXAMPLE_CATEGORIES: { id: ExampleCategory; en: string; ar: string }[] = [
  { id: "sell", en: "Sell to large companies", ar: "البيع للشركات الكبيرة" },
  { id: "partner", en: "B2B partnerships", ar: "شراكات الأعمال" },
  { id: "people", en: "Decision makers", ar: "أصحاب القرار" },
  { id: "local", en: "Retail and branches on the map", ar: "التجزئة والفروع على الخريطة" },
  { id: "gtm", en: "Go-to-market plans", ar: "خطط دخول السوق" },
  { id: "similar", en: "Lookalike companies", ar: "شركات شبيهة" },
  { id: "company", en: "Read a company", ar: "اقرأ شركة" },
  { id: "hire", en: "Hiring", ar: "التوظيف" },
  { id: "enter", en: "Enter Saudi", ar: "دخول السوق السعودي" },
  { id: "invest", en: "Investors", ar: "المستثمرون" },
];

/** [en title, ar title, en query, ar query] for the tools that take words. */
type Row = [string, string, string, string];
/** [en title, ar title, website] for the tools that take a website. */
type Site = [string, string, string];

const LOCAL: Row[] = [
  ["Hotels in Riyadh", "فنادق الرياض", "Hotels in Riyadh", "فنادق في الرياض"],
  ["Supermarkets in Jeddah", "سوبرماركت جدة", "Supermarkets in Jeddah", "سوبرماركت في جدة"],
  ["Medical centres in Riyadh", "مجمعات طبية في الرياض", "Medical clinics in Riyadh", "مجمع طبي في الرياض"],
  ["Private schools in Riyadh", "مدارس أهلية في الرياض", "Private schools in Riyadh", "مدارس أهلية في الرياض"],
  ["Furniture stores in Jeddah", "معارض أثاث في جدة", "Furniture stores in Jeddah", "معرض أثاث في جدة"],
  ["Restaurants in Khobar", "مطاعم الخبر", "Restaurants in Khobar", "مطاعم في الخبر"],
  ["Pharmacies in Dammam", "صيدليات الدمام", "Pharmacies in Dammam", "صيدليات في الدمام"],
  ["Hotels in Makkah", "فنادق مكة", "Hotels in Makkah", "فنادق في مكة"],
  ["Gyms in Riyadh", "نوادي رياضية في الرياض", "Gyms in Riyadh", "نادي رياضي في الرياض"],
  ["Car showrooms in Riyadh", "معارض سيارات في الرياض", "Car showrooms and stores in Riyadh", "معرض سيارات في الرياض"],
  ["Event venues in Riyadh", "قاعات مناسبات في الرياض", "Event halls in Riyadh", "قاعة مناسبات في الرياض"],
  ["Dental clinics in Dammam", "عيادات أسنان في الدمام", "Dental clinics in Dammam", "عيادات أسنان في الدمام"],
];

const PEOPLE: Row[] = [
  ["Heads of procurement", "مدراء المشتريات", "Head of Procurement", "مدير المشتريات"],
  ["CEOs", "الرؤساء التنفيذيون", "Chief Executive Officer", "الرئيس التنفيذي"],
  ["Hiring managers", "مدراء التوظيف", "Head of Talent Acquisition", "مدير التوظيف"],
  ["Heads of partnerships", "مدراء الشراكات", "Head of Partnerships", "مدير الشراكات"],
  ["Commercial directors", "المدراء التجاريون", "Commercial Director", "المدير التجاري"],
  ["Heads of legal", "مدراء الشؤون القانونية", "Head of Legal", "مدير الشؤون القانونية"],
  ["CFOs", "المدراء الماليون", "Chief Financial Officer", "المدير المالي"],
  ["CTOs", "المدراء التقنيون", "Chief Technology Officer", "المدير التقني"],
  ["Heads of security", "مدراء الأمن السيبراني", "Head of Cybersecurity", "مدير الأمن السيبراني"],
  ["Business development heads", "مدراء تطوير الأعمال", "Head of Business Development", "مدير تطوير الأعمال"],
  ["Digital transformation heads", "مدراء التحول الرقمي", "Head of Digital Transformation", "مدير التحول الرقمي"],
  ["HR directors", "مدراء الموارد البشرية", "HR Director", "مدير الموارد البشرية"],
  ["Operations directors", "مدراء العمليات", "Operations Director", "مدير العمليات"],
  ["Supply chain managers", "مدراء سلاسل الإمداد", "Supply Chain Manager", "مدير سلاسل الإمداد"],
  ["Heads of compliance", "مدراء الالتزام", "Head of Compliance", "مدير الالتزام"],
  ["Heads of risk", "مدراء المخاطر", "Head of Risk", "مدير المخاطر"],
  ["Marketing heads", "مدراء التسويق", "Head of Marketing", "مدير التسويق"],
  ["Heads of sales", "مدراء المبيعات", "Head of Sales", "مدير المبيعات"],
  ["IT managers", "مدراء تقنية المعلومات", "IT Manager", "مدير تقنية المعلومات"],
  ["Retail managers", "مدراء التجزئة", "Retail Manager", "مدير التجزئة"],
  ["Facility managers", "مدراء المرافق", "Facilities Manager", "مدير المرافق"],
  ["Training managers", "مدراء التدريب", "Learning and Development Manager", "مدير التدريب والتطوير"],
  ["Project directors", "مدراء المشاريع", "Projects Director", "مدير المشاريع"],
  ["General managers", "المدراء العامون", "General Manager", "المدير العام"],
];

const COMPANY: Site[] = [
  ["What Foodics does", "ماذا تفعل فودكس", "foodics.com"],
  ["Who runs Tabby", "من يدير تابي", "tabby.ai"],
  ["Tamara at a glance", "تمارا باختصار", "tamara.co"],
  ["Inside Salla", "داخل سلة", "salla.sa"],
  ["Zid's leadership", "قيادة زد", "zid.sa"],
  ["Lean Technologies", "لين تكنولوجيز", "lean.sa"],
  ["Jahez in brief", "جاهز باختصار", "jahez.net"],
  ["Unifonic's team", "فريق يونيفونك", "unifonic.com"],
];

const SIMILAR: Site[] = [
  ["Companies like Foodics", "شركات تشبه فودكس", "foodics.com"],
  ["Companies like Tabby", "شركات تشبه تابي", "tabby.ai"],
  ["Companies like Salla", "شركات تشبه سلة", "salla.sa"],
  ["Companies like Lean", "شركات تشبه لين", "lean.sa"],
  ["Companies like Jahez", "شركات تشبه جاهز", "jahez.net"],
  ["Companies like Unifonic", "شركات تشبه يونيفونك", "unifonic.com"],
  ["Companies like Mozn", "شركات تشبه مزن", "mozn.ai"],
  ["Companies like Rewaa", "شركات تشبه رواء", "rewaa.com"],
];

const GTM: Site[] = [
  ["Who buys from Foodics", "من يشتري من فودكس", "foodics.com"],
  ["Who buys from Zid", "من يشتري من زد", "zid.sa"],
  ["Who buys from Unifonic", "من يشتري من يونيفونك", "unifonic.com"],
  ["Who buys from Rewaa", "من يشتري من رواء", "rewaa.com"],
  ["Who buys from Lucidya", "من يشتري من لوسيديا", "lucidya.com"],
  ["Who buys from Mozn", "من يشتري من مزن", "mozn.ai"],
  ["Who buys from Sary", "من يشتري من ساري", "sary.sa"],
  ["Who buys from Lean", "من يشتري من لين", "lean.sa"],
];

const SELL: Row[] = [
  ["HR software to banks", "برمجيات موارد بشرية للبنوك", "We sell HR software and want meetings with HR heads at Saudi banks.", "نبيع برمجيات موارد بشرية، ونريد اجتماعات مع مدراء الموارد البشرية في البنوك السعودية."],
  ["Cybersecurity to insurers", "أمن سيبراني لشركات التأمين", "We sell cybersecurity services to insurance companies in Saudi. Find the security and IT heads.", "نقدّم خدمات أمن سيبراني لشركات التأمين في السعودية. نبحث عن مدراء الأمن والتقنية."],
  ["Supplier software to enterprises", "إدارة الموردين للشركات الكبرى", "We sell supplier management software. Find heads of procurement at Saudi companies with 1,000+ employees.", "نبيع نظامًا لإدارة الموردين. نبحث عن مدراء المشتريات في الشركات السعودية التي تضم أكثر من 1000 موظف."],
  ["Contract software to legal teams", "إدارة العقود للإدارات القانونية", "We sell contract management software. Find general counsels and heads of legal at listed Saudi companies.", "نبيع نظامًا لإدارة العقود. نبحث عن مدراء الشؤون القانونية في الشركات السعودية المدرجة."],
  ["Energy saving to giga-projects", "كفاءة الطاقة للمشاريع الكبرى", "We cut energy use in large buildings. Find facilities and project directors at PIF companies and giga-projects.", "نخفّض استهلاك الطاقة في المباني الكبيرة. نبحث عن مدراء المرافق والمشاريع في شركات صندوق الاستثمارات والمشاريع الكبرى."],
  ["Cloud to telecoms", "خدمات سحابية للاتصالات", "We sell cloud infrastructure. Find CTOs and heads of IT at Saudi telecom and technology companies.", "نبيع بنية سحابية. نبحث عن المدراء التقنيين في شركات الاتصالات والتقنية السعودية."],
  ["Fleet tracking to logistics", "تتبّع أساطيل للنقل", "We sell fleet tracking to logistics and cold-chain companies. Find operations heads.", "نبيع نظام تتبّع أساطيل لشركات النقل والتبريد. نبحث عن مدراء العمليات."],
  ["Training to hospital groups", "تدريب لمجموعات المستشفيات", "We run clinical training programs. Find training and nursing directors at private hospital groups.", "نقدّم برامج تدريب سريري. نبحث عن مدراء التدريب والتمريض في مجموعات المستشفيات الخاصة."],
  ["Packaging to food makers", "تغليف لمصانع الأغذية", "We make food packaging. Find procurement heads at Saudi food manufacturers.", "نصنع تغليف الأغذية. نبحث عن مدراء المشتريات في مصانع الأغذية السعودية."],
  ["Solar to factories", "طاقة شمسية للمصانع", "We install rooftop solar. Find plant and facilities managers at factories in industrial cities.", "نركّب الطاقة الشمسية على الأسطح. نبحث عن مدراء المصانع والمرافق في المدن الصناعية."],
  ["Recruitment to hiring companies", "خدمات توظيف للشركات التي توظّف", "We run a recruitment agency. Find hiring managers and HR heads at Saudi companies with many open jobs.", "لدينا شركة توظيف. نبحث عن مدراء التوظيف والموارد البشرية في شركات سعودية لديها وظائف كثيرة مفتوحة."],
  ["Marketing to real estate", "تسويق للمطورين العقاريين", "We run digital marketing for real estate developers. Find marketing heads.", "ندير التسويق الرقمي للمطورين العقاريين. نبحث عن مدراء التسويق."],
  ["POS to restaurant groups", "نقاط بيع لمجموعات المطاعم", "We sell a restaurant POS. Find owners and IT heads at restaurant groups with 5+ branches.", "نبيع نظام نقاط بيع للمطاعم. نبحث عن الملاك ومدراء التقنية في مجموعات المطاعم التي لديها 5 فروع وأكثر."],
  ["Supplies to retail chains", "توريد لسلاسل التجزئة", "We supply consumer goods. Find category and purchasing managers at Saudi retail chains.", "نورّد سلعًا استهلاكية. نبحث عن مدراء الفئات والمشتريات في سلاسل التجزئة السعودية."],
  ["Uniforms to hotel groups", "زي موحد لمجموعات الفنادق", "We supply staff uniforms. Find purchasing and HR managers at hotel groups in Riyadh and Jeddah.", "نورّد الزي الموحد للموظفين. نبحث عن مدراء المشتريات والموارد البشرية في مجموعات الفنادق بالرياض وجدة."],
  ["Audit services to listed companies", "خدمات مراجعة للشركات المدرجة", "We provide internal audit and risk services. Find CFOs and heads of risk at listed Saudi companies.", "نقدّم خدمات المراجعة الداخلية والمخاطر. نبحث عن المدراء الماليين ومدراء المخاطر في الشركات السعودية المدرجة."],
];

const HIRE: Row[] = [
  ["A head of engineering", "رئيس هندسة", "Find a head of engineering in Riyadh who isn't job hunting.", "أبحث عن رئيس هندسة في الرياض لا يبحث عن وظيفة حاليًا."],
  ["Senior sales managers", "مدراء مبيعات بخبرة", "Find senior B2B sales managers in Saudi SaaS companies.", "أبحث عن مدراء مبيعات أعمال بخبرة في شركات البرمجيات السعودية."],
  ["A commercial director", "مدير تجاري", "Find commercial directors with retail or FMCG experience in Saudi.", "أبحث عن مدير تجاري لديه خبرة في التجزئة أو السلع الاستهلاكية في السعودية."],
  ["A CFO for a growing company", "مدير مالي لشركة تنمو", "Find CFOs in Riyadh who took a company through growth or a listing.", "أبحث عن مدير مالي في الرياض لديه خبرة في نمو الشركات أو إدراجها."],
];

const PARTNER: Row[] = [
  ["Banks for embedded finance", "بنوك للتمويل المدمج", "Find partnership heads at Saudi banks for an embedded finance product.", "نبحث عن مدراء الشراكات في البنوك السعودية لمنتج تمويل مدمج."],
  ["Fintechs for a payments tie-up", "شركات تقنية مالية لشراكة مدفوعات", "We want payment partnerships. Find heads of partnerships at Saudi fintechs.", "نريد شراكات في المدفوعات. نبحث عن مدراء الشراكات في شركات التقنية المالية السعودية."],
  ["System integrators for software", "متكاملو أنظمة للبرمجيات", "Find IT resellers and system integrators in Saudi for our software.", "نبحث عن موزّعي تقنية ومتكاملي أنظمة في السعودية لبرامجنا."],
  ["Telecoms for a bundle", "شركات اتصالات لباقة مشتركة", "We want to bundle our app with a telecom plan. Find commercial and partnership heads at Saudi telecoms.", "نريد تقديم تطبيقنا ضمن باقات الاتصالات. نبحث عن المدراء التجاريين ومدراء الشراكات في شركات الاتصالات السعودية."],
  ["Insurers for a health app", "شركات تأمين لتطبيق صحي", "Find partnership heads at Saudi health insurers for our telehealth app.", "نبحث عن مدراء الشراكات في شركات التأمين الصحي السعودية لتطبيق رعاية عن بعد."],
  ["Distributors for cold chain", "موزّعون لسلاسل التبريد", "We need distribution partners in logistics and cold chain in Saudi.", "نبحث عن شركاء توزيع في النقل وسلاسل التبريد في السعودية."],
  ["Retail chains for a loyalty program", "سلاسل تجزئة لبرنامج ولاء", "Find commercial directors at Saudi retail chains for a shared loyalty program.", "نبحث عن المدراء التجاريين في سلاسل التجزئة السعودية لبرنامج ولاء مشترك."],
  ["Airlines and hotels for travel offers", "طيران وفنادق لعروض السفر", "Find partnership managers at Saudi airlines and hotel groups for joint travel offers.", "نبحث عن مدراء الشراكات في شركات الطيران ومجموعات الفنادق السعودية لعروض سفر مشتركة."],
  ["Universities for a training program", "جامعات لبرنامج تدريبي", "Find partnership and academic heads at Saudi universities for a joint training program.", "نبحث عن مسؤولي الشراكات والبرامج في الجامعات السعودية لبرنامج تدريبي مشترك."],
  ["Brands for a marketplace", "علامات تجارية لمنصة", "Find Saudi consumer brands to list on our marketplace.", "نبحث عن علامات تجارية سعودية تنضم إلى منصتنا."],
  ["Developers for smart buildings", "مطورون عقاريون لمبانٍ ذكية", "Find heads of partnerships and projects at Saudi real estate developers for a smart building product.", "نبحث عن مدراء الشراكات والمشاريع لدى المطورين العقاريين السعوديين لمنتج مبانٍ ذكية."],
];

const INVEST: Row[] = [
  ["Seed investors in Riyadh", "مستثمرون في الجولة البذرية", "We're a Riyadh B2B software startup raising a seed round. Find active Saudi seed investors.", "شركة برمجيات أعمال ناشئة في الرياض تجمع جولة بذرية. نبحث عن المستثمرين السعوديين النشطين في هذه المرحلة."],
  ["Series A for fintech", "جولة أ للتقنية المالية", "Find VCs that lead Series A rounds in Saudi fintech.", "نبحث عن صناديق استثمار تقود جولات أ في التقنية المالية السعودية."],
  ["Corporate VCs", "صناديق الشركات الاستثمارية", "Find corporate venture arms in Saudi investing in logistics tech.", "نبحث عن الأذرع الاستثمارية للشركات السعودية التي تستثمر في تقنية النقل."],
  ["Health-tech investors", "مستثمرون في التقنية الصحية", "Find investors active in Saudi health-tech.", "نبحث عن المستثمرين النشطين في التقنية الصحية السعودية."],
];

const ENTER: Row[] = [
  ["Government-linked buyers", "جهات مرتبطة بالحكومة", "Find digital transformation heads at PIF portfolio companies.", "نبحث عن مدراء التحول الرقمي في شركات محفظة صندوق الاستثمارات العامة."],
  ["Construction buyers", "مشترون في الإنشاءات", "Entering Saudi with construction tech. Find project directors at giga-project contractors.", "ندخل السعودية بتقنية إنشاءات. نبحث عن مدراء المشاريع لدى مقاولي المشاريع الكبرى."],
  ["Retail buyers", "مشترون في التجزئة", "We're a European brand entering Saudi retail. Find category buyers at Saudi retail groups.", "علامة أوروبية تدخل التجزئة السعودية. نبحث عن مدراء الفئات في مجموعات التجزئة السعودية."],
  ["First pilots with hospitals", "أول تجربة مع المستشفيات", "A UAE health-tech company entering Saudi. Find first pilot customers among private hospital groups.", "شركة تقنية صحية إماراتية تدخل السعودية. نبحث عن أول عملاء تجريبيين من مجموعات المستشفيات الخاصة."],
  ["School groups for EdTech", "مجموعات مدارس لتقنية التعليم", "An EdTech company entering Saudi. Find private school groups and their academic directors.", "شركة تقنية تعليم تدخل السعودية. نبحث عن مجموعات المدارس الأهلية ومدرائها الأكاديميين."],
];

const rows = (cat: ExampleCategory, tool: ExampleTool, list: Row[]): Example[] =>
  list.map(([te, ta, qe, qa], i) => ({ id: `${cat}-${i + 1}`, cat, tool, title: { en: te, ar: ta }, q: { en: qe, ar: qa } }));
const sites = (cat: ExampleCategory, tool: ExampleTool, list: Site[]): Example[] =>
  list.map(([te, ta, d], i) => ({ id: `${cat}-${i + 1}`, cat, tool, title: { en: te, ar: ta }, q: { en: d, ar: d } }));

export const EXAMPLES: Example[] = [
  ...rows("sell", "request", SELL),
  ...rows("partner", "request", PARTNER),
  ...rows("people", "people", PEOPLE),
  ...rows("local", "places", LOCAL),
  ...sites("gtm", "gtm", GTM),
  ...sites("similar", "similar", SIMILAR),
  ...sites("company", "company", COMPANY),
  ...rows("hire", "request", HIRE),
  ...rows("enter", "request", ENTER),
  ...rows("invest", "request", INVEST),
];

/** A few starters shown on the front door under the flows, one per kind. */
export const STARTER_IDS = ["sell-2", "partner-2", "people-1", "people-6", "local-1", "gtm-3", "similar-2", "sell-14"];

/**
 * Where an example runs. Tools on the front door take ?run=<tool>&q=, so the
 * box fills and runs on arrival (ToolBox); the GTM plan has its own page; a
 * full request goes through sign-in (/start) and opens prefilled.
 */
export function exampleHref(e: Example, lang: ToolLang): string {
  const home = lang === "ar" ? "/ar" : "/";
  const q = e.q[lang];
  if (e.tool === "gtm") return `/gtm?${new URLSearchParams({ d: q, lang })}`;
  if (e.tool === "request") return `/start?${new URLSearchParams({ lang, to: "new", q })}`;
  return `${home}?${new URLSearchParams({ run: e.tool, q })}#${e.tool}`;
}

export const EXAMPLES_PAGE = {
  en: {
    meta: { title: "100 examples: who to reach in Saudi, ready to run | Intro", description: "Ready examples for selling to large Saudi companies, opening partnerships, finding decision makers and supplying retail chains. Search, pick one, run it free." },
    eyebrow: "Examples",
    heading: "Start from an example",
    sub: "100 ready starters for selling to large companies, building partnerships and supplying retail. Pick one and it runs in the right tool. Most are free, no account.",
    search: "Search examples: procurement, banks, partnerships…",
    all: "All",
    run: "Run",
    count: (n: number) => `${n} ${n === 1 ? "example" : "examples"}`,
    none: "No example matches. Try another word, or type your own in a tool.",
    tool: { places: "Find places", people: "Who holds this role", company: "Read a company", similar: "Companies like this", gtm: "Go-to-market plan", request: "Full list · sign in" } as Record<ExampleTool, string>,
    starters: "Or start from an example",
    seeAll: "See all 100 examples",
  },
  ar: {
    meta: { title: "100 مثال: مع من تتواصل في السعودية، جاهزة للتشغيل | انترو", description: "أمثلة جاهزة للبيع للشركات السعودية الكبيرة، وفتح الشراكات، والوصول إلى أصحاب القرار، والتوريد لسلاسل التجزئة. ابحث واختر وشغّل." },
    eyebrow: "أمثلة",
    heading: "ابدأ من مثال",
    sub: "100 بداية جاهزة للبيع للشركات الكبيرة وبناء الشراكات والتوريد للتجزئة. اختر واحدة وتعمل في الأداة المناسبة. أغلبها مجاني وبلا حساب.",
    search: "ابحث في الأمثلة: مشتريات، بنوك، شراكات…",
    all: "الكل",
    run: "شغّل",
    count: (n: number) => `${n} مثال`,
    none: "لا يوجد مثال مطابق. جرّب كلمة أخرى، أو اكتب طلبك في أداة.",
    tool: { places: "ابحث عن الأماكن", people: "من يشغل هذا المنصب", company: "اقرأ شركة", similar: "شركات تشبهها", gtm: "خطة دخول السوق", request: "قائمة كاملة · سجّل دخول" } as Record<ExampleTool, string>,
    starters: "أو ابدأ من مثال",
    seeAll: "شاهد الأمثلة المئة",
  },
} as const;
