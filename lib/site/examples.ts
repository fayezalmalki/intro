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

export const EXAMPLE_CATEGORIES: { id: ExampleCategory; en: string; ar: string }[] = [
  { id: "local", en: "Local businesses", ar: "الأنشطة المحلية" },
  { id: "people", en: "Decision makers", ar: "أصحاب القرار" },
  { id: "company", en: "Read a company", ar: "اقرأ شركة" },
  { id: "similar", en: "Lookalike companies", ar: "شركات شبيهة" },
  { id: "gtm", en: "Go-to-market plans", ar: "خطط دخول السوق" },
  { id: "sell", en: "Sell to a sector", ar: "البيع لقطاع" },
  { id: "hire", en: "Hiring", ar: "التوظيف" },
  { id: "partner", en: "Partners", ar: "الشراكات" },
  { id: "invest", en: "Investors", ar: "المستثمرين" },
  { id: "enter", en: "Enter Saudi", ar: "دخول السوق السعودي" },
];

/** [en title, ar title, en query, ar query] for the tools that take words. */
type Row = [string, string, string, string];
/** [en title, ar title, website] for the tools that take a website. */
type Site = [string, string, string];

const LOCAL: Row[] = [
  ["Cafés in Riyadh", "مقاهي الرياض", "Specialty coffee in Riyadh", "مقهى مختص في الرياض"],
  ["Restaurants in Jeddah", "مطاعم جدة", "Restaurants in Jeddah", "مطاعم في جدة"],
  ["Dental clinics in Dammam", "عيادات أسنان في الدمام", "Dental clinics in Dammam", "عيادات أسنان في الدمام"],
  ["Gyms in Riyadh", "نوادي رياضية في الرياض", "Gyms in Riyadh", "نادي رياضي في الرياض"],
  ["Beauty salons in Jeddah", "صالونات تجميل في جدة", "Beauty salons in Jeddah", "صالون تجميل في جدة"],
  ["Pharmacies in Khobar", "صيدليات الخبر", "Pharmacies in Khobar", "صيدليات في الخبر"],
  ["Bakeries in Riyadh", "مخابز الرياض", "Bakeries in Riyadh", "مخابز في الرياض"],
  ["Car repair shops in Riyadh", "ورش سيارات في الرياض", "Car repair shops in Riyadh", "ورشة سيارات في الرياض"],
  ["Hotels in Makkah", "فنادق مكة", "Hotels in Makkah", "فنادق في مكة"],
  ["Nurseries in Riyadh", "حضانات الرياض", "Nurseries and kindergartens in Riyadh", "حضانة أطفال في الرياض"],
  ["Real estate offices in Jeddah", "مكاتب عقار في جدة", "Real estate agencies in Jeddah", "مكتب عقار في جدة"],
  ["Private schools in Riyadh", "مدارس أهلية في الرياض", "Private schools in Riyadh", "مدارس أهلية في الرياض"],
  ["Flower shops in Riyadh", "محلات ورد في الرياض", "Flower shops in Riyadh", "محل ورد في الرياض"],
  ["Laundries in Dammam", "مغاسل الدمام", "Laundry services in Dammam", "مغسلة ملابس في الدمام"],
  ["Optical shops in Jeddah", "محلات نظارات في جدة", "Optical stores in Jeddah", "محل نظارات في جدة"],
  ["Coworking spaces in Riyadh", "مساحات عمل في الرياض", "Coworking spaces in Riyadh", "مساحة عمل مشتركة في الرياض"],
  ["Pet shops in Riyadh", "محلات حيوانات أليفة في الرياض", "Pet shops in Riyadh", "محل حيوانات أليفة في الرياض"],
  ["Furniture stores in Jeddah", "محلات أثاث في جدة", "Furniture stores in Jeddah", "محل أثاث في جدة"],
  ["Physiotherapy centres in Riyadh", "مراكز علاج طبيعي في الرياض", "Physiotherapy centers in Riyadh", "مركز علاج طبيعي في الرياض"],
  ["Event venues in Riyadh", "قاعات مناسبات في الرياض", "Event halls in Riyadh", "قاعة مناسبات في الرياض"],
];

