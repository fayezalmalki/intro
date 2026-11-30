import type { Locale } from "./types";

/**
 * Landing v2 (preview at /v2 and /ar/v2), from the pen board
 * intro-sa-v2-direction.pen ("Landing · Final"), with its claims cut back to
 * what the product does today: news and job posts (no funding or leadership
 * feeds yet), fit as strong / good (no percentages), Google and email-code
 * sign-in only. Arabic is written in the app's Saudi voice, for its reader.
 * People and companies in the examples are illustrative and labelled so.
 */

type Person = { name: string; role: string; company: string; why: string; source: string };
type Goal = { key: string; label: string; goal: string; sector: string; roles: string[]; people: Person[] };

export interface V2Copy {
  locale: Locale;
  dir: "ltr" | "rtl";
  meta: { title: string; description: string };
  nav: { how: string; ways: string; product: string; who: string; pricing: string; faq: string; signIn: string; myAccount: string; cta: string; other: { label: string; href: string } };
  hero: { lines: string[]; sub: string; chip: string };
  search: { label: string; people: { label: string; placeholder: string }; company: { label: string; placeholder: string }; market: string; submit: string; note: string; busy: string; none: string; more: (n: number) => string; seeAll: (n: number) => string; free: string };
  pulse: { title: string; scope: string; example: string; items: { kind: string; t: string; d: string; source: string }[]; foot: string; action: string;
    window: { rail: string[]; company: string; meta: string; decides: string; people: { n: string; r: string }[]; unlock: string; why: string } };
  problem: { heading: string; body: string; items: { t: string; d: string }[] };
  markets: { label: string };
  reason: { heading: string; body: string; signalsLabel: string; signals: { t: string; d: string }[]; hub: string; outputsLabel: string; outputs: { t: string; d: string }[] };
  ways: {
    heading: string; body: string; items: { title: string; cost: string; body: string; cta: string; href: "gtm" | "search" | "list" | "import" }[];
    previews: {
      gtm: { site: string; steps: string[]; locked: string };
      company: { name: string; rows: { n: string; r: string; tag: string }[]; signal: string; source: string };
      list: { goal: string; rows: { n: string; r: string; fit: string }[] };
      import: { cols: string[]; rows: string[][] };
    };
  };
  goal: { heading: string; body: string; sample: string; brief: string; labels: { goal: string; sector: string; roles: string }; run: string; steps: string[]; goals: Goal[]; cta: string; ctaNote: string };
  gulf: { heading: string; body: string; points: { t: string; d: string }[]; guardsHeading: string; guards: { n: number; t: string }[] };
  pricing: { heading: string; body: string; costsLabel: string; costs: { label: string; value: string }[]; packs: string; perCredits: (n: number) => string; perCredit: (sar: string) => string; currency: string; popular: string; topUp: (n: number) => string; cta: string; note: string };
  faq: { heading: string; items: { q: string; a: string }[] };
  close: { heading: string; sub: string };
  footer: { rights: string; privacy: string; terms: string };
}

