import type { Locale } from "./types";

/**
 * The v2 sub-pages (preview under /v2/… and /ar/v2/…), from the pen board's
 * pages 1–5, with claims matched to the product: leads move stage by button
 * (no drag), no leadership feed, a credit comes back when we can't find the
 * person (finding them without an email keeps it). Arabic in the app's voice.
 */

type Feature = { t: string; d: string; cost: string };
type Step = { t: string; d: string };
type Cta = { heading: string; sub: string; button: string };

export interface PagesCopy {
  locale: Locale;
  product: {
    meta: string; title: string; sub: string;
    splitHeading: string;
    free: { label: string; sub: string; items: string[] };
    account: { label: string; sub: string; items: string[] };
    cta: Cta;
  };
  company: {
    meta: string; title: string; sub: string; primary: string; secondary: string;
    mock: { name: string; meta: string; example: string; tabs: string[]; cols: string[]; rows: { n: string; r: string; open: boolean }[]; unlock: string; verified: string; whyLabel: string; why: { t: string; s: string }[]; legend: string[] };
    featuresHeading: string; features: Feature[];
    nextHeading: string; nextBody: string; steps: Step[];
    cta: Cta;
  };
  leads: {
    meta: string; title: string; sub: string; primary: string; secondary: string;
    mock: { example: string; tabs: string[]; columns: { name: string; cards: { n: string; r: string; note: string; when: string }[] }[]; dueLabel: string; due: { t: string; who: string }[] };
    featuresHeading: string; features: Feature[];
    sendHeading: string; sendBody: string; steps: Step[];
    cta: Cta;
  };
  who: {
    meta: string; title: string; sub: string;
    kinds: { t: string; d: string; cost: string }[];
    seeLabel: string; reasonsLabel: string; exampleLabel: string; tryLabel: string;
    types: { key: string; t: string; d: string; see: string[]; reasons: string[]; query: string; results: { n: string; r: string; note: string }[] }[];
    cta: Cta;
  };
  pricing: {
    meta: string; title: string; sub: string;
    tableHeading: string; tableBody: string;
    rows: { t: string; d: string; v: string }[];
    faqHeading: string;
    cta: Cta;
  };
}