const PEOPLE: Row[] = [
  ["Heads of procurement", "مدراء المشتريات", "Head of Procurement", "مدير المشتريات"],
  ["CFOs", "المدراء الماليون", "Chief Financial Officer", "المدير المالي"],
  ["HR directors", "مدراء الموارد البشرية", "HR Director", "مدير الموارد البشرية"],
  ["Marketing heads", "مدراء التسويق", "Head of Marketing", "مدير التسويق"],
  ["CTOs", "المدراء التقنيون", "Chief Technology Officer", "المدير التقني"],
  ["Heads of sales", "مدراء المبيعات", "Head of Sales", "مدير المبيعات"],
  ["IT managers", "مدراء تقنية المعلومات", "IT Manager", "مدير تقنية المعلومات"],
  ["Operations directors", "مدراء العمليات", "Operations Director", "مدير العمليات"],
  ["Founders and CEOs", "المؤسسون والرؤساء التنفيذيون", "Founder CEO", "المؤسس الرئيس التنفيذي"],
  ["Heads of customer experience", "مدراء تجربة العملاء", "Head of Customer Experience", "مدير تجربة العملاء"],
  ["Facility managers", "مدراء المرافق", "Facilities Manager", "مدير المرافق"],
  ["Heads of data", "مدراء البيانات", "Head of Data", "مدير البيانات"],
  ["Heads of security", "مدراء الأمن السيبراني", "Head of Cybersecurity", "مدير الأمن السيبراني"],
  ["Supply chain managers", "مدراء سلاسل الإمداد", "Supply Chain Manager", "مدير سلاسل الإمداد"],
  ["Heads of legal", "المستشارون القانونيون", "General Counsel", "المستشار القانوني"],
  ["Training managers", "مدراء التدريب", "Learning and Development Manager", "مدير التدريب والتطوير"],
  ["Heads of partnerships", "مدراء الشراكات", "Head of Partnerships", "مدير الشراكات"],
  ["E-commerce managers", "مدراء التجارة الإلكترونية", "E-commerce Manager", "مدير التجارة الإلكترونية"],
  ["Heads of innovation", "مدراء الابتكار", "Chief Innovation Officer", "مدير الابتكار"],
  ["Hospital directors", "مدراء المستشفيات", "Hospital Director", "مدير مستشفى"],
];

const COMPANY: Site[] = [
  ["What Foodics does", "وش تسوي فودكس", "foodics.com"],
  ["Who runs Tabby", "مين يدير تابي", "tabby.ai"],
  ["Tamara at a glance", "تمارا باختصار", "tamara.co"],
  ["Inside Salla", "داخل سلة", "salla.sa"],
  ["Zid's leadership", "قيادة زد", "zid.sa"],
  ["Lean Technologies", "لين تكنولوجيز", "lean.sa"],
  ["Jahez in brief", "جاهز باختصار", "jahez.net"],
  ["Unifonic's team", "فريق يونيفونك", "unifonic.com"],
  ["Mozn at a glance", "مزن باختصار", "mozn.ai"],
  ["Rewaa's top team", "فريق رواء", "rewaa.com"],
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
  ["Companies like Sary", "شركات تشبه ساري", "sary.sa"],
  ["Companies like Lucidya", "شركات تشبه لوسيديا", "lucidya.com"],
];