export const v2En: V2Copy = {
  locale: "en",
  dir: "ltr",
  meta: {
    title: "Intro | The CRM that reads your market",
    description: "Intro keeps your CRM current and reads the market around it across Saudi Arabia and the Gulf: which companies are growing, where they're expanding, and who decides there.",
  },
  nav: { how: "How it works", ways: "Ways to start", product: "Product", who: "Who you can find", pricing: "Pricing", faq: "FAQ", signIn: "Sign in", myAccount: "Open the app", cta: "Start free", other: { label: "العربية", href: "/ar/v2" } },
  hero: {
    lines: ["Your market moves every day.", "Your CRM should move with it."],
    chip: "Free: build your Saudi GTM plan",
    sub: "Intro is a CRM that keeps itself current. It enriches every company and contact, reads the signals around them across Saudi Arabia and the Gulf, and shows you who's growing, where they're expanding, and where to go next.",
  },
  search: {
    label: "What are you looking for?",
    people: { label: "People", placeholder: "e.g. head of procurement, CFO" },
    company: { label: "A company", placeholder: "e.g. foodics.com" },
    market: "Market",
    submit: "Search free",
    note: "Previews are free and need no account. 20 credits when you sign up.",
    busy: "Looking…",
    none: "Nothing found for that. Try another role.",
    more: (n) => `+${n} more`,
    seeAll: (n) => (n > 0 ? `See all ${n} with a free account` : "Continue with a free account"),
    free: "Free preview. Surnames show after you unlock.",
  },
  pulse: {
    title: "Your market this week",
    scope: "Insurance and logistics, Saudi Arabia",
    example: "Example",
    items: [
      { kind: "Growing", t: "Qimma Insurance is building a claims technology team", d: "6 open roles in claims and data, 2 of them in Jeddah", source: "Job posts, 18 Nov" },
      { kind: "New market", t: "Sahm Logistics is opening in Dammam", d: "A new branch and 4 operations roles", source: "News, 15 Nov" },
      { kind: "Budget moving", t: "Nakhla Insurance launched a digital claims programme", d: "The Head of Claims owns it", source: "News, 12 Nov" },
    ],
    foot: "3 companies in your pipeline changed this week",
    action: "See who decides",
    window: { rail: ["Home", "Market", "Companies", "Leads", "Lists"], company: "Qimma Insurance", meta: "Insurance, Riyadh. 1,200 people", decides: "Who decides", people: [{ n: "Faisal Al-Otaibi", r: "Chief Claims Officer" }, { n: "Nora A•••", r: "Chief Executive Officer" }, { n: "Lama H•••", r: "Head of Data" }], unlock: "1 credit", why: "Growing its claims technology team" },
  },
  problem: {
    heading: "A list of contacts goes stale the day you save it",
    body: "Most CRMs hold who you met. The market around them keeps moving: teams grow, companies open in new cities, budgets shift. By the time you hear, someone else has called.",
    items: [
      { t: "Your data ages quietly", d: "People change roles and companies change priorities. A CRM that never refreshes is guessing." },
      { t: "The signals are scattered", d: "Hiring, news and expansion live in a dozen places, in two languages, and nobody connects them." },
      { t: "Timing wins the deal", d: "The company hiring a new team this month is the one getting budget to spend." },
    ],
  },
  markets: { label: "One view across the Gulf" },
  reason: {
    heading: "Market signals, read into a picture you can act on",
    body: "Intro reads what's changing at the companies around you and connects it: who's growing, where they're expanding, which teams are getting budget, and who decides there.",
    signalsLabel: "What we read",
    signals: [
      { t: "Job posts", d: "Which teams are growing, and in which cities" },
      { t: "News and press", d: "Launches, contracts, funding and new markets, dated" },
      { t: "Company websites", d: "What they sell, and who they sell to" },
    ],
    hub: "Your market, kept current",
    outputsLabel: "What you get",
    outputs: [
      { t: "Companies on the move", d: "Seen through their hiring and news" },
      { t: "Who decides there", d: "Name, role and a verified work email" },
      { t: "Why now", d: "With its date and source" },
      { t: "Your next step", d: "A first line, in Arabic or English" },
      { t: "A CRM that updates itself", d: "Saved companies are re-checked every week" },
    ],
  },
  ways: {
    heading: "Start from where you stand",
    body: "Your website, a company, a goal or the people you already know. Whatever you start from, Intro keeps it current and tells you what changed.",
    previews: {
      gtm: { site: "foodics.com", steps: ["Read your site", "Who buys from you", "Similar companies", "Target companies in Saudi Arabia"], locked: "Who decides, surnames hidden" },
      company: { name: "Qimma Insurance, Riyadh", rows: [{ n: "Faisal Al-Otaibi", r: "Chief Claims Officer", tag: "Verified" }, { n: "Nora A•••", r: "CEO", tag: "1 credit" }, { n: "Rakan A•••", r: "Head of Procurement", tag: "1 credit" }], signal: "Hiring three claims handlers", source: "Job posts, 18 Nov" },
      list: { goal: "Meetings with heads of claims at Saudi insurers", rows: [{ n: "Sara Al-Harbi", r: "Nakhla Insurance", fit: "Strong fit" }, { n: "Faisal Al-Otaibi", r: "Qimma Insurance", fit: "Good fit" }] },
      import: { cols: ["Name", "Company", "Stage"], rows: [["Huda Al-Zahrani", "Sahm", "Met"], ["Turki Al-Mutairi", "Lumen Pay", "Follow up"], ["Ahmed Saleh", "Nakhla", "New"]] },
    },
    items: [
      { title: "GTM plan", cost: "Free, no account", body: "Type your company's website. Intro names who buys from you, finds those companies in Saudi Arabia and shows who decides at each.", cta: "Build my plan", href: "gtm" },
      { title: "Open any company", cost: "Free preview, 1 credit to unlock", body: "Type a website. See what the company does and who works there, decision makers first. Add its news and open jobs when you need a reason to write.", cta: "Open a company", href: "search" },
      { title: "A list for your goal", cost: "5 credits, refunded if we find no one", body: "Pick your goal, sectors and roles. We rank the best-fit people and explain each one, with why now and a first line.", cta: "Build a list", href: "list" },
      { title: "The people you know", cost: "Free", body: "Upload a CSV from Excel, Google Sheets, HubSpot or LinkedIn, up to 500 rows. Nobody is contacted.", cta: "Import your leads", href: "import" },
    ],
  },
  goal: {
    heading: "Pick a goal. See the market around it.",
    body: "A sample run, so you can see what a list looks like before you build one.",
    sample: "Sample run",
    brief: "Brief",
    labels: { goal: "Goal", sector: "Sector", roles: "Roles" },
    run: "Building your list",
    steps: ["Read the brief", "Checked recent job posts and news", "Matched the person who decides at each company", "Checked their work emails", "Drafted first lines in Arabic or English"],
    goals: [
      {
        key: "customers", label: "Win customers", goal: "Meetings with heads of claims at Saudi insurers", sector: "Insurance", roles: ["Head of Claims", "COO"],
        people: [
          { name: "Sara Al-Harbi", role: "Head of Claims", company: "Nakhla Insurance", why: "Announced a digital claims programme.", source: "News, 12 Nov" },
          { name: "Faisal Al-Otaibi", role: "Chief Claims Officer", company: "Qimma Insurance", why: "Hiring three claims handlers.", source: "Job posts, 18 Nov" },
        ],
      },
      {
        key: "hired", label: "Get hired", goal: "A product role at a Riyadh fintech", sector: "Fintech", roles: ["Head of Product", "VP Engineering"],
        people: [
          { name: "Noura Al-Saud", role: "Head of Product", company: "Lumen Pay", why: "Opened two product manager roles.", source: "Job posts, 20 Nov" },
          { name: "Majed Al-Qahtani", role: "VP Engineering", company: "Lumen Pay", why: "Launched business accounts this month.", source: "News, 9 Nov" },
        ],
      },
      {
        key: "partner", label: "Find a partner", goal: "Distribution partners for a delivery app", sector: "Logistics", roles: ["Head of Partnerships", "COO"],
        people: [
          { name: "Reem Al-Shehri", role: "Head of Partnerships", company: "Sahm Logistics", why: "Launched same-day delivery in Jeddah.", source: "News, 15 Nov" },
          { name: "Khalid Al-Dosari", role: "COO", company: "Sahm Logistics", why: "Hiring a partnerships manager.", source: "Job posts, 21 Nov" },
        ],
      },
      {
        key: "investor", label: "Reach an investor", goal: "Seed investors for a B2B software company", sector: "Venture capital", roles: ["Partner", "Principal"],
        people: [
          { name: "Omar Al-Rashid", role: "Partner", company: "Wadi Ventures", why: "Announced a new seed fund.", source: "News, 10 Nov" },
          { name: "Lama Al-Harbi", role: "Principal", company: "Wadi Ventures", why: "Hiring an investment analyst.", source: "Job posts, 17 Nov" },
        ],
      },
    ],
    cta: "Build this list",
    ctaNote: "5 credits, refunded if we find no one",
  },
  gulf: {
    heading: "Built for how the Gulf does business",
    body: "Relationships matter here. Intro helps you open the right conversation, and protects the people on the other side of it.",
    points: [
      { t: "Arabic and English", d: "Search, reasons and first lines in either language, each written for its reader." },
      { t: "Eight markets, one search", d: "Saudi Arabia first, then the UAE, Qatar, Kuwait, Bahrain, Oman, Egypt and Jordan." },
      { t: "Sources you can check", d: "Every reason links to where it came from, and when." },
      { t: "Your inbox, or ours", d: "Send from your own email, or through Intro once your account is verified." },
    ],
    guardsHeading: "Sending rules, on for every account",
    guards: [
      { n: 1, t: "opt-out covers everyone. Ask once, and no one on Intro can reach you." },
      { n: 90, t: "days between senders. Someone reached through Intro is off-limits to others for 90 days." },
      { n: 3, t: "messages at most: a first message and two follow-ups. Then it stops." },
      { n: 0, t: "guessed addresses. We only send to emails we have verified." },
    ],
  },
  pricing: {
    heading: "Look for free. Pay to unlock.",
    body: "Previews are free and need no account. You get 20 credits when you sign up and top up only when you need more. No subscription.",
    costsLabel: "What a credit buys",
    costs: [
      { label: "People or company preview", value: "Free" },
      { label: "Unlock a person (name, LinkedIn, work email)", value: "1 credit" },
      { label: "Company or news search", value: "1 credit" },
      { label: "A full list for your goal", value: "5 credits" },
    ],
    packs: "Top up when you need more",
    perCredits: (n) => `${n.toLocaleString("en")} credits`,
    perCredit: (sar) => `About ${sar} SAR a credit`,
    currency: "SAR",
    popular: "Most popular",
    topUp: (n) => `Top up ${n.toLocaleString("en")} credits`,
    cta: "Start free with 20 credits",
    note: "Prices in Saudi riyals. Pay with mada or card through Moyasar. If a search finds no one, the credit comes back.",
  },
  faq: {
    heading: "What people ask first",
    items: [
      { q: "Do I need an account to search?", a: "No. You can preview people and companies without one. A free account shows everyone, saves your leads and comes with 20 credits." },
      { q: "Where does the data come from?", a: "Licensed business-data providers and public sources such as company websites, job posts and news. Every reason we show carries its source and date." },
      { q: "Will you email people for me?", a: "Only if you ask, and only messages you approve. You can always send from your own email. Sending through Intro is for verified accounts, to verified addresses, with a daily limit and a shared opt-out list." },
      { q: "What do I get from a company's website?", a: "Free: what the company does, its size, and who works there, decision makers first, surnames hidden. Unlock anyone for 1 credit to see their full name, LinkedIn and work email." },
      { q: "What does a credit buy?", a: "Unlocking a person, a company or news search, or a verified email. Previews are free. If we can't find the person or a search comes back empty, the credit comes back." },
      { q: "Which markets do you cover?", a: "Saudi Arabia first, plus the UAE, Qatar, Kuwait, Bahrain, Oman, Egypt and Jordan." },
    ],
  },
  close: { heading: "See your market before it moves.", sub: "Start with one company. The preview is free." },
  footer: { rights: "© 2026 Intro", privacy: "Privacy", terms: "Terms" },
};