export const pagesEn: PagesCopy = {
  locale: "en",
  product: {
    meta: "Intro's four tools: a GTM plan from your website, any company's decision makers, a ranked list for your goal, and leads with follow-ups.",
    title: "One place to see your market and act on it",
    sub: "Start from your website, a company, a goal or the people you already know. Intro enriches what you add, watches the companies behind it, and tells you what changed and who to talk to next.",
    splitHeading: "Where the free plan ends and your account begins",
    free: { label: "Free plan", sub: "No account needed", items: ["Read your site", "Who buys from you", "Similar companies", "Target companies", "Who decides, surnames hidden"] },
    account: { label: "Your account", sub: "20 credits when you sign up", items: ["Full names and work emails", "Why now: news and open jobs", "A first message, drafted", "Leads and follow-ups"] },
    cta: { heading: "Build your Saudi GTM plan for free.", sub: "Type your website. Intro reads it and names who buys from you.", button: "Build my plan" },
  },
  company: {
    meta: "Type a company's website and see who decides there, decision makers first. Free preview; unlock a name and work email for 1 credit.",
    title: "Open any company. See where it is heading.",
    sub: "See what the company does, which teams it is growing and where, and who decides there, for free. Add its news and open jobs when you need the full picture.",
    primary: "Open a company free", secondary: "How credits work",
    mock: {
      name: "Qimma Insurance", meta: "Insurance, Riyadh", example: "Example",
      tabs: ["People", "News", "Open jobs", "Similar companies"], cols: ["Person", "Role", "Work email"],
      rows: [
        { n: "Faisal Al-Otaibi", r: "Chief Claims Officer", open: true },
        { n: "Nora A•••", r: "Chief Executive Officer", open: false },
        { n: "Rakan A•••", r: "Head of Procurement", open: false },
        { n: "Majed S•••", r: "Chief Financial Officer", open: false },
        { n: "Lama H•••", r: "Head of IT", open: false },
      ],
      unlock: "Unlock, 1 credit", verified: "Verified",
      whyLabel: "Why now", why: [{ t: "Hiring three claims handlers this month", s: "Job posts, 18 Nov" }, { t: "Announced a digital claims programme", s: "News, 12 Nov" }],
      legend: ["Free preview: roles and first names", "Unlock: full name, LinkedIn and work email"],
    },
    featuresHeading: "Everything about a company, ordered by who decides",
    features: [
      { t: "Decision makers first", d: "People are ranked by seniority, so the ones who sign come before the ones who post.", cost: "Free preview" },
      { t: "Unlock when you're ready", d: "Full name, LinkedIn and a work email when there is one. If we can't find them, the credit comes back.", cost: "1 credit a person" },
      { t: "News and open jobs, dated", d: "Every item shows when it happened and links to where it came from.", cost: "1 credit a search" },
      { t: "Similar companies", d: "Found one good fit? See Saudi companies that look like it, then turn them into a list.", cost: "Free to browse" },
    ],
    nextHeading: "From one company to a whole list",
    nextBody: "Describe your goal once and we find the best-fit people across similar companies, each with why they fit, why now and a first line.",
    steps: [{ t: "One company", d: "Qimma Insurance" }, { t: "Similar companies", d: "Insurers in Saudi Arabia" }, { t: "A list for your goal", d: "5 credits, refunded if we find no one" }],
    cta: { heading: "Open your first company. It's free.", sub: "No account needed to look. 20 credits when you sign up.", button: "Type a website" },
  },
  leads: {
    meta: "Keep leads and follow-ups in one place: stages, calls and notes, the next step with a date, and CSV in and out. Free.",
    title: "Keep every conversation moving.",
    sub: "Save people from anywhere, import a sheet, or add them by hand. Move them from saved to meeting, log calls and notes, set the next step, and see what's due today.",
    primary: "Start keeping leads", secondary: "Import a sheet",
    mock: {
      example: "Example", tabs: ["Board", "List", "Due today"],
      columns: [
        { name: "Saved", cards: [{ n: "Nora A.", r: "CEO, Qimma Insurance", note: "Next: first message", when: "Today" }, { n: "Majed S.", r: "CFO, Sahm Logistics", note: "Why now: new CFO", when: "3 Nov" }] },
        { name: "Contacted", cards: [{ n: "Sara Al-Harbi", r: "Head of Claims, Nakhla", note: "Follow-up 1 of 2", when: "Thu" }] },
        { name: "Replied", cards: [{ n: "Faisal Al-Otaibi", r: "Chief Claims Officer, Qimma", note: "Asked for a short deck", when: "Call Tue" }] },
        { name: "Meeting", cards: [{ n: "Abdullah K.", r: "Head of Claims Ops, Nakhla", note: "Meeting booked", when: "Wed 2 PM" }] },
      ],
      dueLabel: "Due today", due: [{ t: "Send first message", who: "Nora A." }, { t: "Log call notes", who: "Faisal Al-Otaibi" }, { t: "Follow-up 1", who: "Sara Al-Harbi" }],
    },
    featuresHeading: "A small CRM that knows why you're writing",
    features: [
      { t: "Stages that match the work", d: "Saved, contacted, replied, meeting, closed. Move a lead on when something changes.", cost: "Free" },
      { t: "Calls and notes on every lead", d: "Log a call, paste a reply, add a note. The history stays with the person.", cost: "Free" },
      { t: "The next step, and what's due today", d: "Every lead can carry a next step and a date. Home shows what needs you today.", cost: "Free" },
      { t: "Your sheet in, CSV out", d: "Import a spreadsheet you already have, up to 500 rows, and export anytime.", cost: "Free" },
    ],
    sendHeading: "Send from your inbox, or through Intro",
    sendBody: "Your own email is always an option. Sending through Intro switches on after we verify your account, and the same rules apply to everyone.",
    steps: [{ t: "First message", d: "Written for one person" }, { t: "Follow-up 1", d: "Only if they haven't replied" }, { t: "Follow-up 2", d: "Then it stops" }],
    cta: { heading: "Start keeping leads. It's free.", sub: "Works without sending anything. Import a sheet in a minute.", button: "Open leads" },
  },
  who: {
    meta: "Customers, hiring managers, partners, investors or one specific person in Saudi Arabia and the Gulf. Describe who you need in one sentence.",
    title: "Whoever you need to reach, described in one sentence.",
    sub: "Customers, hiring managers, partners, investors, or one specific person. Write it the way you'd say it, in Arabic or English.",
    kinds: [
      { t: "Companies", d: "By sector, city, or what they're doing right now", cost: "1 credit a search" },
      { t: "People by role", d: "Everyone with that role, across companies", cost: "Free preview" },
      { t: "One specific person", d: "A name and a company, or a role at one company", cost: "Free preview" },
      { t: "News about a company", d: "Launches, deals, hires and tenders, dated", cost: "1 credit a search" },
    ],
    seeLabel: "Who you'll see", reasonsLabel: "Typical reasons to write", exampleLabel: "Example search, results illustrative", tryLabel: "Try this search",
    types: [
      { key: "customers", t: "Win customers", d: "Find the companies that need what you sell right now, and the person who makes the call.", see: ["Heads of department", "Budget owners", "C-suite"], reasons: ["New programme", "Expansion", "Tender"], query: "Insurers investing in digital claims", results: [{ n: "Qimma Insurance", r: "Insurance, Riyadh", note: "Digital claims programme, news 12 Nov" }, { n: "Nakhla Insurance", r: "Insurance, Jeddah", note: "Hiring 3 claims analysts, jobs 18 Nov" }] },
      { key: "hired", t: "Get hired", d: "Find the hiring manager behind the role and write to them directly, past the careers inbox.", see: ["Hiring managers", "Team leads", "Heads of product"], reasons: ["Open role", "Team growing", "New office"], query: "Hiring managers for product roles in Riyadh", results: [{ n: "Huda A•••", r: "Head of Product, Lumen Pay", note: "2 open product roles" }, { n: "Omar R•••", r: "VP Product, Sahm Logistics", note: "New product team" }] },
      { key: "person", t: "Find someone important", d: "A decision maker, supplier, investor or partner, with the context to open the conversation well.", see: ["Procurement", "Partnerships", "Investors"], reasons: ["New role", "Supplier programme", "Recent interview"], query: "Head of procurement at Almarai", results: [{ n: "Head of Procurement", r: "Almarai", note: "Name unlocks for 1 credit" }] },
      { key: "brief", t: "Describe it, and we'll brief it", d: "Describe what you need in a sentence. We turn it into a brief, find the people, and draft the first message.", see: ["Whoever fits the brief"], reasons: ["Chosen for each person"], query: "Introduce our payroll app to HR leaders at Saudi retailers", results: [{ n: "Brief ready", r: "Sector: retail. Roles: HR director, CHRO. Market: Saudi Arabia", note: "5 credits, refunded if we find no one" }] },
    ],
    cta: { heading: "Who do you need to reach?", sub: "Type it in a sentence. The preview is free and takes seconds.", button: "Search free" },
  },
  pricing: {
    meta: "Intro pricing: previews are free, 20 credits on sign-up, packs from 99 SAR for 100 credits. No subscription; empty results are refunded.",
    title: "Pay for names, not for searching.",
    sub: "Start with 20 free credits and pay only for what you use. No subscription.",
    tableHeading: "Fair credits, in plain numbers",
    tableBody: "Repeating a search you just ran is free, and empty results are refunded. If we can't find the person you unlock, the credit comes back.",
    rows: [
      { t: "Preview people or a company", d: "Roles, first names, what the company does", v: "Free" },
      { t: "Unlock a person", d: "Name, LinkedIn, work email", v: "1 credit" },
      { t: "A company or news search", d: "Open jobs, news, similar companies", v: "1 credit" },
      { t: "A full list for your goal", d: "Refunded if we find no one", v: "5 credits" },
      { t: "Repeat a search you just ran", d: "If you ran it recently", v: "Free" },
      { t: "Person not found", d: "When you unlock someone we can't find", v: "Credit back" },
      { t: "When you sign up", d: "Once per account", v: "+20 credits" },
    ],
    faqHeading: "Before you spend a credit",
    cta: { heading: "Start with 20 free credits.", sub: "Previews stay free. Top up only when you need more.", button: "Start free" },
  },
};