const GTM: Site[] = [
  ["Who buys from Foodics", "مين يشتري من فودكس", "foodics.com"],
  ["Who buys from Zid", "مين يشتري من زد", "zid.sa"],
  ["Who buys from Unifonic", "مين يشتري من يونيفونك", "unifonic.com"],
  ["Who buys from Rewaa", "مين يشتري من رواء", "rewaa.com"],
  ["Who buys from Lucidya", "مين يشتري من لوسيديا", "lucidya.com"],
  ["Who buys from Mozn", "مين يشتري من مزن", "mozn.ai"],
  ["Who buys from Sary", "مين يشتري من ساري", "sary.sa"],
  ["Who buys from Lean", "مين يشتري من لين", "lean.sa"],
  ["Who buys from Salla", "مين يشتري من سلة", "salla.sa"],
  ["Who buys from Tamara", "مين يشتري من تمارا", "tamara.co"],
];

const SELL: Row[] = [
  ["HR software to banks", "برمجيات موارد بشرية للبنوك", "We sell HR software and want meetings with HR heads at Saudi banks.", "نبيع برمجيات موارد بشرية ونبي اجتماعات مع مدراء الموارد البشرية في البنوك السعودية."],
  ["Cybersecurity to insurers", "أمن سيبراني لشركات التأمين", "We sell cybersecurity services to insurance companies in Saudi. Find the security and IT heads.", "نقدّم خدمات أمن سيبراني لشركات التأمين في السعودية. طلّع مدراء الأمن والتقنية."],
  ["Fleet tracking to logistics", "تتبّع أساطيل للنقل", "We sell fleet tracking to logistics and cold-chain companies. Find operations heads.", "نبيع نظام تتبّع أساطيل لشركات النقل والتبريد. طلّع مدراء العمليات."],
  ["POS to restaurant groups", "نقاط بيع لمجموعات المطاعم", "We sell a restaurant POS. Find owners and IT heads at restaurant groups with 5+ branches.", "نبيع نظام نقاط بيع للمطاعم. طلّع الملاك ومدراء التقنية في مجموعات المطاعم اللي عندها 5 فروع وأكثر."],
  ["Training to hospitals", "تدريب للمستشفيات", "We run clinical training programs. Find training and nursing directors at private hospitals.", "نقدّم برامج تدريب سريري. طلّع مدراء التدريب والتمريض في المستشفيات الخاصة."],
  ["Packaging to food makers", "تغليف لمصانع الأغذية", "We make food packaging. Find procurement heads at Saudi food manufacturers.", "نصنع تغليف أغذية. طلّع مدراء المشتريات في مصانع الأغذية السعودية."],
  ["Marketing to real estate", "تسويق للمطورين العقاريين", "We run digital marketing for real estate developers. Find marketing heads.", "نسوّي تسويق رقمي للمطورين العقاريين. طلّع مدراء التسويق."],
  ["Cloud to fintechs", "خدمات سحابية للتقنية المالية", "We sell cloud infrastructure to fintechs. Find CTOs at Saudi fintechs.", "نبيع بنية سحابية لشركات التقنية المالية. طلّع المدراء التقنيين في شركات التقنية المالية السعودية."],
  ["Uniforms to hotels", "زي موحد للفنادق", "We supply staff uniforms. Find purchasing and HR managers at hotels in Riyadh and Jeddah.", "نورّد الزي الموحد للموظفين. طلّع مدراء المشتريات والموارد البشرية في فنادق الرياض وجدة."],
  ["Solar to factories", "طاقة شمسية للمصانع", "We install rooftop solar. Find plant and facilities managers at factories in industrial cities.", "نركّب طاقة شمسية على الأسطح. طلّع مدراء المصانع والمرافق في المدن الصناعية."],
];

const HIRE: Row[] = [
  ["A head of engineering", "رئيس هندسة", "Find a head of engineering in Riyadh who isn't job hunting.", "أبحث عن رئيس هندسة في الرياض ما يدور وظيفة حاليًا."],
  ["Senior sales managers", "مدراء مبيعات خبرة", "Find senior B2B sales managers in Saudi SaaS companies.", "أبحث عن مدراء مبيعات B2B خبرة في شركات البرمجيات السعودية."],
  ["A CFO for a startup", "مدير مالي لشركة ناشئة", "Find CFOs with startup or VC-backed experience in Riyadh.", "أبحث عن مدير مالي عنده خبرة في الشركات الناشئة في الرياض."],
  ["Product managers", "مدراء منتجات", "Find product managers at Saudi fintechs.", "أبحث عن مدراء منتجات في شركات التقنية المالية السعودية."],
  ["Data scientists", "علماء بيانات", "Find data scientists and ML engineers in Saudi.", "أبحث عن علماء بيانات ومهندسي تعلّم آلة في السعودية."],
];

