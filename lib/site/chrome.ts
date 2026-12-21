/**
 * Copy and links for the public site's header and footer (components/site/SiteChrome.tsx).
 * Grouped the way a visitor thinks: try a free tool, learn what Intro does, then
 * sign in. Every link points at a page that is live today.
 */

export type ChromeLang = "ar" | "en";
export type ChromeLink = { key: string; label: string; href: string; hint?: string };
export type ChromeGroup = { key: string; label: string; items: ChromeLink[] };

export interface ChromeCopy {
  home: string;
  brand: string;
  groups: ChromeGroup[];
  pricing: ChromeLink;
  signIn: string;
  open: string;
  start: string;
  menu: string;
  other: { label: string; short: string };
  foot: {
    heading: string;
    body: string;
    cta: string;
    secondary: string;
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
        { key: "gtm", label: "خطة دخول السوق", href: `/gtm?${q}`, hint: "من موقع الشركة: مين يشتري منها ومين يقرر" },
        { key: "examples", label: "100 مثال جاهز", href: "/ar/examples", hint: "ابحث واختر، وتشتغل بضغطة" },
        { key: "directory", label: "دليل الأنشطة", href: "/ar/places", hint: "أفضل المقاهي والعيادات وغيرها في كل مدينة" },
        { key: "places", label: "لقّ الأماكن", href: `${home}#places`, hint: "مقاهي، عيادات، محلات على الخريطة" },
        { key: "people", label: "مين في هالمنصب", href: `${home}#people`, hint: "أصحاب القرار في الشركات السعودية" },
        { key: "company", label: "اقرأ شركة", href: `${home}#company`, hint: "وش تسوي، وحجمها، والناس اللي في القمة" },
        { key: "similar", label: "شركات تشبهها", href: `${home}#similar`, hint: "موقع واحد، والشركات الشبيهة في السعودية" },
      ]
    : [
        { key: "gtm", label: "Go-to-market plan", href: `/gtm?${q}`, hint: "From a website: who buys, and who decides" },
        { key: "examples", label: "100 ready examples", href: "/examples", hint: "Search, pick one, run it in a click" },
        { key: "directory", label: "Business directory", href: "/places", hint: "Top cafés, clinics and more in each city" },
        { key: "places", label: "Find places", href: `${home}#places`, hint: "Cafés, clinics, shops on a map" },
        { key: "people", label: "Who holds this role", href: `${home}#people`, hint: "Decision makers at Saudi companies" },
        { key: "company", label: "Read a company", href: `${home}#company`, hint: "What it does, its size, the people at the top" },
        { key: "similar", label: "Companies like this", href: `${home}#similar`, hint: "One website in, Saudi lookalikes out" },
      ];
  const product: ChromeLink[] = ar
    ? [
        { key: "how", label: "كيف يشتغل", href: `${about}#how`, hint: "من طلبك إلى قائمة أشخاص وسبب للتواصل" },
        { key: "products", label: "المنتجات", href: `${about}#products`, hint: "البحث، القوائم، والتواصل" },
        { key: "faq", label: "الأسئلة الشائعة", href: `${about}#faq`, hint: "الخصوصية، الإرسال، والرصيد" },
      ]
    : [
        { key: "how", label: "How it works", href: `${about}#how`, hint: "From your ask to a list of people and a reason" },
        { key: "products", label: "Products", href: `${about}#products`, hint: "Search, lists and outreach" },
        { key: "faq", label: "FAQ", href: `${about}#faq`, hint: "Privacy, sending and credits" },
      ];
  const pricing = { key: "pricing", label: ar ? "الأسعار" : "Pricing", href: ar ? "/ar/pricing" : "/pricing" };
  return {
    home,
    brand: ar ? "انترو: الصفحة الرئيسية" : "Intro: home",
    groups: [
      { key: "tools", label: ar ? "الأدوات المجانية" : "Free tools", items: tools },
      { key: "product", label: ar ? "عن انترو" : "Product", items: product },
    ],
    pricing,
    signIn: ar ? "دخول" : "Sign in",
    open: ar ? "افتح التطبيق" : "Open the app",
    start: ar ? "ابدأ مجانًا" : "Start free",
    menu: ar ? "القائمة" : "Menu",
    other: ar ? { label: "English", short: "EN" } : { label: "العربية", short: "ع" },
    foot: {
      heading: ar ? "الشخص الصح في أي شركة سعودية، وسبب تتواصل معه" : "The right person at any Saudi company, and a reason to reach them",
      body: ar ? "اكتب اللي تبيه، ونرجع لك بقائمة أشخاص ومصدر كل معلومة. الأدوات مجانية وبدون حساب." : "Say who you need. Get a list of people with a source for every fact. The tools are free, no account needed.",
      cta: ar ? "ابدأ مجانًا" : "Start free",
      secondary: ar ? "جرّب أداة" : "Try a tool",
      about: ar
        ? "انترو منصة سعودية توصلك لأصحاب القرار في الشركات: تبني القائمة، وتقرأ كل شركة، وتجهّز رسالتك، وما يطلع شي باسمك إلا بموافقتك."
        : "Intro is a Saudi platform for reaching decision makers: it builds the list, reads each company, drafts your message, and nothing goes out in your name without your approval.",
      columns: [
        { title: ar ? "الأدوات المجانية" : "Free tools", links: tools },
        { title: ar ? "عن انترو" : "Product", links: [...product, pricing] },
        {
          title: ar ? "حسابك" : "Your account",
          links: [
            { key: "login", label: ar ? "دخول" : "Sign in", href: `/login?${q}` },
            { key: "start", label: ar ? "ابدأ مجانًا" : "Start free", href: `/login?${q}` },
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
        ? ["ما يطلع أي إيميل باسمك إلا برسالة توافق عليها", "إذا البحث ما لقى أحد، يرجع لك الرصيد", "الأسعار بالريال، والدفع بمدى أو البطاقة"]
        : ["No email goes out in your name unless you approve it", "If a search finds no one, the credit comes back", "Prices in Saudi riyals, pay with mada or card"],
      rights: ar ? "© 2026 انترو (intro.sa). جميع الحقوق محفوظة." : "© 2026 Intro (intro.sa). All rights reserved.",
      pay: ar ? "طرق الدفع المقبولة" : "Accepted payment methods",
    },
  };
}
