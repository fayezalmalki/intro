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
  hero: { lines: string[]; sub: string };
  search: { label: string; people: { label: string; placeholder: string }; company: { label: string; placeholder: string }; market: string; submit: string; note: string; busy: string; none: string; more: (n: number) => string; seeAll: (n: number) => string; free: string };
  card: { example: string; name: string; role: string; company: string; fit: string; whyLabel: string; why: string; sources: string[]; email: string; verified: string; lineLabel: string; line: string; save: string; draft: string };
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
    title: "Intro | Who decides, why now, what to say",
    description: "Type a role or a company's website and see who decides there, free. Get a dated reason to reach them and a verified work email.",
  },
  nav: { how: "How it works", ways: "Ways to start", product: "Product", who: "Who you can find", pricing: "Pricing", faq: "FAQ", signIn: "Sign in", myAccount: "Open the app", cta: "Start free", other: { label: "العربية", href: "/ar/v2" } },
  hero: {
    lines: ["Who decides.", "Why now.", "What to say."],
    sub: "Type a role or a company's website. See who decides there, what changed this month, and how to reach them.",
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
  card: {
    example: "Example",
    name: "Sara Al-Harbi",
    role: "Head of Claims",
    company: "Nakhla Insurance",
    fit: "Strong fit",
    whyLabel: "Why now",
    why: "Announced a digital claims programme and is hiring three claims analysts.",
    sources: ["News, 12 Nov", "Job posts, 18 Nov"],
    email: "sara@nakhla-insurance.sa",
    verified: "Verified",
    lineLabel: "First line",
    line: "Hi Sara, I saw Nakhla's new digital claims programme. We help claims teams cut handling time. Worth 20 minutes next week?",
    save: "Save",
    draft: "Draft message",
  },
  markets: { label: "One search across the Gulf" },
  reason: {
    heading: "Every change at a company, tied to the person who decides",
    body: "Intro reads what is changing at companies across the Gulf, finds who decides, and hands you a reason with its date and source.",
    signalsLabel: "What we read",
    signals: [
      { t: "Job posts", d: "Roles the company is hiring for" },
      { t: "News and press", d: "Dated, with the link" },
      { t: "Company websites", d: "What they sell, and where" },
    ],
    hub: "Matched to the person who decides",
    outputsLabel: "What you get",
    outputs: [
      { t: "Decision maker", d: "Name, role and company" },
      { t: "Why now", d: "Dated, with its source" },
      { t: "Verified work email", d: "Checked before you see it" },
      { t: "First line", d: "In Arabic or English" },
      { t: "Follow-up", d: "The next step, with a date" },
    ],
  },
  ways: {
    heading: "Four ways to start",
    body: "Each works on its own. Whatever you find lands in your leads, with a reason to follow up.",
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
    heading: "Pick a goal. See who decides.",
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
  close: { heading: "The right person is one search away.", sub: "The right people, and a reason to reach them." },
  footer: { rights: "© 2026 Intro", privacy: "Privacy", terms: "Terms" },
};

export const v2Ar: V2Copy = {
  locale: "ar",
  dir: "rtl",
  meta: {
    title: "انترو | مين صاحب القرار، وليش الحين، ووش تقول له",
    description: "اكتب منصبًا أو موقع شركة وشوف صاحب القرار فيها مجانًا، مع سبب مؤرّخ تتواصل عشانه وبريد عمل موثّق.",
  },
  nav: { how: "كيف يشتغل", ways: "طرق البدء", product: "المنتج", who: "مين تقدر توصل", pricing: "الأسعار", faq: "الأسئلة", signIn: "دخول", myAccount: "افتح التطبيق", cta: "ابدأ مجانًا", other: { label: "English", href: "/v2" } },
  hero: {
    lines: ["مين صاحب القرار؟", "ليش الحين؟", "وش تقول له؟"],
    sub: "اكتب منصبًا أو موقع شركة، ونوريك مين يقرر فيها، ووش تغيّر عندهم هالشهر، وكيف توصله.",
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
  card: {
    example: "مثال",
    name: "سارة الحربي",
    role: "رئيسة المطالبات",
    company: "نخلة للتأمين",
    fit: "مناسبة جدًا",
    whyLabel: "ليش الحين",
    why: "أعلنوا برنامج مطالبات رقمي، ويوظّفون ثلاثة محللي مطالبات.",
    sources: ["خبر، 12 نوفمبر", "وظائف، 18 نوفمبر"],
    email: "sara@nakhla-insurance.sa",
    verified: "موثّق",
    lineLabel: "أول سطر",
    line: "هلا سارة، شفت برنامج نخلة الجديد للمطالبات الرقمية. نساعد فرق المطالبات تختصر وقت المعالجة. يناسبك نتكلم 20 دقيقة الأسبوع الجاي؟",
    save: "احفظ",
    draft: "اكتب رسالة",
  },
  markets: { label: "بحث واحد في الخليج كله" },
  reason: {
    heading: "كل تغيير في الشركة، مربوط بصاحب القرار فيها",
    body: "انترو يتابع وش يتغيّر في شركات الخليج، ويوصله بالشخص اللي يقرر، ويعطيك سبب تتواصل عشانه مع تاريخه ومصدره.",
    signalsLabel: "وش نقرأ",
    signals: [
      { t: "إعلانات الوظائف", d: "الأدوار اللي يوظّفون لها" },
      { t: "الأخبار", d: "بتاريخها ورابطها" },
      { t: "مواقع الشركات", d: "وش يبيعون، ووين" },
    ],
    hub: "نوصلها بصاحب القرار",
    outputsLabel: "وش تحصل",
    outputs: [
      { t: "صاحب القرار", d: "الاسم والمنصب والشركة" },
      { t: "ليش الحين", d: "بتاريخه ومصدره" },
      { t: "بريد عمل موثّق", d: "نتحقق منه قبل ما تشوفه" },
      { t: "أول سطر", d: "بالعربي أو الإنجليزي" },
      { t: "المتابعة", d: "الخطوة الجاية وموعدها" },
    ],
  },
  ways: {
    heading: "أربع طرق تبدأ فيها",
    body: "كل وحدة تشتغل لحالها، وكل اللي تلقاه ينحفظ في عملائك مع سبب تتابع عشانه.",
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
    heading: "اختر هدفك، ونوريك مين يقرر",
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
  close: { heading: "الشخص الصح على بُعد بحث", sub: "الشخص الصح، وسبب تتواصل معه." },
  footer: { rights: "© 2026 انترو", privacy: "الخصوصية", terms: "الشروط" },
};
