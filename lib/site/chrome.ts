/**
 * Copy and links for the public site's header and footer (components/site/SiteChrome.tsx).
 * Grouped the way a visitor thinks: try a free tool, learn what Intro does, then
 * sign in. Every link points at a page that is live today.
 */

import { BUY_FIRST } from "./landing";
import { PRODUCTS, type ProductId } from "./products";

export type ChromeLang = "ar" | "en";
export type ChromeLink = { key: string; label: string; href: string; hint?: string; /** Shows the product's mark beside it in the menu. */ product?: ProductId };
export type ChromeGroup = { key: string; label: string; items: ChromeLink[] };

export interface ChromeCopy {
  home: string;
  brand: string;
  groups: ChromeGroup[];
  pricing: ChromeLink;
  signIn: string;
  open: string;
  /** The signed-out header button: buy credits, or start free (BUY_FIRST). */
  lead: { label: string; href: string };
  /** The header button on the pricing page itself, where buying is already in view. */
  startFree: string;
  menu: string;
  other: { label: string; short: string };
  foot: {
    heading: string;
    body: string;
    cta: { label: string; href: string };
    secondary: { label: string; href: string };
    about: string;
    columns: { title: string; links: ChromeLink[] }[];
    promises: string[];
    rights: string;
    pay: string;
  };
}

