import type { ToolLang } from "./tools";

/**
 * Words for the front door (/ and /ar), section by section. The page follows
 * one example, a software company selling to an insurer, from search to
 * reply, so the names and companies in it are made up and the page says so.
 * Partnerships and retail chains are the other two kinds of buyer (`who`).
 *
 * Every claim here must be something the product does today: unlock returns a
 * name, LinkedIn and work email (no mobile numbers),
 * and reading a company uses its website, news and jobs (not review text).
 */
/**
 * What the page asks for first. True: buying credits leads (the hero button,
 * the header button, and the packs right after the three audiences) and the
 * free search is the second way in. False: the free search leads and the packs
 * sit near the end, as before 2 Jan 2027. Nothing else needs to change.
 */
export const BUY_FIRST: boolean = true;

export interface HeroPerson { initial: string; name: string; role: string; org: string; decides?: boolean }

export interface LandingCopy {
  meta: { title: string; description: string };
  hero: {
    eyebrow: (n: string) => string; heading: [string, string]; sub: string; placeholder: string; go: string; note: string; tryLabel: string;
    /** One click runs the line in the box, on the page. */
    examples: { label: string; q: string }[];
    lists: { label: string; goal: string }[];
    /** The buy button, and the line between it and the free search box. */
    buy: (sar: string) => string; buyNote: string; orFree: string;
    /** The crowd under the search, one line per row. The story's buyer is marked `decides`. */
    people: HeroPerson[][];
    sample: string;
  };
  who: {
    heading: string; body: string; deciders: string; tryFree: string; list: string;
    items: { id: string; icon: "building" | "handshake" | "map-pin"; title: string; body: string; kinds: string[]; roles: { label: string; q: string }[]; go: { label: string; q: string }; list: { label: string; goal: string } }[];
  };
  wide: { heading: string; body: string; cta: string };
  cap: { heading: string; body: string; cta: string };
  decide: { heading: string; body: string[]; link: string; badge: string; rows: { icon: "map-pin" | "mail" | "link" | "newspaper"; label: string; value: string; source: string; ltr?: boolean }[]; byHand: [string, string]; withIntro: [string, string] };
  read: {
    heading: string; body: string; org: string; orgMeta: string; facts: [string, string][]; note: string;
    tabs: { id: string; label: string; source: string; main: string; angleLabel: string; angle: string; why: string }[];
  };
  write: { heading: string; body: string[]; link: string; addLabel: string; add: string; to: string; draft: string; lines: string[]; edit: string; send: string };
  follow: { heading: string; body: string; noteLabel: string; note: string; columns: { stage: "saved" | "contacted" | "replied" | "meeting" | "closed"; cards: { name: string; meta: string; hot?: boolean }[] }[] };
  tools: { heading: string; body: string; examples: string };
  offer: { heading: string; body: string; product: string; free: string; paid: string; buy: string; table: string; packs: string; packsBody: string; popular: string; currency: string; all: string; welcome: string };
  faq: { heading: string; items: { q: string; a: string }[] };
  close: { heading: string; buy: string; body: string; placeholder: string; browse: string };
}