const PARTNER: Row[] = [
  ["Distributors for cold chain", "موزّعين لسلاسل التبريد", "We need distribution partners in logistics and cold chain in Saudi.", "نبحث عن شركاء توزيع في النقل وسلاسل التبريد في السعودية."],
  ["Resellers for software", "موزّعين للبرمجيات", "Find IT resellers and system integrators in Saudi for our software.", "نبحث عن موزّعي تقنية ومتكاملي أنظمة في السعودية لبرامجنا."],
  ["Clinics for a health app", "عيادات لتطبيق صحي", "Find clinic groups to partner with our telehealth app.", "نبحث عن مجموعات عيادات تتشارك مع تطبيق الرعاية عن بعد."],
  ["Brands for a marketplace", "علامات تجارية لمنصة", "Find Saudi consumer brands to list on our marketplace.", "نبحث عن علامات تجارية سعودية تنضم لمنصتنا."],
  ["Banks for embedded finance", "بنوك للتمويل المدمج", "Find partnership heads at Saudi banks for an embedded finance product.", "نبحث عن مدراء الشراكات في البنوك السعودية لمنتج تمويل مدمج."],
];

const INVEST: Row[] = [
  ["Seed investors in Riyadh", "مستثمرين في الجولة البذرية", "We're a Riyadh B2B software startup raising a seed round. Find active Saudi seed investors.", "شركة برمجيات أعمال ناشئة في الرياض نجمع جولة بذرية. طلّع المستثمرين السعوديين النشطين في هالمرحلة."],
  ["Series A for fintech", "جولة أ للتقنية المالية", "Find VCs that lead Series A rounds in Saudi fintech.", "طلّع صناديق الاستثمار اللي تقود جولات أ في التقنية المالية السعودية."],
  ["Angels for e-commerce", "مستثمرين ملائكيين للتجارة الإلكترونية", "Find angel investors who back Saudi e-commerce startups.", "طلّع مستثمرين ملائكيين يدعمون شركات التجارة الإلكترونية السعودية."],
  ["Corporate VCs", "صناديق الشركات الاستثمارية", "Find corporate venture arms in Saudi investing in logistics tech.", "طلّع الأذرع الاستثمارية للشركات السعودية اللي تستثمر في تقنية النقل."],
  ["Health-tech investors", "مستثمرين في التقنية الصحية", "Find investors active in Saudi health-tech.", "طلّع المستثمرين النشطين في التقنية الصحية السعودية."],
];

const ENTER: Row[] = [
  ["First pilots with clinics", "أول تجربة مع العيادات", "A UAE health-tech company entering Saudi. Find first pilot customers among private clinic groups.", "شركة تقنية صحية إماراتية تدخل السعودية. طلّع أول عملاء تجريبيين من مجموعات العيادات الخاصة."],
  ["Retail buyers", "مشترين في التجزئة", "We're a European brand entering Saudi retail. Find category buyers at Saudi retail groups.", "علامة أوروبية تدخل التجزئة السعودية. طلّع مدراء الفئات في مجموعات التجزئة السعودية."],
  ["Government-linked buyers", "جهات مرتبطة بالحكومة", "Find digital transformation heads at PIF portfolio companies.", "طلّع مدراء التحول الرقمي في شركات محفظة صندوق الاستثمارات العامة."],
  ["Local partners for EdTech", "شركاء محليين للتعليم", "An EdTech company entering Saudi. Find private school groups and their academic directors.", "شركة تقنية تعليم تدخل السعودية. طلّع مجموعات المدارس الأهلية ومدراءها الأكاديميين."],
  ["Construction buyers", "مشترين في الإنشاءات", "Entering Saudi with construction tech. Find project directors at giga-project contractors.", "ندخل السعودية بتقنية إنشاءات. طلّع مدراء المشاريع عند مقاولي المشاريع الكبرى."],
];