export function chrome(lang: ChromeLang): ChromeCopy {
  const ar = lang === "ar";
  const home = ar ? "/ar" : "/";
  const about = ar ? "/ar/about" : "/about";
  const q = `lang=${lang}`;
  const tools: ChromeLink[] = ar
    ? [
        { key: "gtm", label: "خطة دخول السوق", href: `/gtm?${q}`, hint: "من موقع الشركة: من يشتري منها ومن يقرّر" },
        { key: "examples", label: "100 مثال جاهز", href: "/ar/examples", hint: "ابحث واختر، وتعمل بضغطة" },
        { key: "directory", label: "دليل الأنشطة", href: "/ar/places", hint: "أفضل الفنادق والعيادات وغيرها في كل مدينة" },
        { key: "places", label: "ابحث عن الأماكن", href: `${home}#places`, hint: "فنادق وعيادات ومتاجر على الخريطة" },
        { key: "people", label: "من يشغل هذا المنصب", href: `${home}#people`, hint: "أصحاب القرار في الشركات السعودية" },
        { key: "company", label: "اقرأ شركة", href: `${home}#company`, hint: "ماذا تفعل، وحجمها، ومن يقودها" },
        { key: "similar", label: "شركات تشبهها", href: `${home}#similar`, hint: "موقع واحد، والشركات الشبيهة في السعودية" },
      ]
    : [
        { key: "gtm", label: "Go-to-market plan", href: `/gtm?${q}`, hint: "From a website: who buys, and who decides" },
        { key: "examples", label: "100 ready examples", href: "/examples", hint: "Search, pick one, run it in a click" },
        { key: "directory", label: "Business directory", href: "/places", hint: "Top hotels, clinics and more in each city" },
        { key: "places", label: "Find places", href: `${home}#places`, hint: "Hotels, clinics, stores on a map" },
        { key: "people", label: "Who holds this role", href: `${home}#people`, hint: "Decision makers at Saudi companies" },
        { key: "company", label: "Read a company", href: `${home}#company`, hint: "What it does, its size, the people at the top" },
        { key: "similar", label: "Companies like this", href: `${home}#similar`, hint: "One website in, Saudi lookalikes out" },
      ];
  const product: ChromeLink[] = [
    ...PRODUCTS.map((p) => ({ key: p.id, label: p[lang], href: `${home}#${p.id}`, hint: p.hint[lang], product: p.id })),
    { key: "faq", label: ar ? "الأسئلة الشائعة" : "FAQ", href: `${home}#faq`, hint: ar ? "الحساب والرصيد والبيانات" : "Accounts, credits and data" },
  ];
  const aboutLink: ChromeLink = { key: "about", label: ar ? "عن انترو" : "About Intro", href: about };
  const pricing = { key: "pricing", label: ar ? "الأسعار" : "Pricing", href: ar ? "/ar/pricing" : "/pricing" };
  const startFree = ar ? "ابدأ مجانًا" : "Start free";
  return {
    home,
    startFree,
    brand: ar ? "انترو: الصفحة الرئيسية" : "Intro: home",
    groups: [
      { key: "product", label: ar ? "المنتجات" : "Products", items: product },
      { key: "tools", label: ar ? "الأدوات المجانية" : "Free tools", items: tools },
    ],
    pricing,
    signIn: ar ? "دخول" : "Sign in",
    open: ar ? "افتح التطبيق" : "Open the app",
    lead: BUY_FIRST ? { label: ar ? "اشترِ رصيدًا" : "Buy credits", href: pricing.href } : { label: startFree, href: `/login?${q}` },
    menu: ar ? "القائمة" : "Menu",
    other: ar ? { label: "English", short: "EN" } : { label: "العربية", short: "ع" },
    foot: {
      heading: ar ? "الشخص المناسب في أي شركة سعودية، وسبب للتواصل معه" : "The right person at any Saudi company, and a reason to reach them",
      body: ar ? "صِف من تبحث عنه، ونعطيك قائمة أشخاص ومصدر كل معلومة. الأدوات مجانية وبلا حساب." : "Say who you need. Get a list of people with a source for every fact. The tools are free, no account needed.",
      cta: BUY_FIRST ? { label: ar ? "اشترِ رصيدًا" : "Buy credits", href: pricing.href } : { label: startFree, href: `/login?${q}` },
      secondary: BUY_FIRST ? { label: startFree, href: `/login?${q}` } : { label: ar ? "جرّب أداة" : "Try a tool", href: home },
      about: ar
        ? "منصّة سعودية للوصول إلى أصحاب القرار: تبني القائمة، وتقرأ كل شركة، وتكتب رسالتك. ولا يخرج شيء باسمك بدون موافقتك."
        : "Intro is a Saudi platform for reaching decision makers: it builds the list, reads each company, drafts your message, and nothing goes out in your name without your approval.",
      columns: [
        { title: ar ? "الأدوات المجانية" : "Free tools", links: tools },
        { title: ar ? "المنتجات" : "Products", links: [...product, aboutLink, pricing] },
        {
          title: ar ? "حسابك" : "Your account",
          links: [
            { key: "login", label: ar ? "دخول" : "Sign in", href: `/login?${q}` },
            { key: "start", label: startFree, href: `/login?${q}` },
            { key: "billing", label: ar ? "الرصيد والفواتير" : "Credits and billing", href: `/billing?${q}` },
          ],
        },
        {
          title: ar ? "الدعم" : "Support",
          links: [
            { key: "mail", label: "hello@intro.sa", href: "mailto:hello@intro.sa" },
            { key: "privacy", label: ar ? "الخصوصية" : "Privacy", href: `/privacy?${q}` },
            { key: "terms", label: ar ? "الشروط" : "Terms", href: `/terms?${q}` },
          ],
        },
      ],
      promises: ar
        ? ["لا يخرج أي بريد باسمك إلا برسالة توافق عليها", "إذا لم يجد البحث أحدًا يرجع لك الرصيد", "الأسعار بالريال، والدفع بمدى أو البطاقة"]
        : ["No email goes out in your name unless you approve it", "If a search finds no one, the credit comes back", "Prices in Saudi riyals, pay with mada or card"],
      rights: ar ? "© 2027 انترو (intro.sa). جميع الحقوق محفوظة." : "© 2027 Intro (intro.sa). All rights reserved.",
      pay: ar ? "طرق الدفع المقبولة" : "Accepted payment methods",
    },
  };
}