export const v2Ar: V2Copy = {
  locale: "ar",
  dir: "rtl",
  meta: {
    title: "انترو | نظام عملاء يقرأ سوقك",
    description: "انترو يخلي قائمة عملائك محدّثة، ويقرأ السوق حولها في السعودية والخليج: مين يكبر، ووين يتوسّع، ومين صاحب القرار فيه.",
  },
  nav: { how: "كيف يشتغل", ways: "طرق البدء", product: "المنتج", who: "مين تقدر توصل", pricing: "الأسعار", faq: "الأسئلة", signIn: "دخول", myAccount: "افتح التطبيق", cta: "ابدأ مجانًا", other: { label: "English", href: "/v2" } },
  hero: {
    lines: ["سوقك يتغيّر كل يوم", "وقائمة عملائك لازم تتغيّر معه"],
    chip: "مجانًا: ابنِ خطة سوقك السعودي",
    sub: "انترو نظام عملاء يحدّث نفسه بنفسه. يكمّل بيانات كل شركة وكل شخص، ويقرأ اللي يصير حولهم في السعودية والخليج، ويوريك مين يكبر، ووين يتوسّع، ووين خطوتك الجاية.",
  },
  search: {
    label: "وش تدوّر عليه؟",
    people: { label: "أشخاص", placeholder: "مثال: مدير المشتريات، المدير المالي" },
    company: { label: "شركة", placeholder: "مثال: foodics.com" },
    market: "السوق",
    submit: "ابحث مجانًا",
    note: "المعاينة مجانية وبدون حساب، ومعك 20 رصيد لما تسجّل.",
    busy: "نبحث…",
    none: "ما لقينا شي. جرّب منصب ثاني.",
    more: (n) => `+${n} غيرهم`,
    seeAll: (n) => (n > 0 ? `شوف الـ${n} كلهم بحساب مجاني` : "كمّل بحساب مجاني"),
    free: "معاينة مجانية، واسم العائلة يبان بعد الكشف.",
  },
  pulse: {
    title: "سوقك هالأسبوع",
    scope: "التأمين والخدمات اللوجستية، السعودية",
    example: "مثال",
    items: [
      { kind: "يكبرون", t: "قمة للتأمين تبني فريق تقنية للمطالبات", d: "6 وظائف مفتوحة في المطالبات والبيانات، منها 2 في جدة", source: "وظائف، 18 نوفمبر" },
      { kind: "سوق جديد", t: "سهم للخدمات اللوجستية تفتح في الدمام", d: "فرع جديد و4 وظائف عمليات", source: "خبر، 15 نوفمبر" },
      { kind: "ميزانية تتحرك", t: "نخلة للتأمين أطلقت برنامج مطالبات رقمي", d: "ورئيس المطالبات هو المسؤول عنه", source: "خبر، 12 نوفمبر" },
    ],
    foot: "3 شركات في قائمتك تغيّرت هالأسبوع",
    action: "شوف مين يقرر",
    window: { rail: ["الرئيسية", "السوق", "الشركات", "العملاء", "القوائم"], company: "قمة للتأمين", meta: "التأمين، الرياض. 1,200 موظف", decides: "مين يقرر", people: [{ n: "فيصل العتيبي", r: "مدير المطالبات التنفيذي" }, { n: "نورة ال•••", r: "الرئيسة التنفيذية" }, { n: "لمى ال•••", r: "رئيسة البيانات" }], unlock: "رصيد واحد", why: "تبني فريق تقنية للمطالبات" },
  },
  problem: {
    heading: "قائمة الأسماء تقدم من يوم ما تحفظها",
    body: "أغلب أنظمة العملاء تحفظ مين قابلت، والسوق حولهم ما يوقف: فرق تكبر، وشركات تفتح في مدن جديدة، وميزانيات تتحرك. ولين توصلك الأخبار، يكون غيرك اتصل.",
    items: [
      { t: "بياناتك تقدم بصمت", d: "الناس تتغيّر مناصبهم والشركات تتغيّر أولوياتها، والنظام اللي ما يتحدّث يخمّن." },
      { t: "الإشارات متفرّقة", d: "التوظيف والأخبار والتوسّع في عشرات الأماكن وبلغتين، وما أحد يربطها ببعض." },
      { t: "التوقيت يكسب الصفقة", d: "الشركة اللي توظّف فريق جديد هالشهر هي اللي عندها ميزانية تصرفها." },
    ],
  },
  markets: { label: "صورة وحدة للخليج كله" },
  reason: {
    heading: "إشارات السوق، مقروءة في صورة تقدر تتحرك عليها",
    body: "انترو يقرأ وش يتغيّر في الشركات حولك ويربطه ببعض: مين يكبر، ووين يتوسّع، وأي فريق جاته ميزانية، ومين يقرر فيه.",
    signalsLabel: "وش نقرأ",
    signals: [
      { t: "إعلانات الوظائف", d: "أي فرق تكبر، وفي أي مدن" },
      { t: "الأخبار", d: "إطلاقات وعقود وتمويل وأسواق جديدة، بتاريخها" },
      { t: "مواقع الشركات", d: "وش يبيعون، ولمين يبيعون" },
    ],
    hub: "سوقك، محدّث دايم",
    outputsLabel: "وش تحصل",
    outputs: [
      { t: "شركات تتحرك", d: "من توظيفها وأخبارها" },
      { t: "صاحب القرار فيها", d: "الاسم والمنصب وبريد عمل موثّق" },
      { t: "ليش الحين", d: "بتاريخه ومصدره" },
      { t: "خطوتك الجاية", d: "أول سطر بالعربي أو الإنجليزي" },
      { t: "نظام عملاء يحدّث نفسه", d: "نراجع الشركات المحفوظة كل أسبوع" },
    ],
  },
  ways: {
    heading: "ابدأ من وين ما كنت",
    body: "من موقعك، أو شركة، أو هدف، أو الناس اللي تعرفهم. ومن وين ما بدأت، انترو يخليها محدّثة ويقولك وش تغيّر.",
    previews: {
      gtm: { site: "foodics.com", steps: ["قراءة موقعك", "مين يشتري منك", "شركات مشابهة", "الشركات المستهدفة في السعودية"], locked: "صاحب القرار، بدون اسم العائلة" },
      company: { name: "قمة للتأمين، الرياض", rows: [{ n: "فيصل العتيبي", r: "مدير المطالبات التنفيذي", tag: "موثّق" }, { n: "نورة ال•••", r: "الرئيسة التنفيذية", tag: "رصيد واحد" }, { n: "راكان ال•••", r: "مدير المشتريات", tag: "رصيد واحد" }], signal: "يوظّفون ثلاثة في المطالبات", source: "وظائف، 18 نوفمبر" },
      list: { goal: "اجتماعات مع رؤساء المطالبات في شركات التأمين السعودية", rows: [{ n: "سارة الحربي", r: "نخلة للتأمين", fit: "مناسبة جدًا" }, { n: "فيصل العتيبي", r: "قمة للتأمين", fit: "مناسب" }] },
      import: { cols: ["الاسم", "الشركة", "المرحلة"], rows: [["هدى الزهراني", "سهم", "اجتمعنا"], ["تركي المطيري", "لومن باي", "متابعة"], ["أحمد صالح", "نخلة", "جديد"]] },
    },
    items: [
      { title: "خطة السوق", cost: "مجانًا، بدون حساب", body: "اكتب موقع شركتك، وانترو يحدد مين يشتري منك، ويلقى هالشركات في السعودية، ويوريك صاحب القرار في كل وحدة.", cta: "ابنِ خطتي", href: "gtm" },
      { title: "افتح أي شركة", cta: "افتح شركة", cost: "المعاينة مجانية، والكشف برصيد واحد", body: "اكتب موقعها، وشوف وش تسوي ومين يشتغل فيها، وأصحاب القرار أول. وأضف أخبارها ووظائفها لما تحتاج سبب تكتب عشانه.", href: "search" },
      { title: "قائمة لهدفك", cost: "5 أرصدة، وترجع لك إذا ما لقينا أحد", body: "اختر هدفك والقطاعات والمناصب، ونرتّب لك الأنسب، ونشرح ليش كل واحد، وليش الحين، ونكتب أول سطر.", cta: "ابنِ قائمة", href: "list" },
      { title: "اللي تعرفهم", cost: "مجانًا", body: "ارفع ملف CSV من Excel أو Google Sheets أو HubSpot أو لينكدإن، لين 500 صف، وما نتواصل مع أحد.", cta: "ارفع عملاءك", href: "import" },
    ],
  },
  goal: {
    heading: "اختر هدفك، وشوف السوق حوله",
    body: "تجربة مثال، عشان تشوف شكل القائمة قبل ما تبنيها.",
    sample: "تجربة مثال",
    brief: "الطلب",
    labels: { goal: "الهدف", sector: "القطاع", roles: "المناصب" },
    run: "نبني قائمتك",
    steps: ["قرينا الطلب", "راجعنا آخر الوظائف والأخبار", "وصلنا كل شركة بصاحب القرار فيها", "تحققنا من بريد العمل", "كتبنا أول سطر بالعربي أو الإنجليزي"],
    goals: [
      {
        key: "customers", label: "عملاء جدد", goal: "اجتماعات مع رؤساء المطالبات في شركات التأمين السعودية", sector: "التأمين", roles: ["رئيس المطالبات", "مدير العمليات"],
        people: [
          { name: "سارة الحربي", role: "رئيسة المطالبات", company: "نخلة للتأمين", why: "أعلنوا برنامج مطالبات رقمي.", source: "خبر، 12 نوفمبر" },
          { name: "فيصل العتيبي", role: "مدير المطالبات التنفيذي", company: "قمة للتأمين", why: "يوظّفون ثلاثة في المطالبات.", source: "وظائف، 18 نوفمبر" },
        ],
      },
      {
        key: "hired", label: "وظيفة", goal: "وظيفة منتج في شركة تقنية مالية بالرياض", sector: "التقنية المالية", roles: ["رئيس المنتج", "نائب الرئيس للهندسة"],
        people: [
          { name: "نورة آل سعود", role: "رئيسة المنتج", company: "لومن باي", why: "فتحوا وظيفتين مدير منتج.", source: "وظائف، 20 نوفمبر" },
          { name: "ماجد القحطاني", role: "نائب الرئيس للهندسة", company: "لومن باي", why: "أطلقوا حسابات الأعمال هالشهر.", source: "خبر، 9 نوفمبر" },
        ],
      },
      {
        key: "partner", label: "شريك", goal: "شركاء توزيع لتطبيق توصيل", sector: "الخدمات اللوجستية", roles: ["رئيس الشراكات", "مدير العمليات"],
        people: [
          { name: "ريم الشهري", role: "رئيسة الشراكات", company: "سهم للخدمات اللوجستية", why: "أطلقوا التوصيل بنفس اليوم في جدة.", source: "خبر، 15 نوفمبر" },
          { name: "خالد الدوسري", role: "مدير العمليات", company: "سهم للخدمات اللوجستية", why: "يوظّفون مدير شراكات.", source: "وظائف، 21 نوفمبر" },
        ],
      },
      {
        key: "investor", label: "مستثمر", goal: "مستثمرين في مرحلة البذرة لشركة برمجيات للأعمال", sector: "رأس المال الجريء", roles: ["شريك", "مدير استثمار"],
        people: [
          { name: "عمر الراشد", role: "شريك", company: "وادي فنتشرز", why: "أعلنوا صندوق جديد لمرحلة البذرة.", source: "خبر، 10 نوفمبر" },
          { name: "لمى الحربي", role: "مديرة استثمار", company: "وادي فنتشرز", why: "يوظّفون محلل استثمار.", source: "وظائف، 17 نوفمبر" },
        ],
      },
    ],
    cta: "ابنِ هالقائمة",
    ctaNote: "5 أرصدة، وترجع لك إذا ما لقينا أحد",
  },
  gulf: {
    heading: "مبني على طريقة الشغل في الخليج",
    body: "العلاقات هنا لها وزن. انترو يساعدك تفتح الكلام الصح، ويحمي الطرف الثاني.",
    points: [
      { t: "عربي وإنجليزي", d: "البحث والأسباب وأول سطر بأي لغة، وكل لغة مكتوبة لقارئها." },
      { t: "ثمان أسواق، بحث واحد", d: "السعودية أولًا، ومعها الإمارات وقطر والكويت والبحرين وعُمان ومصر والأردن." },
      { t: "مصادر تقدر تتأكد منها", d: "كل سبب مربوط بمصدره وتاريخه." },
      { t: "من بريدك أو عن طريقنا", d: "أرسل من بريدك، أو عبر انترو بعد ما يتوثّق حسابك." },
    ],
    guardsHeading: "قواعد الإرسال، شغّالة لكل حساب",
    guards: [
      { n: 1, t: "طلب إيقاف يكفي. تطلبه مرة، وما يقدر أحد على انترو يراسلك." },
      { n: 90, t: "يوم بين المرسلين. اللي وصله أحد عبر انترو، ما يوصله غيره خلال 90 يوم." },
      { n: 3, t: "رسائل بالكثير: الأولى ومتابعتين، وبعدها نوقف." },
      { n: 0, t: "عناوين مخمّنة. ما نرسل إلا لبريد تحققنا منه." },
    ],
  },
  pricing: {
    heading: "دوّر مجانًا، وادفع لما تكشف",
    body: "المعاينة مجانية وبدون حساب، ومعك 20 رصيد لما تسجّل، وتشحن بس لما تحتاج. بدون اشتراك.",
    costsLabel: "وش يشتري الرصيد",
    costs: [
      { label: "معاينة أشخاص أو شركة", value: "مجانًا" },
      { label: "كشف شخص (الاسم ولينكدإن وبريد العمل)", value: "رصيد واحد" },
      { label: "بحث شركات أو أخبار", value: "رصيد واحد" },
      { label: "قائمة كاملة لهدفك", value: "5 أرصدة" },
    ],
    packs: "اشحن لما تحتاج أكثر",
    perCredits: (n) => `${n.toLocaleString("en")} رصيد`,
    perCredit: (sar) => `تقريبًا ${sar} ر.س للرصيد`,
    currency: "ر.س",
    popular: "الأكثر طلبًا",
    topUp: (n) => `اشحن ${n.toLocaleString("en")} رصيد`,
    cta: "ابدأ مجانًا ومعك 20 رصيد",
    note: "الأسعار بالريال السعودي. ادفع بمدى أو البطاقة عبر ميسر. وإذا البحث ما لقى أحد، يرجع لك الرصيد.",
  },
  faq: {
    heading: "أول أسئلة الناس",
    items: [
      { q: "أحتاج حساب عشان أبحث؟", a: "لا. تقدر تعاين الأشخاص والشركات بدون حساب. والحساب المجاني يوريك الكل، ويحفظ عملاءك، ومعه 20 رصيد." },
      { q: "من وين البيانات؟", a: "من مزوّدي بيانات أعمال مرخّصين ومصادر عامة مثل مواقع الشركات وإعلانات الوظائف والأخبار. وكل سبب نعرضه معه مصدره وتاريخه." },
      { q: "بترسلون إيميلات بالنيابة عني؟", a: "بس إذا طلبت، وبس الرسائل اللي توافق عليها. تقدر دايم ترسل من بريدك، والإرسال عبر انترو للحسابات الموثّقة ولبريد موثّق، بحد يومي وقائمة إيقاف مشتركة." },
      { q: "وش أحصل لو كتبت موقع شركة؟", a: "مجانًا: وش تسوي الشركة، وحجمها، ومين يشتغل فيها وأصحاب القرار أول، واسم العائلة مخفي. واكشف أي شخص برصيد واحد عشان تشوف اسمه الكامل ولينكدإن وبريد عمله." },
      { q: "وش يشتري الرصيد؟", a: "كشف شخص، أو بحث شركات أو أخبار، أو بريد موثّق. والمعاينة مجانية. وإذا ما لقينا الشخص أو رجع البحث فاضي، يرجع لك الرصيد." },
      { q: "وش الأسواق اللي تغطونها؟", a: "السعودية أولًا، ومعها الإمارات وقطر والكويت والبحرين وعُمان ومصر والأردن." },
    ],
  },
  close: { heading: "شوف سوقك قبل ما يتحرك", sub: "ابدأ بشركة وحدة، والمعاينة مجانية." },
  footer: { rights: "© 2026 انترو", privacy: "الخصوصية", terms: "الشروط" },
};