export const pagesAr: PagesCopy = {
  locale: "ar",
  product: {
    meta: "أدوات انترو الأربع: خطة سوق من موقعك، وأصحاب القرار في أي شركة، وقائمة مرتّبة لهدفك، وعملاء مع متابعة.",
    title: "مكان واحد تشوف فيه سوقك وتتحرك عليه",
    sub: "ابدأ من موقعك، أو شركة، أو هدف، أو الناس اللي تعرفهم. انترو يكمّل بيانات اللي تضيفه، ويتابع الشركات اللي وراه، ويقولك وش تغيّر ومين تكلّم بعدها.",
    splitHeading: "وين تخلص الخطة المجانية ويبدأ حسابك",
    free: { label: "الخطة المجانية", sub: "بدون حساب", items: ["قراءة موقعك", "مين يشتري منك", "شركات مشابهة", "الشركات المستهدفة", "صاحب القرار، بدون اسم العائلة"] },
    account: { label: "حسابك", sub: "20 رصيد لما تسجّل", items: ["الأسماء الكاملة وبريد العمل", "ليش الحين: أخبار ووظائف", "أول رسالة جاهزة", "العملاء والمتابعة"] },
    cta: { heading: "ابنِ خطة سوقك السعودي مجانًا", sub: "اكتب موقعك، وانترو يقرأه ويحدد مين يشتري منك.", button: "ابنِ خطتي" },
  },
  company: {
    meta: "اكتب موقع أي شركة وشوف أصحاب القرار فيها أول. المعاينة مجانية، والاسم وبريد العمل برصيد واحد.",
    title: "افتح أي شركة، وشوف وين رايحة",
    sub: "شوف وش تسوي الشركة، وأي فرق تكبر ووين، ومين يقرر فيها، مجانًا. وأضف أخبارها ووظائفها لما تبي الصورة كاملة.",
    primary: "افتح شركة مجانًا", secondary: "كيف يشتغل الرصيد",
    mock: {
      name: "قمة للتأمين", meta: "التأمين، الرياض", example: "مثال",
      tabs: ["الأشخاص", "الأخبار", "الوظائف", "شركات مشابهة"], cols: ["الشخص", "المنصب", "بريد العمل"],
      rows: [
        { n: "فيصل العتيبي", r: "مدير المطالبات التنفيذي", open: true },
        { n: "نورة ال•••", r: "الرئيسة التنفيذية", open: false },
        { n: "راكان ال•••", r: "مدير المشتريات", open: false },
        { n: "ماجد ال•••", r: "المدير المالي", open: false },
        { n: "لمى ال•••", r: "رئيسة تقنية المعلومات", open: false },
      ],
      unlock: "اكشف، رصيد واحد", verified: "موثّق",
      whyLabel: "ليش الحين", why: [{ t: "يوظّفون ثلاثة في المطالبات هالشهر", s: "وظائف، 18 نوفمبر" }, { t: "أعلنوا برنامج مطالبات رقمي", s: "خبر، 12 نوفمبر" }],
      legend: ["المعاينة المجانية: المناصب والأسماء الأولى", "الكشف: الاسم الكامل ولينكدإن وبريد العمل"],
    },
    featuresHeading: "كل شي عن الشركة، مرتّب حسب صاحب القرار",
    features: [
      { t: "أصحاب القرار أول", d: "نرتّب الناس حسب مناصبهم، فاللي يوقّع يطلع قبل اللي ينشر.", cost: "معاينة مجانية" },
      { t: "اكشف لما تكون جاهز", d: "الاسم الكامل ولينكدإن وبريد العمل إذا موجود. وإذا ما لقيناه يرجع لك الرصيد.", cost: "رصيد واحد للشخص" },
      { t: "أخبار ووظائف بتاريخها", d: "كل خبر معه تاريخه ورابط مصدره.", cost: "رصيد واحد للبحث" },
      { t: "شركات مشابهة", d: "لقيت شركة مناسبة؟ شوف الشركات السعودية اللي تشبهها، وحوّلها لقائمة.", cost: "التصفح مجاني" },
    ],
    nextHeading: "من شركة وحدة إلى قائمة كاملة",
    nextBody: "اكتب هدفك مرة وحدة، ونلقى لك الأنسب في الشركات المشابهة، وكل واحد معه ليش يناسب، وليش الحين، وأول سطر.",
    steps: [{ t: "شركة وحدة", d: "قمة للتأمين" }, { t: "شركات مشابهة", d: "شركات التأمين في السعودية" }, { t: "قائمة لهدفك", d: "5 أرصدة، وترجع لك إذا ما لقينا أحد" }],
    cta: { heading: "افتح أول شركة، مجانًا", sub: "تقدر تشوف بدون حساب، ومعك 20 رصيد لما تسجّل.", button: "اكتب موقع" },
  },
  leads: {
    meta: "عملاءك ومتابعاتك في مكان واحد: مراحل، ومكالمات وملاحظات، والخطوة الجاية بموعدها، وCSV دخول وخروج. مجانًا.",
    title: "خلّ كل محادثة تمشي",
    sub: "احفظ الناس من أي مكان، أو ارفع جدولك، أو أضفهم بيدك. انقلهم من محفوظ إلى اجتماع، وسجّل المكالمات والملاحظات، وحدد الخطوة الجاية، وشوف وش عليك اليوم.",
    primary: "ابدأ تحفظ عملاءك", secondary: "ارفع جدول",
    mock: {
      example: "مثال", tabs: ["اللوحة", "القائمة", "عليك اليوم"],
      columns: [
        { name: "محفوظ", cards: [{ n: "نورة ا.", r: "الرئيسة التنفيذية، قمة للتأمين", note: "الجاية: أول رسالة", when: "اليوم" }, { n: "ماجد س.", r: "المدير المالي، سهم", note: "ليش الحين: مدير مالي جديد", when: "3 نوفمبر" }] },
        { name: "تواصلنا", cards: [{ n: "سارة الحربي", r: "رئيسة المطالبات، نخلة", note: "المتابعة 1 من 2", when: "الخميس" }] },
        { name: "ردّوا", cards: [{ n: "فيصل العتيبي", r: "مدير المطالبات، قمة", note: "طلب عرض مختصر", when: "مكالمة الثلاثاء" }] },
        { name: "اجتماع", cards: [{ n: "عبدالله ك.", r: "عمليات المطالبات، نخلة", note: "الاجتماع محجوز", when: "الأربعاء 2 م" }] },
      ],
      dueLabel: "عليك اليوم", due: [{ t: "أرسل أول رسالة", who: "نورة ا." }, { t: "سجّل ملاحظات المكالمة", who: "فيصل العتيبي" }, { t: "المتابعة الأولى", who: "سارة الحربي" }],
    },
    featuresHeading: "CRM صغير يعرف ليش تكتب",
    features: [
      { t: "مراحل تشبه شغلك", d: "محفوظ، تواصلنا، ردّوا، اجتماع، مقفول. انقل العميل لما يتغيّر شي.", cost: "مجانًا" },
      { t: "مكالمات وملاحظات لكل عميل", d: "سجّل مكالمة، الصق رد، أضف ملاحظة. والتاريخ كله يبقى مع الشخص.", cost: "مجانًا" },
      { t: "الخطوة الجاية، ووش عليك اليوم", d: "كل عميل له خطوة جاية وموعد، والرئيسية توريك وش يحتاجك اليوم.", cost: "مجانًا" },
      { t: "جدولك يدخل، وCSV يطلع", d: "ارفع جدولك الحالي لين 500 صف، وصدّر متى ما تبي.", cost: "مجانًا" },
    ],
    sendHeading: "أرسل من بريدك، أو عن طريق انترو",
    sendBody: "بريدك متاح لك دايم. والإرسال عبر انترو يشتغل بعد ما نوثّق حسابك، ونفس القواعد على الكل.",
    steps: [{ t: "أول رسالة", d: "مكتوبة لشخص واحد" }, { t: "المتابعة الأولى", d: "بس إذا ما ردّ" }, { t: "المتابعة الثانية", d: "وبعدها نوقف" }],
    cta: { heading: "ابدأ تحفظ عملاءك، مجانًا", sub: "يشتغل بدون ما ترسل شي، وترفع جدولك في دقيقة.", button: "افتح العملاء" },
  },
  who: {
    meta: "عملاء، ومسؤولي توظيف، وشركاء، ومستثمرين، أو شخص بعينه في السعودية والخليج. اكتب مين تحتاج في جملة.",
    title: "أي أحد تحتاج توصله، في جملة وحدة",
    sub: "عملاء، أو مسؤولي توظيف، أو شركاء، أو مستثمرين، أو شخص بعينه. اكتبها مثل ما تقولها، بالعربي أو الإنجليزي.",
    kinds: [
      { t: "شركات", d: "حسب القطاع، أو المدينة، أو اللي يسوونه الحين", cost: "رصيد واحد للبحث" },
      { t: "أشخاص حسب المنصب", d: "كل اللي بهالمنصب في الشركات", cost: "معاينة مجانية" },
      { t: "شخص بعينه", d: "اسم وشركة، أو منصب في شركة وحدة", cost: "معاينة مجانية" },
      { t: "أخبار شركة", d: "إطلاقات، وصفقات، وتعيينات، ومناقصات، بتاريخها", cost: "رصيد واحد للبحث" },
    ],
    seeLabel: "مين بتشوف", reasonsLabel: "أسباب تكتب عشانها", exampleLabel: "بحث مثال، والنتائج للتوضيح", tryLabel: "جرّب هالبحث",
    types: [
      { key: "customers", t: "عملاء جدد", d: "اعرف الشركات اللي تحتاج اللي تبيعه الحين، والشخص اللي بيده القرار.", see: ["رؤساء الإدارات", "أصحاب الميزانية", "الإدارة العليا"], reasons: ["برنامج جديد", "توسّع", "مناقصة"], query: "شركات تأمين تستثمر في المطالبات الرقمية", results: [{ n: "قمة للتأمين", r: "التأمين، الرياض", note: "برنامج مطالبات رقمي، خبر 12 نوفمبر" }, { n: "نخلة للتأمين", r: "التأمين، جدة", note: "يوظّفون 3 محللي مطالبات، وظائف 18 نوفمبر" }] },
      { key: "hired", t: "وظيفة", d: "اعرف مسؤول التوظيف ورا الوظيفة، وكلّمه مباشرة بدل بريد التوظيف العام.", see: ["مسؤولي التوظيف", "قادة الفرق", "رؤساء المنتج"], reasons: ["وظيفة مفتوحة", "الفريق يكبر", "مكتب جديد"], query: "مسؤولو التوظيف لوظائف المنتج في الرياض", results: [{ n: "هدى ال•••", r: "رئيسة المنتج، لومن باي", note: "وظيفتين منتج مفتوحة" }, { n: "عمر ال•••", r: "نائب الرئيس للمنتج، سهم", note: "فريق منتج جديد" }] },
      { key: "person", t: "شخص مهم", d: "صاحب قرار، أو مورّد، أو مستثمر، أو شريك، مع سياق يفتح لك الكلام صح.", see: ["المشتريات", "الشراكات", "المستثمرين"], reasons: ["منصب جديد", "برنامج موردين", "مقابلة قريبة"], query: "مدير المشتريات في المراعي", results: [{ n: "مدير المشتريات", r: "المراعي", note: "الاسم ينكشف برصيد واحد" }] },
      { key: "brief", t: "اكتبها، ونجهّزها لك", d: "اكتب اللي تحتاجه في جملة، ونحوّله لطلب، ونلقى الناس، ونكتب أول رسالة.", see: ["اللي يناسبون طلبك"], reasons: ["نختار لكل شخص سببه"], query: "أعرّف بتطبيق الرواتب لمدراء الموارد البشرية في شركات التجزئة", results: [{ n: "الطلب جاهز", r: "القطاع: التجزئة. المناصب: مدير الموارد البشرية. السوق: السعودية", note: "5 أرصدة، وترجع لك إذا ما لقينا أحد" }] },
    ],
    cta: { heading: "مين تحتاج توصله؟", sub: "اكتبها في جملة. المعاينة مجانية وتاخذ ثواني.", button: "ابحث مجانًا" },
  },
  pricing: {
    meta: "أسعار انترو: المعاينة مجانية، و20 رصيد لما تسجّل، والباقات من 99 ريال لـ 100 رصيد. بدون اشتراك، والنتائج الفاضية يرجع رصيدها.",
    title: "تدفع على الأسماء، مو على البحث",
    sub: "ابدأ بـ 20 رصيد مجاني، وادفع على قد استخدامك. بدون اشتراك.",
    tableHeading: "رصيد منصف، بأرقام واضحة",
    tableBody: "تكرار بحث سويته قبل شوي مجاني، والنتائج الفاضية يرجع رصيدها. وإذا ما لقينا الشخص اللي كشفته، يرجع لك الرصيد.",
    rows: [
      { t: "معاينة أشخاص أو شركة", d: "المناصب، والأسماء الأولى، ووش تسوي الشركة", v: "مجانًا" },
      { t: "كشف شخص", d: "الاسم ولينكدإن وبريد العمل", v: "رصيد واحد" },
      { t: "بحث شركات أو أخبار", d: "وظائف، وأخبار، وشركات مشابهة", v: "رصيد واحد" },
      { t: "قائمة كاملة لهدفك", d: "يرجع إذا ما لقينا أحد", v: "5 أرصدة" },
      { t: "تكرار بحث سويته قبل شوي", d: "إذا سويته من وقت قريب", v: "مجانًا" },
      { t: "ما لقينا الشخص", d: "لما تكشف أحد ما نلقاه", v: "يرجع الرصيد" },
      { t: "لما تسجّل", d: "مرة وحدة لكل حساب", v: "+20 رصيد" },
    ],
    faqHeading: "قبل ما تصرف رصيد",
    cta: { heading: "ابدأ بـ 20 رصيد مجاني", sub: "المعاينة تبقى مجانية، وتشحن بس لما تحتاج.", button: "ابدأ مجانًا" },
  },
};