const rows = (cat: ExampleCategory, tool: ExampleTool, list: Row[]): Example[] =>
  list.map(([te, ta, qe, qa], i) => ({ id: `${cat}-${i + 1}`, cat, tool, title: { en: te, ar: ta }, q: { en: qe, ar: qa } }));
const sites = (cat: ExampleCategory, tool: ExampleTool, list: Site[]): Example[] =>
  list.map(([te, ta, d], i) => ({ id: `${cat}-${i + 1}`, cat, tool, title: { en: te, ar: ta }, q: { en: d, ar: d } }));

export const EXAMPLES: Example[] = [
  ...rows("local", "places", LOCAL),
  ...rows("people", "people", PEOPLE),
  ...sites("company", "company", COMPANY),
  ...sites("similar", "similar", SIMILAR),
  ...sites("gtm", "gtm", GTM),
  ...rows("sell", "request", SELL),
  ...rows("hire", "request", HIRE),
  ...rows("partner", "request", PARTNER),
  ...rows("invest", "request", INVEST),
  ...rows("enter", "request", ENTER),
];

/** A few starters shown on the front door under the flows, one per kind. */
export const STARTER_IDS = ["local-1", "local-3", "people-1", "people-2", "company-1", "similar-6", "gtm-2", "sell-1"];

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
    meta: { title: "100 examples: who to reach in Saudi, ready to run | Intro", description: "Ready examples for finding local businesses, decision makers, lookalike companies and go-to-market plans in Saudi Arabia. Search, pick one, run it free." },
    eyebrow: "Examples",
    heading: "Start from an example",
    sub: "100 ready starters. Search, pick one, and it runs in the right tool. Most are free, no account.",
    search: "Search examples: cafés, CFO, fintech…",
    all: "All",
    run: "Run",
    count: (n: number) => `${n} ${n === 1 ? "example" : "examples"}`,
    none: "No example matches. Try another word, or type your own in a tool.",
    tool: { places: "Find places", people: "Who holds this role", company: "Read a company", similar: "Companies like this", gtm: "Go-to-market plan", request: "Full list · sign in" } as Record<ExampleTool, string>,
    starters: "Or start from an example",
    seeAll: "See all 100 examples",
  },
  ar: {
    meta: { title: "100 مثال: مين تتواصل معه في السعودية، جاهزة للتشغيل | انترو", description: "أمثلة جاهزة لإيجاد الأنشطة المحلية وأصحاب القرار والشركات الشبيهة وخطط دخول السوق في السعودية. ابحث، اختر، وشغّلها مجانًا." },
    eyebrow: "أمثلة",
    heading: "ابدأ من مثال",
    sub: "100 بداية جاهزة. ابحث، اختر وحدة، وتشتغل في الأداة المناسبة. أغلبها مجاني وبدون حساب.",
    search: "ابحث في الأمثلة: مقاهي، مدير مالي، تقنية مالية…",
    all: "الكل",
    run: "شغّل",
    count: (n: number) => `${n} مثال`,
    none: "ما فيه مثال يطابق. جرّب كلمة ثانية، أو اكتب طلبك في أداة.",
    tool: { places: "ابحث عن الأماكن", people: "من يشغل هذا المنصب", company: "اقرأ شركة", similar: "شركات تشبهها", gtm: "خطة دخول السوق", request: "قائمة كاملة · سجّل دخول" } as Record<ExampleTool, string>,
    starters: "أو ابدأ من مثال",
    seeAll: "شوف الـ100 مثال",
  },
} as const;