export const LANDING: Record<ToolLang, LandingCopy> = {
  en: {
    meta: {
      title: "Intro | Reach decision makers at leading Saudi companies",
      description: "Sell to large Saudi companies, open B2B partnerships or supply retail chains. Get the decision maker's name and work email, a reason to reach them and a first message.",
    },
    hero: {
      eyebrow: (n) => `${n} Saudi companies to start from`,
      heading: ["Reach the decision makers", "at leading Saudi companies"],
      sub: "Sell your solution to a large company, open a partnership, or supply a retail chain. Intro finds who decides, gives you a reason to reach them, and drafts the message.",
      buy: (sar) => `Buy credits from ${sar} SAR`,
      buyNote: "Pay once. 1 credit shows one person's name, LinkedIn and work email.",
      orFree: "Or search first, free",
      placeholder: "A role, a company's website or a kind of place",
      go: "Search free",
      note: "Runs right here, no account. If a paid search finds no one, the credit comes back.",
      tryLabel: "Try one",
      examples: [
        { label: "Procurement heads", q: "Head of Procurement" },
        { label: "CEOs", q: "Chief Executive Officer" },
        { label: "Hiring managers", q: "Head of Talent Acquisition" },
        { label: "Partnership heads", q: "Head of Partnerships" },
        { label: "Commercial directors", q: "Commercial Director" },
        { label: "Heads of legal", q: "Head of Legal" },
        { label: "Hotels in Riyadh", q: "Hotels in Riyadh" },
      ],
      lists: [{ label: "Large enterprises", goal: "enterprise" }, { label: "PIF companies", goal: "pif" }],
      people: [
        [
          { initial: "K", name: "Khalid Al-Harbi", role: "Chief Executive Officer", org: "Rawasi Logistics, Dammam" },
          { initial: "L", name: "Lama Al-Shehri", role: "Head of Partnerships", org: "Masar Pay, Riyadh" },
          { initial: "S", name: "Sultan Al-Mutairi", role: "Chief Technology Officer", org: "Ufuq Telecom, Riyadh" },
        ],
        [
          { initial: "A", name: "Abeer Al-Zahrani", role: "Hiring manager", org: "Bunyan Contracting, Jeddah" },
          { initial: "N", name: "Noura Al-Otaibi", role: "Head of Procurement", org: "Qimma Insurance, Riyadh", decides: true },
          { initial: "M", name: "Majed Al-Ghamdi", role: "Commercial director", org: "Dar Retail Group, Jeddah" },
        ],
        [
          { initial: "H", name: "Hind Al-Rashid", role: "Head of Legal", org: "Tharwa Bank, Riyadh" },
          { initial: "F", name: "Fahd Al-Dosari", role: "Chief Financial Officer", org: "Waha Hospitals, Khobar" },
          { initial: "R", name: "Reem Al-Qahtani", role: "Operations director", org: "Sahab Hotels, Makkah" },
        ],
      ],
      sample: "Names and companies in the examples on this page are made up",
    },
    who: {
      heading: "Who do you need to reach?",
      body: "Each kind of deal has its own companies and its own people. Start with yours.",
      deciders: "Who decides", tryFree: "Try it free", list: "Ready list",
      items: [
        {
          id: "enterprise", icon: "building", title: "Sell a solution to large companies",
          body: "Software, services or equipment for companies with real budgets and a formal buying process.",
          kinds: ["Banks and insurers", "Telecom and energy", "PIF companies", "Listed companies"],
          roles: [{ label: "Procurement", q: "Head of Procurement" }, { label: "CTO", q: "Chief Technology Officer" }, { label: "CFO", q: "Chief Financial Officer" }, { label: "Legal", q: "Head of Legal" }],
          go: { label: "Find heads of procurement", q: "Head of Procurement" }, list: { label: "Large enterprises", goal: "enterprise" },
        },
        {
          id: "partners", icon: "handshake", title: "Build a B2B partnership",
          body: "Distribution, integrations or joint offers with companies that already reach your customers.",
          kinds: ["Fintechs and banks", "Technology companies", "Logistics companies", "Distributors"],
          roles: [{ label: "Partnerships", q: "Head of Partnerships" }, { label: "Commercial", q: "Commercial Director" }, { label: "Business development", q: "Head of Business Development" }, { label: "CEO", q: "Chief Executive Officer" }],
          go: { label: "Find heads of partnerships", q: "Head of Partnerships" }, list: { label: "Technology and telecom", goal: "big_tech" },
        },
        {
          id: "retail", icon: "map-pin", title: "Supply retail chains and branches",
          body: "Products and services for companies with shops and branches, found on the map city by city.",
          kinds: ["Hotels", "Clinics and pharmacies", "Supermarkets and stores", "Restaurants and schools"],
          roles: [{ label: "Purchasing", q: "Purchasing Manager" }, { label: "Operations", q: "Operations Director" }, { label: "Retail managers", q: "Retail Manager" }, { label: "Owners", q: "Owner" }],
          go: { label: "See hotels in Riyadh", q: "Hotels in Riyadh" }, list: { label: "Retail and consumer", goal: "retail" },
        },
      ],
    },
    wide: {
      heading: "This one needs the full search",
      body: "It covers a whole sector or goal, so it runs in your account. We kept what you typed: sign in and it runs on its own. New accounts start with 20 free credits.",
      cta: "Sign in and run it",
    },
    cap: {
      heading: "That's today's free searches on this device",
      body: "Sign in with your email to keep going. We kept your search, and new accounts start with 20 free credits.",
      cta: "Sign in and continue",
    },
    decide: {
      heading: "Who decides at the company?",
      body: [
        "Say what you sell and who to, in Arabic or English. Say it's supplier software for insurers: Intro lists the companies, then looks for the person who buys it at each one.",
        "Every fact carries its source. You pay a credit to see the full name and work email, and it comes back if we can't find them.",
      ],
      link: "See who holds a role",
      badge: "Decides",
      rows: [
        { icon: "map-pin", label: "Company", value: "Qimma Insurance, Riyadh", source: "Company website" },
        { icon: "mail", label: "Work email", value: "noura@qimma.example", source: "Shown after you unlock", ltr: true },
        { icon: "link", label: "LinkedIn", value: "noura-alotaibi", source: "Shown after you unlock", ltr: true },
        { icon: "newspaper", label: "Why now", value: "Hiring a vendor manager this month", source: "Job post" },
      ],
      byHand: ["By hand", "You search LinkedIn, guess who owns the budget, and collect names in a sheet."],
      withIntro: ["With Intro", "One list: each company, who decides there, and where each fact came from."],
    },
    read: {
      heading: "Read the company before you call",
      body: "From its website, news and open jobs: what it does, how big it is, and what changed lately. So you open with something that is about them.",
      org: "Qimma Insurance", orgMeta: "Medical and motor insurance, Riyadh",
      facts: [["Team", "1,000 to 1,500 people"], ["Branches", "14 across five regions"], ["Sells to", "Employers and car fleets"], ["Hiring", "Vendor manager, legal counsel"]],
      note: "An example of a company read",
      tabs: [
        { id: "does", label: "What it does", source: "From the company's website", main: "Insures employees and vehicles for companies, and works with hundreds of clinics and garages", angleLabel: "A reason to reach out", angle: "Offer one place to approve and track its suppliers", why: "It is hiring a vendor manager while its network grows. More clinics and garages mean more contracts to follow." },
        { id: "buyers", label: "Who buys from it", source: "From its website and sector", main: "Employers that must insure their staff, and companies with large fleets", angleLabel: "What that tells you", angle: "Supplier delays reach its own customers", why: "When a clinic's approval is late, the insured employee waits. Speed is a stronger opening than price." },
        { id: "similar", label: "Companies like it", source: "From its description and size", main: "Rawabi Takaful, Ufuq Insurance and Bayan Insurance: the same sector, size and city", angleLabel: "Your next step", angle: "Reach all three with one offer, and each one's own reason", why: "Companies under the same rules tend to buy for the same reasons." },
      ],
    },
    write: {
      heading: "Open with what matters to them",
      body: [
        "Pick someone from your list and add one detail about your offer. Intro writes a message that fits their role and what changed at their company.",
        "Nothing goes out in your name without your approval. Edit the draft, then send it yourself from Gmail or WhatsApp.",
      ],
      link: "Start with an example",
      addLabel: "You add one detail", add: "We set up an insurer's supplier approvals in six weeks",
      to: "To Noura Al-Otaibi", draft: "Drafted by Intro",
      lines: ["Hello Noura,", "We saw Qimma is hiring a vendor manager as its network of clinics and garages grows. We moved another insurer's supplier approvals onto one screen, in Arabic, in six weeks.", "Would 20 minutes on Tuesday suit you to see how it works?"],
      edit: "Edit", send: "Send from your Gmail",
    },
    follow: {
      heading: "Noura replied. What's next?",
      body: "Every conversation has a stage, notes and a next step with a date. Move a card when things change, and Intro reminds you when a follow-up is due.",
      noteLabel: "Note after the call, Qimma Insurance", note: "Wants a demo with IT and legal in the room. Meeting Tuesday at 10, send the security sheet on Sunday.",
      columns: [
        { stage: "saved", cards: [{ name: "Rawabi Takaful", meta: "From the insurance list" }, { name: "Sahab Hotels", meta: "From the map, Makkah" }] },
        { stage: "contacted", cards: [{ name: "Masar Pay", meta: "Partnership, sent Monday" }, { name: "Ufuq Telecom", meta: "Sent Monday" }] },
        { stage: "replied", cards: [{ name: "Tharwa Bank", meta: "Legal is asking for terms" }, { name: "Waha Hospitals", meta: "Call on Thursday" }] },
        { stage: "meeting", cards: [{ name: "Qimma Insurance", meta: "Demo on Tuesday", hot: true }] },
        { stage: "closed", cards: [{ name: "Dar Retail Group", meta: "40 branches, yearly contract" }] },
      ],
    },
    tools: { heading: "Free tools, one job each", body: "They run right here with no account. Sign in only when you want full names and contacts.", examples: "See 100 ready examples" },
    offer: {
      heading: "Buy credits, reach who decides",
      body: "1 credit shows one person's full name, LinkedIn and work email. Every pack opens all five products, and looking stays free.",
      buy: "Buy now", table: "What is free, and what uses credits",
      product: "Product", free: "Free", paid: "With credits",
      packs: "Pay once, no subscription", packsBody: "Packs differ in amount and time only. Leftover credits move to your next pack.",
      popular: "Most popular", currency: "SAR", all: "Compare packs",
      welcome: "New accounts start with 20 credits, valid for 14 days",
    },
    faq: {
      heading: "Before your first search",
      items: [
        { q: "Do I need an account to try it?", a: "No. The search box and the free tools run without one, a few times a day. Sign in with your email when you want full names and contacts." },
        { q: "What does a search cost?", a: "Looking is free. Seeing one person's full name, LinkedIn and work email is 1 credit, and a full list for your goal is 5. Packs start at 99 SAR for 100 credits." },
        { q: "Does everyone have an email?", a: "No. If someone has no work email on file, we say so and you still see their name and LinkedIn. If we can't find the person at all, the credit comes back." },
        { q: "Does Intro send messages for me?", a: "Only messages you approve. You can always send from your own Gmail or WhatsApp, and nothing goes out on its own." },
        { q: "Where does the data come from?", a: "Licensed business-data providers and public sources: company websites, Google Maps, job posts and the news. Each fact shows its source." },
      ],
    },
    close: { heading: "Who do you want to reach next?", buy: "Buy credits", body: "Get your credits now, or start with a free search", placeholder: "Describe who you're looking for", browse: "Rather browse first? Open 100 examples" },
  },
  ar: {
    meta: {
      title: "انترو | تواصل مع صاحب القرار في كبرى الشركات السعودية",
      description: "بِع للشركات السعودية الكبيرة، أو افتح شراكة أعمال، أو ورّد لسلاسل التجزئة. اعرف اسم صاحب القرار وبريد عمله، وسببًا للتواصل معه، ورسالة أولى.",
    },
    hero: {
      eyebrow: (n) => `${n} شركة سعودية للبداية`,
      heading: ["تواصل مع صاحب القرار", "في كبرى الشركات السعودية"],
      sub: "بِع حلّك لشركة كبيرة، أو افتح شراكة، أو ورّد لسلسلة متاجر. انترو يجد من يقرّر، ويعطيك سببًا للتواصل معه، ويكتب مسودة الرسالة.",
      buy: (sar) => `اشترِ رصيدًا من ${sar} ريالًا`,
      buyNote: "دفعة واحدة. الرصيد الواحد يكشف اسم شخص ولينكدإن وبريد عمله.",
      orFree: "أو ابحث أولًا، مجانًا",
      placeholder: "منصب، أو موقع شركة، أو نوع مكان",
      go: "ابحث مجانًا",
      note: "يعمل هنا مباشرة وبلا حساب. وإذا لم نجد أحدًا في بحث مدفوع يرجع رصيدك",
      tryLabel: "جرّب مثالًا",
      examples: [
        { label: "مدراء المشتريات", q: "مدير المشتريات" },
        { label: "الرؤساء التنفيذيون", q: "الرئيس التنفيذي" },
        { label: "مدراء التوظيف", q: "مدير التوظيف" },
        { label: "مدراء الشراكات", q: "مدير الشراكات" },
        { label: "المدراء التجاريون", q: "المدير التجاري" },
        { label: "مدراء الشؤون القانونية", q: "مدير الشؤون القانونية" },
        { label: "فنادق الرياض", q: "فنادق في الرياض" },
      ],
      lists: [{ label: "الشركات الكبيرة", goal: "enterprise" }, { label: "شركات صندوق الاستثمارات", goal: "pif" }],
      people: [
        [
          { initial: "خ", name: "خالد الحربي", role: "الرئيس التنفيذي", org: "رواسي للخدمات اللوجستية، الدمام" },
          { initial: "ل", name: "لمى الشهري", role: "مديرة الشراكات", org: "مسار للمدفوعات، الرياض" },
          { initial: "س", name: "سلطان المطيري", role: "المدير التقني", org: "أفق للاتصالات، الرياض" },
        ],
        [
          { initial: "ع", name: "عبير الزهراني", role: "مديرة التوظيف", org: "بنيان للمقاولات، جدة" },
          { initial: "ن", name: "نورة العتيبي", role: "مديرة المشتريات", org: "قمة للتأمين، الرياض", decides: true },
          { initial: "م", name: "ماجد الغامدي", role: "المدير التجاري", org: "مجموعة دار للتجزئة، جدة" },
        ],
        [
          { initial: "ه", name: "هند الراشد", role: "مديرة الشؤون القانونية", org: "بنك ثروة، الرياض" },
          { initial: "ف", name: "فهد الدوسري", role: "المدير المالي", org: "مستشفيات واحة، الخبر" },
          { initial: "ر", name: "ريم القحطاني", role: "مديرة العمليات", org: "فنادق سحاب، مكة" },
        ],
      ],
      sample: "الأسماء والشركات في أمثلة هذه الصفحة للتوضيح",
    },
    who: {
      heading: "مع من تريد أن تتواصل؟",
      body: "لكل صفقة شركاتها ومن يقرّر فيها. ابدأ بما يناسبك.",
      deciders: "من يقرّر", tryFree: "جرّب مجانًا", list: "قائمة جاهزة",
      items: [
        {
          id: "enterprise", icon: "building", title: "بِع حلّك للشركات الكبيرة",
          body: "برمجيات أو خدمات أو معدات لشركات لديها ميزانيات وإجراءات شراء واضحة.",
          kinds: ["البنوك والتأمين", "الاتصالات والطاقة", "شركات صندوق الاستثمارات", "الشركات المدرجة"],
          roles: [{ label: "المشتريات", q: "مدير المشتريات" }, { label: "المدير التقني", q: "المدير التقني" }, { label: "المدير المالي", q: "المدير المالي" }, { label: "القانونية", q: "مدير الشؤون القانونية" }],
          go: { label: "اعرض مدراء المشتريات", q: "مدير المشتريات" }, list: { label: "الشركات الكبيرة", goal: "enterprise" },
        },
        {
          id: "partners", icon: "handshake", title: "ابنِ شراكة أعمال",
          body: "توزيع أو تكامل أو عروض مشتركة مع شركات تصل إلى عملائك اليوم.",
          kinds: ["التقنية المالية والبنوك", "شركات التقنية", "الشركات اللوجستية", "الموزّعون"],
          roles: [{ label: "الشراكات", q: "مدير الشراكات" }, { label: "التجاري", q: "المدير التجاري" }, { label: "تطوير الأعمال", q: "مدير تطوير الأعمال" }, { label: "الرئيس التنفيذي", q: "الرئيس التنفيذي" }],
          go: { label: "اعرض مدراء الشراكات", q: "مدير الشراكات" }, list: { label: "التقنية والاتصالات", goal: "big_tech" },
        },
        {
          id: "retail", icon: "map-pin", title: "ورّد لسلاسل التجزئة والفروع",
          body: "منتجات وخدمات لشركات لديها متاجر وفروع، تجدها على الخريطة في كل مدينة.",
          kinds: ["الفنادق", "العيادات والصيدليات", "السوبرماركت والمتاجر", "المطاعم والمدارس"],
          roles: [{ label: "المشتريات", q: "مدير المشتريات" }, { label: "العمليات", q: "مدير العمليات" }, { label: "مدراء التجزئة", q: "مدير التجزئة" }, { label: "الملّاك", q: "مالك" }],
          go: { label: "اعرض فنادق الرياض", q: "فنادق في الرياض" }, list: { label: "التجزئة والاستهلاك", goal: "retail" },
        },
      ],
    },
    wide: {
      heading: "هذا الطلب يحتاج البحث الكامل",
      body: "لأنه يشمل قطاعًا أو هدفًا كاملًا، فهو يعمل من حسابك. حفظنا ما كتبته: سجّل الدخول ويبدأ البحث وحده. والحساب الجديد يبدأ بـ20 رصيدًا مجانًا.",
      cta: "سجّل الدخول وشغّله",
    },
    cap: {
      heading: "انتهت عمليات البحث المجانية لليوم على هذا الجهاز",
      body: "سجّل الدخول ببريدك لتكمل. حفظنا بحثك، والحساب الجديد يبدأ بـ20 رصيدًا مجانًا.",
      cta: "سجّل الدخول وأكمل",
    },
    decide: {
      heading: "من يقرّر في الشركة؟",
      body: [
        "اكتب ماذا تبيع ولمن، بالعربي أو الإنجليزي. مثلًا نظام لإدارة الموردين لشركات التأمين: انترو يجمع الشركات، ثم يبحث عمّن يشتري في كل شركة.",
        "كل معلومة معها مصدرها. الاسم الكامل وبريد العمل برصيد واحد، ويرجع لك إذا لم نجده.",
      ],
      link: "اعرف من يشغل منصبًا",
      badge: "صاحب القرار",
      rows: [
        { icon: "map-pin", label: "الشركة", value: "قمة للتأمين، الرياض", source: "موقع الشركة" },
        { icon: "mail", label: "بريد العمل", value: "noura@qimma.example", source: "يظهر بعد الكشف", ltr: true },
        { icon: "link", label: "لينكدإن", value: "noura-alotaibi", source: "يظهر بعد الكشف", ltr: true },
        { icon: "newspaper", label: "لماذا الآن", value: "يبحثون عن مدير موردين هذا الشهر", source: "إعلان وظيفة" },
      ],
      byHand: ["بالطريقة اليدوية", "تبحث في لينكدإن، وتخمّن من يملك الميزانية، وتجمع الأسماء في جدول"],
      withIntro: ["مع انترو", "قائمة واحدة: كل شركة، ومن يقرّر فيها، ومصدر كل معلومة"],
    },
    read: {
      heading: "اقرأ الشركة قبل أن تكلّمها",
      body: "من موقعها وأخبارها ووظائفها المفتوحة: ماذا تفعل، وكم حجمها، وما الذي تغيّر مؤخرًا. حتى تبدأ كلامك بشيء يخصّها.",
      org: "قمة للتأمين", orgMeta: "تأمين طبي ومركبات، الرياض",
      facts: [["الفريق", "1,000 إلى 1,500 موظف"], ["الفروع", "14 فرعًا في خمس مناطق"], ["تبيع إلى", "جهات العمل وأساطيل المركبات"], ["توظّف الآن", "مدير موردين، مستشار قانوني"]],
      note: "مثال على قراءة شركة",
      tabs: [
        { id: "does", label: "ماذا تفعل", source: "من موقع الشركة", main: "تؤمّن موظفي الشركات ومركباتها، وتتعامل مع مئات العيادات والورش", angleLabel: "سبب للتواصل", angle: "اعرض عليها مكانًا واحدًا لاعتماد الموردين ومتابعتهم", why: "توظّف مدير موردين الآن، وشبكتها تكبر. وكلما زادت العيادات والورش زادت العقود التي تحتاج متابعة." },
        { id: "buyers", label: "من يشتري منها", source: "من موقعها وقطاعها", main: "جهات عمل ملزمة بتأمين موظفيها، وشركات لديها أساطيل كبيرة", angleLabel: "ماذا يعني لك", angle: "تأخّر الموردين يصل إلى عملائها", why: "إذا تأخّر اعتماد العيادة انتظر الموظف المؤمَّن عليه. فالسرعة بداية أقوى من السعر." },
        { id: "similar", label: "شركات تشبهها", source: "من وصفها وحجمها", main: "روابي للتكافل وأفق للتأمين وبيان للتأمين: القطاع نفسه والحجم نفسه والمدينة نفسها", angleLabel: "خطوتك التالية", angle: "تواصل مع الثلاث بعرض واحد، وسبب يخصّ كل شركة", why: "الشركات التي تخضع للأنظمة نفسها تشتري غالبًا للأسباب نفسها." },
      ],
    },
    write: {
      heading: "ابدأ بما يهمّها",
      body: [
        "اختر شخصًا من قائمتك وأضف تفصيلًا واحدًا عن عرضك. انترو يكتب رسالة تناسب منصبه وما تغيّر في شركته.",
        "لا يخرج شيء باسمك بدون موافقتك. عدّل المسودة، ثم أرسلها بنفسك من Gmail أو واتساب.",
      ],
      link: "ابدأ من مثال جاهز",
      addLabel: "تفصيل تضيفه أنت", add: "جهّزنا اعتماد الموردين لشركة تأمين خلال ستة أسابيع",
      to: "إلى نورة العتيبي", draft: "مسودة من انترو",
      lines: ["السلام عليكم أستاذة نورة", "رأينا أن قمة توظّف مدير موردين مع نمو شبكة العيادات والورش. نقلنا اعتماد الموردين في شركة تأمين أخرى إلى شاشة واحدة بالعربي خلال ستة أسابيع.", "هل تناسبكم 20 دقيقة يوم الثلاثاء لنعرض عليكم طريقة العمل؟"],
      edit: "عدّل", send: "أرسل من Gmail",
    },
    follow: {
      heading: "ردّت نورة. ما التالي؟",
      body: "كل محادثة لها مرحلة وملاحظات وخطوة تالية بتاريخها. انقل البطاقة عندما يتغيّر شيء، وانترو يذكّرك بموعد المتابعة.",
      noteLabel: "ملاحظة بعد المكالمة، قمة للتأمين", note: "تريد عرضًا بحضور التقنية والقانونية. الاجتماع الثلاثاء الساعة 10، ونرسل ملف أمن المعلومات يوم الأحد",
      columns: [
        { stage: "saved", cards: [{ name: "روابي للتكافل", meta: "من قائمة شركات التأمين" }, { name: "فنادق سحاب", meta: "من الخريطة، مكة" }] },
        { stage: "contacted", cards: [{ name: "مسار للمدفوعات", meta: "شراكة، أُرسلت الإثنين" }, { name: "أفق للاتصالات", meta: "أُرسلت الإثنين" }] },
        { stage: "replied", cards: [{ name: "بنك ثروة", meta: "القانونية تسأل عن الشروط" }, { name: "مستشفيات واحة", meta: "مكالمة الخميس" }] },
        { stage: "meeting", cards: [{ name: "قمة للتأمين", meta: "العرض يوم الثلاثاء", hot: true }] },
        { stage: "closed", cards: [{ name: "مجموعة دار للتجزئة", meta: "40 فرعًا، عقد سنوي" }] },
      ],
    },
    tools: { heading: "أدوات مجانية، لكل واحدة مهمة", body: "تعمل هنا مباشرة وبلا حساب. سجّل الدخول فقط عندما تريد الأسماء الكاملة والتواصل.", examples: "شاهد 100 مثال جاهز" },
    offer: {
      heading: "اشترِ رصيدًا، وتواصل مع من يقرّر",
      body: "الرصيد الواحد يكشف الاسم الكامل ولينكدإن وبريد العمل لشخص واحد. كل باقة تفتح المنتجات الخمسة، والتصفّح يبقى مجانيًا.",
      buy: "اشترِ الآن", table: "ما المجاني، وما الذي يحتاج رصيدًا",
      product: "المنتج", free: "مجانًا", paid: "برصيد",
      packs: "دفعة واحدة، بلا اشتراك", packsBody: "الفرق بين الباقات في الكمية والمدة فقط. والرصيد المتبقي ينتقل إلى باقتك التالية.",
      popular: "الأكثر طلبًا", currency: "ريال", all: "قارن الباقات",
      welcome: "الحساب الجديد يبدأ بـ20 رصيدًا صالحة 14 يومًا",
    },
    faq: {
      heading: "قبل أول بحث",
      items: [
        { q: "هل أحتاج حسابًا لأجرّب؟", a: "لا. مربع البحث والأدوات المجانية تعمل بلا حساب، بضع مرات في اليوم. سجّل الدخول ببريدك عندما تريد الأسماء الكاملة والتواصل." },
        { q: "كم يكلّفني البحث؟", a: "التصفّح مجاني. كشف الاسم الكامل ولينكدإن وبريد العمل لشخص واحد برصيد واحد، والقائمة الكاملة لهدفك بـ5 أرصدة. والباقات تبدأ من 99 ريالًا لـ100 رصيد." },
        { q: "هل يتوفّر البريد لكل شخص؟", a: "لا. إذا لم يكن للشخص بريد عمل مسجّل نخبرك بذلك، ويبقى لك اسمه ولينكدإن. وإذا لم نجد الشخص أصلًا يرجع رصيدك." },
        { q: "هل يرسل انترو الرسائل نيابة عني؟", a: "فقط الرسائل التي توافق عليها. تقدر دائمًا ترسل من Gmail أو واتساب الخاص بك، ولا يخرج شيء من تلقاء نفسه." },
        { q: "من أين تأتي البيانات؟", a: "من مزوّدي بيانات أعمال مرخّصين ومصادر عامة: مواقع الشركات، وخرائط Google، وإعلانات الوظائف، والأخبار. وكل معلومة يظهر معها مصدرها." },
      ],
    },
    close: { heading: "مع من تتواصل بعد ذلك؟", buy: "اشترِ رصيدًا", body: "اشترِ رصيدك الآن، أو ابدأ ببحث مجاني", placeholder: "صِف من تبحث عنه", browse: "تفضّل أن تتصفّح أولًا؟ افتح 100 مثال" },
  },
};
