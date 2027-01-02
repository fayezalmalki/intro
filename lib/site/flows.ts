import type { ToolLang } from "./tools";

/**
 * Whole flows on the front door (/ and /ar): a goal someone comes with
 * ("sell to banks and insurers"), played out as the steps Intro runs for it, each
 * with what it would show. The tools grid below runs one step at a time; this
 * shows where the steps lead, so a visitor can see the full job before
 * signing in.
 *
 * Every run here is an example with made-up places and people: the UI says so
 * on every flow. The CTA starts a real full-list request seeded with `seed`.
 */

export type FlowVisual =
  | { kind: "map"; city: string; pins: { name: string; meta: string; tag?: string; x: number; y: number }[] }
  | { kind: "people"; rows: { initials: string; name: string; role: string; org: string; decides?: boolean }[] }
  | { kind: "companies"; rows: { name: string; meta: string; size: string; tag?: string }[] }
  | { kind: "profile"; name: string; headline: string; timeline: { when: string; what: string }[]; points: string[] }
  | { kind: "message"; to: string; subject: string; body: string }
  | { kind: "plan"; columns: { title: string; items: string[] }[] };

export interface FlowStep {
  /** Small mono label: MAP, DECIDE, WRITE… */
  label: string;
  title: string;
  body: string;
  /** What the visitor (or Intro on their behalf) asks for at this step. */
  prompt: string;
  /** The Intro tools this step uses, shown as chips. */
  uses: string[];
  visual: FlowVisual;
}

export interface Flow {
  id: string;
  chip: string;
  title: string;
  /** "You sell … · To …" line under the title. */
  sell: string;
  to: string;
  /** Overrides FLOWS_PAGE's "You sell" / "To" when the flow sells nothing. */
  sellLabel?: string;
  toLabel?: string;
  /**
   * The free tool that runs step 1 right on the page, no account: the flow's
   * "Try step 1 free" button fills that box below and runs it (`q`), or just
   * puts the cursor in it when the visitor has to type their own (a website).
   */
  tryTool?: { slug: string; q?: string };
  steps: FlowStep[];
  /** Pre-fills the real request the CTA starts. */
  seed: string;
  /** What the flow ends with, shown next to the CTA. */
  outcome: string;
}

export const FLOWS_PAGE = {
  en: {
    heading: "What do you need to get done?",
    sub: "Pick a goal and watch it from the first search to the message you send. The first step is free and runs on this page.",
    sellLabel: "You sell", toLabel: "To", uses: "Intro uses", ask: "You ask",
    example: "Example, sample names", cta: "Run this flow", step: "Step",
    tryStep: "Try step 1 free", whole: "run the whole flow with an account", tryHint: "No account needed", or: "or",
    decides: "Decides", pause: "Pause", play: "Play",
    msgTo: "To", msgSubject: "Subject", send: "Send",
  },
  ar: {
    heading: "ماذا تريد أن تنجز؟",
    sub: "اختر هدفك، وتابعه من أول بحث إلى الرسالة التي ترسلها. الخطوة الأولى مجانية وتعمل في هذه الصفحة.",
    sellLabel: "تبيع", toLabel: "إلى", uses: "يستخدم انترو", ask: "تطلب",
    example: "مثال، والأسماء للتوضيح", cta: "شغّل هذا المسار", step: "خطوة",
    tryStep: "جرّب الخطوة الأولى مجانًا", whole: "شغّل المسار كاملًا من حسابك", tryHint: "بلا حساب", or: "أو",
    decides: "صاحب القرار", pause: "إيقاف", play: "تشغيل",
    msgTo: "إلى", msgSubject: "الموضوع", send: "أرسل",
  },
} as const;

export type FlowsPageCopy = (typeof FLOWS_PAGE)[ToolLang];

export const FLOWS: Record<ToolLang, Flow[]> = {
  en: [
    {
      id: "enterprise", chip: "Sell to large companies",
      tryTool: { slug: "people", q: "Head of Cybersecurity" },
      title: "Sell a security solution to banks and insurers",
      sell: "Cybersecurity software", to: "Banks and insurers",
      outcome: "The companies, everyone with a say in the purchase, and a message for each.",
      seed: "We sell cybersecurity software and want to reach large banks and insurers in Saudi Arabia. Find the head of cybersecurity, the CTO and the head of procurement at each, and draft an intro message.",
      steps: [
        {
          label: "Decide", title: "Find everyone with a say", body: "A large company rarely buys through one person. Intro finds who owns the problem, who approves the budget and who runs the purchase.",
          prompt: "Heads of cybersecurity, CTOs and procurement at Saudi banks", uses: ["Who holds this role"],
          visual: { kind: "people", rows: [
            { initials: "SM", name: "Saud M•••", role: "Head of Cybersecurity", org: "Tharwa Bank", decides: true },
            { initials: "HR", name: "Hind R•••", role: "Head of Legal", org: "Tharwa Bank" },
            { initials: "NO", name: "Noura O•••", role: "Head of Procurement", org: "Qimma Insurance", decides: true },
            { initials: "BK", name: "Bandar K•••", role: "Chief Technology Officer", org: "Qimma Insurance" },
          ] },
        },
        {
          label: "Read", title: "Find the reason to call", body: "From each company's website, news and open jobs: what changed lately, and why it matters to what you sell.",
          prompt: "What changed at each company this quarter?", uses: ["Read a company"],
          visual: { kind: "companies", rows: [
            { name: "Tharwa Bank", meta: "Launched a new mobile app", size: "News" },
            { name: "Qimma Insurance", meta: "Hiring a vendor manager", size: "Jobs", tag: "This month" },
            { name: "Ufuq Insurance", meta: "Opened online claims", size: "Website" },
          ] },
        },
        {
          label: "Write", title: "One message per role", body: "The security lead, procurement and legal each care about something different, so each gets their own message.",
          prompt: "Write to each about protecting the new app", uses: ["Write"],
          visual: { kind: "message", to: "Saud M•••, Tharwa Bank", subject: "Testing before the next app release",
            body: "Hello Saud, I saw **Tharwa launched its new mobile app** and is **hiring two application security engineers**. We test every release before it goes live and report in Arabic and English. Would 20 minutes next week suit you to see a sample report?" },
        },
        {
          label: "Follow", title: "Follow a long sale", body: "Security, then legal, then procurement. Every conversation keeps its stage, its notes and a next step with a date.",
          prompt: "Show each deal and its next step", uses: ["Follow"],
          visual: { kind: "plan", columns: [
            { title: "Replied", items: ["Ufuq Insurance: send the security file"] },
            { title: "Meeting", items: ["Tharwa Bank: demo on Tuesday"] },
            { title: "Terms", items: ["Qimma Insurance: legal review"] },
          ] },
        },
      ],
    },
    {
      id: "partners", chip: "Open a partnership",
      tryTool: { slug: "similar" },
      sellLabel: "You offer", toLabel: "With",
      title: "Open partnerships with fintech companies",
      sell: "Accounting software to integrate", to: "Payment and fintech companies",
      outcome: "Partners that fit, who owns partnerships at each, and an opening offer.",
      seed: "We make accounting software and want integration partnerships with payment and fintech companies in Saudi Arabia. Find the head of partnerships or commercial director at each and draft an intro message.",
      steps: [
        {
          label: "Map", title: "List the right partners", body: "Start from one partner you would love to have. Intro reads its website and lists the Saudi companies like it.",
          prompt: "Companies like a payments provider in Riyadh", uses: ["Companies like this", "Read a company"],
          visual: { kind: "companies", rows: [
            { name: "Masar Pay", meta: "Online payments, Riyadh", size: "200–500", tag: "Lookalike" },
            { name: "Daftar Finance", meta: "Invoice finance, Riyadh", size: "50–200", tag: "Lookalike" },
            { name: "Jisr Wallet", meta: "Business wallet, Jeddah", size: "50–200" },
          ] },
        },
        {
          label: "Decide", title: "Find who owns partnerships", body: "It may be partnerships, commercial or business development. Intro looks for the person who holds it at each company.",
          prompt: "Head of Partnerships or Commercial Director at each", uses: ["Who holds this role"],
          visual: { kind: "people", rows: [
            { initials: "LS", name: "Lama S•••", role: "Head of Partnerships", org: "Masar Pay", decides: true },
            { initials: "MG", name: "Majed G•••", role: "Commercial Director", org: "Daftar Finance", decides: true },
            { initials: "RA", name: "Rayan A•••", role: "Head of Business Development", org: "Jisr Wallet", decides: true },
          ] },
        },
        {
          label: "Write", title: "Open with what they gain", body: "A partnership message says what both sides get, tied to something the company is doing now.",
          prompt: "Propose an integration and a joint launch", uses: ["Write"],
          visual: { kind: "message", to: "Lama S•••, Masar Pay", subject: "Masar payments inside our invoices",
            body: "Hello Lama, I saw **Masar opened its payment links to developers last month**. Our customers send invoices every day and ask for a way to be paid from them. We could **add Masar as a payment option** and announce it together. Would Wednesday suit you for a first call?" },
        },
        {
          label: "Follow", title: "Keep every talk moving", body: "See which partners replied, what was agreed and who owes the next step.",
          prompt: "Put the partners on a board", uses: ["Follow"],
          visual: { kind: "plan", columns: [
            { title: "Contacted", items: ["Jisr Wallet", "Daftar Finance"] },
            { title: "Meeting", items: ["Masar Pay: Wednesday at 11"] },
            { title: "Next step", items: ["Send the integration outline"] },
          ] },
        },
      ],
    },
    {
      id: "retail", chip: "Supply hotels and retail",
      tryTool: { slug: "places", q: "Hotels in Riyadh" },
      title: "Supply hotels from the map, city by city",
      sell: "Hotel linen and guest supplies", to: "Hotels in Riyadh",
      outcome: "Hotels on a map, who buys at each, and a week of visits.",
      seed: "We supply linen and guest amenities and want to sell to hotels in Riyadh. Find the hotels, the purchasing manager or operations director at each, and draft an intro message.",
      steps: [
        {
          label: "Map", title: "Put them on the map", body: "Intro searches places by kind and city, with each one's rating, phone and website.",
          prompt: "Hotels in Riyadh, rated 4 and above", uses: ["Find places"],
          visual: { kind: "map", city: "Riyadh", pins: [
            { name: "Sahab Hotel", meta: "Al Olaya, rated 4.6", tag: "Three branches", x: 28, y: 30 },
            { name: "Dar Al Nakheel", meta: "Al Malqa, rated 4.5", x: 54, y: 22 },
            { name: "Rawdah Suites", meta: "Al Rawdah, rated 4.3", tag: "New branch", x: 38, y: 64 },
            { name: "Waha Resort", meta: "Diriyah, rated 4.4", x: 72, y: 50 },
          ] },
        },
        {
          label: "Decide", title: "Find who buys", body: "In a chain it is purchasing or operations at the head office. In a single hotel it is often the general manager.",
          prompt: "Who buys supplies at each hotel?", uses: ["Who holds this role", "Read a company"],
          visual: { kind: "people", rows: [
            { initials: "RQ", name: "Reem Q•••", role: "Operations Director", org: "Sahab Hotels", decides: true },
            { initials: "AH", name: "Adel H•••", role: "Purchasing Manager", org: "Dar Al Nakheel", decides: true },
            { initials: "FS", name: "Fahad S•••", role: "General Manager", org: "Rawdah Suites", decides: true },
          ] },
        },
        {
          label: "Write", title: "Write to each buyer", body: "Each message uses what Intro read about the hotel: its branches, its openings and what it says it offers guests.",
          prompt: "Offer a sample set for one floor", uses: ["Write"],
          visual: { kind: "message", to: "Reem Q•••, Sahab Hotels", subject: "A sample set for your new branch",
            body: "Hello Reem, I saw **Sahab is opening a third branch in Riyadh this spring**. We supply linen and guest amenities, **delivered weekly to every branch on one invoice**. Can I send a sample set for one floor before the opening?" },
        },
        {
          label: "Follow", title: "Plan the visits", body: "Group the hotels by area, visit the close ones together, and follow up on the right day.",
          prompt: "Plan visits for next week", uses: ["Follow"],
          visual: { kind: "plan", columns: [
            { title: "Sunday, Al Olaya", items: ["Sahab Hotel: samples"] },
            { title: "Tuesday, Al Malqa", items: ["Dar Al Nakheel: meet Adel"] },
            { title: "Thursday, follow-ups", items: ["Rawdah Suites: price list"] },
          ] },
        },
      ],
    },
    {
      id: "map", chip: "Map a sector",
      tryTool: { slug: "similar" },
      title: "Map logistics companies in Saudi",
      sell: "Fleet tracking software", to: "Logistics and cold-chain companies",
      outcome: "A sector map with lookalikes and who decides at each.",
      seed: "We sell fleet tracking software and want to map logistics and cold-chain companies in Saudi Arabia, with the operations decision makers at each.",
      steps: [
        {
          label: "Map", title: "List the sector", body: "Start from one company you know. Intro reads it and lists the companies like it, with size and city.",
          prompt: "Companies like a cold-chain carrier in Riyadh", uses: ["Companies like this", "Read a company"],
          visual: { kind: "companies", rows: [
            { name: "Barid Cold", meta: "Cold chain · Riyadh", size: "200–500", tag: "Lookalike" },
            { name: "Sahra Freight", meta: "Road freight · Dammam", size: "500–1k", tag: "Lookalike" },
            { name: "Najd Last Mile", meta: "Delivery · Riyadh", size: "50–200" },
            { name: "Red Sea Haulage", meta: "Haulage · Jeddah", size: "1k+", tag: "Hiring drivers" },
          ] },
        },
        {
          label: "Decide", title: "Who runs operations", body: "Intro finds the people who would buy fleet software: operations, fleet and supply chain heads.",
          prompt: "Head of Fleet or Operations at each", uses: ["Who holds this role"],
          visual: { kind: "people", rows: [
            { initials: "AT", name: "Abdullah T•••", role: "VP Operations", org: "Sahra Freight", decides: true },
            { initials: "NK", name: "Nouf K•••", role: "Fleet Manager", org: "Barid Cold", decides: true },
            { initials: "YH", name: "Yousef H•••", role: "COO", org: "Red Sea Haulage", decides: true },
          ] },
        },
        {
          label: "Write", title: "One message, many companies", body: "A message per person, each one using what's new at their company.",
          prompt: "Write to each about fuel and idle time", uses: ["Write", "Enrich a list"],
          visual: { kind: "message", to: "Yousef H••• · Red Sea Haulage", subject: "Idle time across 300 trucks",
            body: "Hi Yousef, I saw **Red Sea Haulage is hiring 40 drivers** for the new port route. Fleets your size usually lose **8–12% of fuel to idling**. We show it per truck, live, in Arabic. Worth 20 minutes next week?" },
        },
        {
          label: "Plan", title: "Work the pipeline", body: "Drag each company from contacted to meeting to won, and see the whole sector in one place.",
          prompt: "Show the pipeline", uses: ["Follow"],
          visual: { kind: "plan", columns: [
            { title: "Mapped · 48", items: ["Najd Last Mile", "+47 more"] },
            { title: "Contacted · 12", items: ["Sahra Freight", "Barid Cold"] },
            { title: "Meeting · 3", items: ["Red Sea Haulage"] },
          ] },
        },
      ],
    },
    {
      id: "hiring", chip: "Reach hiring managers",
      tryTool: { slug: "people", q: "Head of Talent Acquisition" },
      title: "Sell recruitment or training to companies that are hiring",
      sell: "Recruitment and training", to: "Companies with open jobs",
      outcome: "Who is hiring, who runs hiring there, and a message about the actual jobs.",
      seed: "We offer recruitment and training services and want to reach large Saudi companies that are hiring now. Find the head of talent acquisition or HR director at each and draft an intro message.",
      steps: [
        {
          label: "Map", title: "Start with who is hiring", body: "Open jobs show where a team is growing. Intro lists the companies and the roles they have open.",
          prompt: "Large companies hiring engineers now", uses: ["Ready lists"],
          visual: { kind: "companies", rows: [
            { name: "Bunyan Contracting", meta: "Site engineers, Jeddah", size: "24 jobs", tag: "Hiring" },
            { name: "Ufuq Telecom", meta: "Network engineers, Riyadh", size: "17 jobs", tag: "Hiring" },
            { name: "Waha Hospitals", meta: "Nurses, Khobar", size: "31 jobs", tag: "Hiring" },
          ] },
        },
        {
          label: "Decide", title: "Find who runs hiring", body: "Talent acquisition, HR or the head of the team that is growing.",
          prompt: "Head of Talent Acquisition or HR Director at each", uses: ["Who holds this role"],
          visual: { kind: "people", rows: [
            { initials: "AZ", name: "Abeer Z•••", role: "Head of Talent Acquisition", org: "Bunyan Contracting", decides: true },
            { initials: "TM", name: "Turki M•••", role: "HR Director", org: "Ufuq Telecom", decides: true },
            { initials: "MS", name: "Maha S•••", role: "Training Manager", org: "Waha Hospitals" },
          ] },
        },
        {
          label: "Write", title: "Write about the real jobs", body: "Name the jobs they have open, and say how you help fill them.",
          prompt: "Offer a shortlist for the open engineering jobs", uses: ["Write"],
          visual: { kind: "message", to: "Abeer Z•••, Bunyan Contracting", subject: "Your 24 open engineering jobs",
            body: "Hello Abeer, I saw **24 site engineer jobs open at Bunyan**, most of them in Jeddah. We can send **a first shortlist of eight engineers within ten days**, already interviewed. Would a short call on Monday suit you?" },
        },
        {
          label: "Follow", title: "Come back at the right time", body: "Keep a note of what each company needs and a date to return, so the next opening starts with you.",
          prompt: "Remind me when it is time to follow up", uses: ["Follow"],
          visual: { kind: "plan", columns: [
            { title: "Contacted", items: ["Ufuq Telecom", "Waha Hospitals"] },
            { title: "Meeting", items: ["Bunyan: Monday at 10"] },
            { title: "Later", items: ["Back to Waha in March"] },
          ] },
        },
      ],
    },
    {
      id: "person", chip: "Prepare for a meeting",
      tryTool: { slug: "people", q: "CFO retail" },
      sellLabel: "Goal", toLabel: "With",
      title: "Prepare for a meeting with a CFO",
      sell: "A first meeting that goes well", to: "A CFO at a retail group",
      outcome: "Their path, their company's news, and what to open with.",
      seed: "I have a meeting with the CFO of a Saudi retail group. Research them and their company and give me talking points and an intro message.",
      steps: [
        {
          label: "Read", title: "Read the person", body: "Every role with dates, where they studied, and what they talk about in public.",
          prompt: "Read the CFO of a Riyadh retail group", uses: ["Who holds this role"],
          visual: { kind: "profile", name: "Hind R•••", headline: "CFO · Retail group, Riyadh", timeline: [
            { when: "2023–now", what: "CFO, retail group (180 stores)" },
            { when: "2018–23", what: "Finance Director, FMCG distributor" },
            { when: "2012–18", what: "Audit, Big Four, Riyadh" },
          ], points: [] },
        },
        {
          label: "News", title: "Read the company", body: "What it does, its size and what changed lately: openings, hires, results.",
          prompt: "What's new at the company?", uses: ["Read a company"],
          visual: { kind: "companies", rows: [
            { name: "Opened 22 stores", meta: "Q3 · Eastern Province", size: "News" },
            { name: "Hiring: Head of FP&A", meta: "Posted 2 weeks ago", size: "Jobs" },
            { name: "New ERP rollout", meta: "Mentioned in results", size: "Signal" },
          ] },
        },
        {
          label: "Prep", title: "Get talking points", body: "Three things to open with, tied to what they care about now.",
          prompt: "Give me three openers", uses: ["Read a company"],
          visual: { kind: "profile", name: "Talking points", headline: "For Hind R••• · Tuesday 10am", timeline: [], points: [
            "22 new stores in a quarter: how is cash per store tracked?",
            "They're hiring FP&A: the team is growing, so tools are open",
            "ERP rollout: ask what it doesn't cover yet",
          ] },
        },
        {
          label: "Write", title: "Send the intro", body: "A short note before the meeting, so it starts warm.",
          prompt: "Write a note to confirm the meeting", uses: ["Write"],
          visual: { kind: "message", to: "Hind R•••", subject: "Tuesday, and your 22 new stores",
            body: "Hi Hind, looking forward to Tuesday. With **22 stores opened last quarter** and **the ERP rollout under way**, I'll bring one page on how other retail groups see cash per store weekly. Anything you'd like me to cover?" },
        },
      ],
    },
    {
      id: "plan", chip: "Build a go-to-market plan",
      tryTool: { slug: "gtm" },
      title: "Build a go-to-market plan from your website",
      sell: "Restaurant POS", to: "Whoever buys from you, found by Intro",
      outcome: "Your segments, target companies, channels and first messages.",
      seed: "Build a go-to-market plan for our restaurant POS in Saudi: segments, target companies, decision makers, channels and first messages.",
      steps: [
        {
          label: "Read", title: "Read your website", body: "Intro reads what you sell and who it's for, and splits the market into segments.",
          prompt: "yourpos.sa", uses: ["Go-to-market plan"],
          visual: { kind: "companies", rows: [
            { name: "Single-branch restaurants", meta: "Fast to sign, low ticket", size: "Segment 1" },
            { name: "Restaurant groups (5+ branches)", meta: "Slower, bigger deals", size: "Segment 2" },
            { name: "Cloud kitchens", meta: "Need delivery apps linked", size: "Segment 3" },
          ] },
        },
        {
          label: "Target", title: "Name the companies", body: "Real companies in each segment, and the person who decides at each.",
          prompt: "Top targets in segment 2", uses: ["Companies like this", "Who holds this role"],
          visual: { kind: "people", rows: [
            { initials: "BG", name: "Bader G•••", role: "Head of IT", org: "Grill group · 14 branches", decides: true },
            { initials: "DM", name: "Dana M•••", role: "COO", org: "Burger group · 9 branches", decides: true },
            { initials: "TA", name: "Turki A•••", role: "Founder", org: "Mandi chain · 6 branches", decides: true },
          ] },
        },
        {
          label: "Plan", title: "Plan the channels", body: "What to do each week: who to message, what to post, where to show up.",
          prompt: "A 4-week plan", uses: ["Go-to-market plan"],
          visual: { kind: "plan", columns: [
            { title: "Week 1", items: ["Message 20 groups", "Post: a customer case"] },
            { title: "Week 2", items: ["Follow-ups", "Food expo booth list"] },
            { title: "Week 3–4", items: ["Demos", "Referral offer for customers"] },
          ] },
        },
        {
          label: "Write", title: "First messages", body: "Ready to send, one per decision maker, in Arabic or English.",
          prompt: "Write to the restaurant groups", uses: ["Write"],
          visual: { kind: "message", to: "Dana M••• · Burger group", subject: "9 branches, one screen",
            body: "Hi Dana, with **9 branches and 2 opening in Khobar**, closing the day across all of them gets heavy. Our POS shows **every branch's sales and stock on one screen**, linked to the delivery apps. Can I show you in 15 minutes?" },
        },
      ],
    },
  ],
  ar: [
    {
      id: "enterprise", chip: "البيع للشركات الكبيرة",
      tryTool: { slug: "people", q: "مدير الأمن السيبراني" },
      title: "بِع حلًّا أمنيًا للبنوك وشركات التأمين",
      sell: "برمجيات أمن سيبراني", to: "البنوك وشركات التأمين",
      outcome: "الشركات، وكل من له رأي في الشراء، ورسالة لكل واحد منهم",
      seed: "نبيع برمجيات أمن سيبراني ونريد الوصول إلى البنوك وشركات التأمين الكبيرة في السعودية. ابحث عن مدير الأمن السيبراني والمدير التقني ومدير المشتريات في كل شركة، واكتب رسالة تعريف.",
      steps: [
        {
          label: "القرار", title: "اعرف كل من له رأي", body: "الشركة الكبيرة نادرًا ما تشتري بقرار شخص واحد. انترو يجد صاحب المشكلة، ومن يعتمد الميزانية، ومن يدير الشراء.",
          prompt: "مدراء الأمن السيبراني والتقنية والمشتريات في البنوك السعودية", uses: ["من يشغل هذا المنصب"],
          visual: { kind: "people", rows: [
            { initials: "سم", name: "سعود م•••", role: "مدير الأمن السيبراني", org: "بنك ثروة", decides: true },
            { initials: "هر", name: "هند ر•••", role: "مديرة الشؤون القانونية", org: "بنك ثروة" },
            { initials: "نع", name: "نورة ع•••", role: "مديرة المشتريات", org: "قمة للتأمين", decides: true },
            { initials: "بخ", name: "بندر خ•••", role: "المدير التقني", org: "قمة للتأمين" },
          ] },
        },
        {
          label: "القراءة", title: "جِد سببًا للاتصال", body: "من موقع كل شركة وأخبارها ووظائفها المفتوحة: ما الذي تغيّر، ولماذا يهمّ ما تبيعه.",
          prompt: "ما الذي تغيّر في كل شركة هذا الربع؟", uses: ["اقرأ شركة"],
          visual: { kind: "companies", rows: [
            { name: "بنك ثروة", meta: "أطلق تطبيقًا جديدًا للجوال", size: "خبر" },
            { name: "قمة للتأمين", meta: "توظّف مدير موردين", size: "وظائف", tag: "هذا الشهر" },
            { name: "أفق للتأمين", meta: "بدأت استقبال المطالبات إلكترونيًا", size: "الموقع" },
          ] },
        },
        {
          label: "الرسالة", title: "رسالة تناسب كل منصب", body: "ما يهمّ مدير الأمن يختلف عمّا يهمّ المشتريات والقانونية، فلكل منهم رسالته.",
          prompt: "اكتب لكل منهم عن حماية التطبيق الجديد", uses: ["الرسالة"],
          visual: { kind: "message", to: "سعود م•••، بنك ثروة", subject: "فحص التطبيق قبل الإصدار القادم",
            body: "السلام عليكم أستاذ سعود، رأيت أن **بنك ثروة أطلق تطبيقه الجديد** وأنكم **توظّفون مهندسَين لأمن التطبيقات**. نفحص كل إصدار قبل نشره ونسلّم التقرير بالعربي والإنجليزي. هل تناسبكم 20 دقيقة الأسبوع القادم لنعرض نموذجًا من التقرير؟" },
        },
        {
          label: "المتابعة", title: "تابع الصفقة الطويلة", body: "الأمن ثم القانونية ثم المشتريات. لكل محادثة مرحلتها وملاحظاتها وخطوة تالية بتاريخها.",
          prompt: "اعرض كل صفقة وخطوتها التالية", uses: ["المتابعة"],
          visual: { kind: "plan", columns: [
            { title: "ردّوا", items: ["أفق للتأمين: إرسال ملف الأمن"] },
            { title: "اجتماع", items: ["بنك ثروة: العرض يوم الثلاثاء"] },
            { title: "الشروط", items: ["قمة للتأمين: مراجعة القانونية"] },
          ] },
        },
      ],
    },
    {
      id: "partners", chip: "افتح شراكة",
      tryTool: { slug: "similar" },
      sellLabel: "تعرض", toLabel: "مع",
      title: "افتح شراكات مع شركات التقنية المالية",
      sell: "نظام محاسبة جاهز للتكامل", to: "شركات المدفوعات والتقنية المالية",
      outcome: "شركاء مناسبون، ومن يدير الشراكات في كل شركة، وعرض تبدأ به",
      seed: "لدينا نظام محاسبة ونريد شراكات تكامل مع شركات المدفوعات والتقنية المالية في السعودية. ابحث عن مدير الشراكات أو المدير التجاري في كل شركة، واكتب رسالة تعريف.",
      steps: [
        {
          label: "الخريطة", title: "حدّد الشركاء المناسبين", body: "ابدأ من شريك تتمنّاه. انترو يقرأ موقعه ويعرض الشركات السعودية التي تشبهه.",
          prompt: "شركات تشبه مزوّد مدفوعات في الرياض", uses: ["شركات تشبهها", "اقرأ شركة"],
          visual: { kind: "companies", rows: [
            { name: "مسار للمدفوعات", meta: "مدفوعات إلكترونية، الرياض", size: "200–500", tag: "شبيهة" },
            { name: "دفتر للتمويل", meta: "تمويل الفواتير، الرياض", size: "50–200", tag: "شبيهة" },
            { name: "محفظة جسر", meta: "محفظة أعمال، جدة", size: "50–200" },
          ] },
        },
        {
          label: "القرار", title: "اعرف من يدير الشراكات", body: "قد يكون مدير الشراكات أو المدير التجاري أو تطوير الأعمال. انترو يبحث عمّن يتولاها في كل شركة.",
          prompt: "مدير الشراكات أو المدير التجاري في كل شركة", uses: ["من يشغل هذا المنصب"],
          visual: { kind: "people", rows: [
            { initials: "لش", name: "لمى ش•••", role: "مديرة الشراكات", org: "مسار للمدفوعات", decides: true },
            { initials: "مغ", name: "ماجد غ•••", role: "المدير التجاري", org: "دفتر للتمويل", decides: true },
            { initials: "رع", name: "ريان ع•••", role: "مدير تطوير الأعمال", org: "محفظة جسر", decides: true },
          ] },
        },
        {
          label: "الرسالة", title: "ابدأ بما يكسبونه", body: "رسالة الشراكة توضّح ما يكسبه الطرفان، وتربطه بشيء تعمل عليه الشركة الآن.",
          prompt: "اقترح تكاملًا وإطلاقًا مشتركًا", uses: ["الرسالة"],
          visual: { kind: "message", to: "لمى ش•••، مسار للمدفوعات", subject: "مدفوعات مسار داخل فواتيرنا",
            body: "السلام عليكم أستاذة لمى، رأيت أن **مسار أتاحت روابط الدفع للمطوّرين الشهر الماضي**. عملاؤنا يرسلون الفواتير كل يوم ويطلبون طريقة للسداد منها. يمكننا **إضافة مسار كخيار دفع** والإعلان عنه معًا. هل يناسبكم الأربعاء لمكالمة أولى؟" },
        },
        {
          label: "المتابعة", title: "حافظ على تقدّم كل محادثة", body: "اعرف من ردّ، وعلى ماذا اتفقتم، ومن عليه الخطوة التالية.",
          prompt: "ضع الشركاء في لوحة", uses: ["المتابعة"],
          visual: { kind: "plan", columns: [
            { title: "تم التواصل", items: ["محفظة جسر", "دفتر للتمويل"] },
            { title: "اجتماع", items: ["مسار: الأربعاء الساعة 11"] },
            { title: "الخطوة التالية", items: ["إرسال تصوّر التكامل"] },
          ] },
        },
      ],
    },
    {
      id: "retail", chip: "التوريد للفنادق والتجزئة",
      tryTool: { slug: "places", q: "فنادق في الرياض" },
      title: "ورّد للفنادق من الخريطة، مدينة بعد مدينة",
      sell: "مفروشات ومستلزمات فندقية", to: "فنادق الرياض",
      outcome: "الفنادق على الخريطة، ومن يشتري في كل فندق، وأسبوع من الزيارات",
      seed: "نورّد المفروشات ومستلزمات الضيوف ونريد البيع لفنادق الرياض. ابحث عن الفنادق، ومدير المشتريات أو مدير العمليات في كل فندق، واكتب رسالة تعريف.",
      steps: [
        {
          label: "الخريطة", title: "ضعها على الخريطة", body: "يبحث انترو في الأماكن حسب النوع والمدينة، مع تقييم كل مكان ورقمه وموقعه.",
          prompt: "فنادق في الرياض، تقييم 4 وأعلى", uses: ["ابحث عن الأماكن"],
          visual: { kind: "map", city: "الرياض", pins: [
            { name: "فندق سحاب", meta: "العليا، تقييم 4.6", tag: "ثلاثة فروع", x: 28, y: 30 },
            { name: "دار النخيل", meta: "الملقا، تقييم 4.5", x: 54, y: 22 },
            { name: "أجنحة الروضة", meta: "الروضة، تقييم 4.3", tag: "فرع جديد", x: 38, y: 64 },
            { name: "منتجع واحة", meta: "الدرعية، تقييم 4.4", x: 72, y: 50 },
          ] },
        },
        {
          label: "القرار", title: "اعرف من يشتري", body: "في السلسلة تشتري إدارة المشتريات أو العمليات في المركز الرئيسي. وفي الفندق الواحد يقرّر المدير العام غالبًا.",
          prompt: "من يشتري المستلزمات في كل فندق؟", uses: ["من يشغل هذا المنصب", "اقرأ شركة"],
          visual: { kind: "people", rows: [
            { initials: "رق", name: "ريم ق•••", role: "مديرة العمليات", org: "فنادق سحاب", decides: true },
            { initials: "عح", name: "عادل ح•••", role: "مدير المشتريات", org: "دار النخيل", decides: true },
            { initials: "فس", name: "فهد س•••", role: "المدير العام", org: "أجنحة الروضة", decides: true },
          ] },
        },
        {
          label: "الرسالة", title: "اكتب لكل مشترٍ", body: "كل رسالة تستند إلى ما قرأه انترو عن الفندق: فروعه وافتتاحاته وما يقدّمه لضيوفه.",
          prompt: "اعرض عيّنات لطابق واحد", uses: ["الرسالة"],
          visual: { kind: "message", to: "ريم ق•••، فنادق سحاب", subject: "عيّنات لفرعكم الجديد",
            body: "السلام عليكم أستاذة ريم، رأيت أن **سحاب تفتتح فرعها الثالث في الرياض هذا الربيع**. نورّد المفروشات ومستلزمات الضيوف، **بتوصيل أسبوعي لكل الفروع وفاتورة واحدة**. هل أرسل لكم عيّنات لطابق كامل قبل الافتتاح؟" },
        },
        {
          label: "المتابعة", title: "خطّط الزيارات", body: "اجمع الفنادق حسب الحي، وزر القريبة من بعضها معًا، وتابع في اليوم المناسب.",
          prompt: "خطّط زيارات الأسبوع القادم", uses: ["المتابعة"],
          visual: { kind: "plan", columns: [
            { title: "الأحد، العليا", items: ["فندق سحاب: عيّنات"] },
            { title: "الثلاثاء، الملقا", items: ["دار النخيل: لقاء عادل"] },
            { title: "الخميس، متابعات", items: ["أجنحة الروضة: قائمة الأسعار"] },
          ] },
        },
      ],
    },
    {
      id: "map", chip: "ارسم خريطة قطاع",
      tryTool: { slug: "similar" },
      title: "خريطة شركات الخدمات اللوجستية في السعودية",
      sell: "نظام تتبّع أساطيل", to: "شركات النقل وسلاسل التبريد",
      outcome: "خريطة القطاع مع الشركات الشبيهة وصاحب القرار في كل شركة",
      seed: "نبيع نظام تتبّع أساطيل ونريد خريطة لشركات الخدمات اللوجستية وسلاسل التبريد في السعودية، مع أصحاب القرار في العمليات.",
      steps: [
        {
          label: "خريطة", title: "ارسم القطاع", body: "ابدأ من شركة تعرفها. انترو يقرأها ويعرض الشركات الشبيهة، بحجمها ومدينتها.",
          prompt: "شركات تشبه شركة تبريد في الرياض", uses: ["شركات تشبهها", "اقرأ شركة"],
          visual: { kind: "companies", rows: [
            { name: "بريد للتبريد", meta: "سلاسل تبريد · الرياض", size: "200–500", tag: "شبيهة" },
            { name: "صحراء للشحن", meta: "شحن بري · الدمام", size: "500–1000", tag: "شبيهة" },
            { name: "نجد للتوصيل", meta: "توصيل · الرياض", size: "50–200" },
            { name: "البحر الأحمر للنقل", meta: "نقل ثقيل · جدة", size: "+1000", tag: "توظّف سائقين" },
          ] },
        },
        {
          label: "القرار", title: "من يدير العمليات", body: "انترو يبحث عمّن يشتري نظام الأساطيل: رؤساء العمليات والأسطول وسلاسل الإمداد.",
          prompt: "رئيس الأسطول أو العمليات في كل شركة", uses: ["من يشغل هذا المنصب"],
          visual: { kind: "people", rows: [
            { initials: "عت", name: "عبدالله ت•••", role: "نائب الرئيس للعمليات", org: "صحراء للشحن", decides: true },
            { initials: "نك", name: "نوف ك•••", role: "مديرة الأسطول", org: "بريد للتبريد", decides: true },
            { initials: "يح", name: "يوسف ح•••", role: "الرئيس التنفيذي للعمليات", org: "البحر الأحمر للنقل", decides: true },
          ] },
        },
        {
          label: "الرسالة", title: "رسالة لكل شركة", body: "رسالة لكل شخص، وفي كل واحدة الجديد في شركته.",
          prompt: "اكتب لهم عن الوقود ووقت التوقّف", uses: ["الرسالة", "إثراء القائمة"],
          visual: { kind: "message", to: "يوسف ح••• · البحر الأحمر للنقل", subject: "وقت التوقّف في 300 شاحنة",
            body: "السلام عليكم أستاذ يوسف، رأيت أن **البحر الأحمر للنقل توظّف 40 سائقًا** لخط الميناء الجديد. الأساطيل بحجمكم تخسر عادة **8–12% من الوقود والمحرّك يعمل وهي واقفة**. نعرض لكم ذلك لكل شاحنة، مباشرة وبالعربي. هل تناسبكم 20 دقيقة الأسبوع القادم؟" },
        },
        {
          label: "المتابعة", title: "تابع المسار", body: "انقل كل شركة من التواصل إلى الاجتماع إلى الإغلاق، وشاهد القطاع كله في مكان واحد.",
          prompt: "اعرض المسار", uses: ["المتابعة"],
          visual: { kind: "plan", columns: [
            { title: "في الخريطة · 48", items: ["نجد للتوصيل", "+47 غيرها"] },
            { title: "تم التواصل · 12", items: ["صحراء للشحن", "بريد للتبريد"] },
            { title: "اجتماع · 3", items: ["البحر الأحمر للنقل"] },
          ] },
        },
      ],
    },
    {
      id: "hiring", chip: "الوصول لمدراء التوظيف",
      tryTool: { slug: "people", q: "مدير التوظيف" },
      title: "بِع خدمات التوظيف والتدريب لشركات توظّف الآن",
      sell: "توظيف وتدريب", to: "شركات لديها وظائف مفتوحة",
      outcome: "من يوظّف الآن، ومن يدير التوظيف، ورسالة عن الوظائف نفسها",
      seed: "نقدّم خدمات التوظيف والتدريب ونريد الوصول إلى شركات سعودية كبيرة توظّف الآن. ابحث عن مدير التوظيف أو مدير الموارد البشرية في كل شركة، واكتب رسالة تعريف.",
      steps: [
        {
          label: "الخريطة", title: "ابدأ بمن يوظّف", body: "الوظائف المفتوحة تدلّك على الفرق التي تكبر. انترو يعرض الشركات والوظائف المفتوحة فيها.",
          prompt: "شركات كبيرة توظّف مهندسين الآن", uses: ["القوائم الجاهزة"],
          visual: { kind: "companies", rows: [
            { name: "بنيان للمقاولات", meta: "مهندسو مواقع، جدة", size: "24 وظيفة", tag: "توظّف" },
            { name: "أفق للاتصالات", meta: "مهندسو شبكات، الرياض", size: "17 وظيفة", tag: "توظّف" },
            { name: "مستشفيات واحة", meta: "تمريض، الخبر", size: "31 وظيفة", tag: "توظّف" },
          ] },
        },
        {
          label: "القرار", title: "اعرف من يدير التوظيف", body: "مدير التوظيف، أو الموارد البشرية، أو رئيس الفريق الذي يكبر.",
          prompt: "مدير التوظيف أو مدير الموارد البشرية في كل شركة", uses: ["من يشغل هذا المنصب"],
          visual: { kind: "people", rows: [
            { initials: "عز", name: "عبير ز•••", role: "مديرة التوظيف", org: "بنيان للمقاولات", decides: true },
            { initials: "تم", name: "تركي م•••", role: "مدير الموارد البشرية", org: "أفق للاتصالات", decides: true },
            { initials: "مس", name: "مها س•••", role: "مديرة التدريب", org: "مستشفيات واحة" },
          ] },
        },
        {
          label: "الرسالة", title: "اكتب عن وظائفهم", body: "اذكر الوظائف المفتوحة لديهم، وكيف تساعدهم على شغلها.",
          prompt: "اعرض ترشيحات للوظائف الهندسية المفتوحة", uses: ["الرسالة"],
          visual: { kind: "message", to: "عبير ز•••، بنيان للمقاولات", subject: "وظائفكم الهندسية الـ24",
            body: "السلام عليكم أستاذة عبير، رأيت **24 وظيفة مهندس موقع مفتوحة في بنيان**، أغلبها في جدة. يمكننا إرسال **قائمة أولى بثمانية مهندسين خلال عشرة أيام** بعد مقابلتهم. هل تناسبكم مكالمة قصيرة يوم الإثنين؟" },
        },
        {
          label: "المتابعة", title: "ارجع في الوقت المناسب", body: "سجّل ما تحتاجه كل شركة وموعد العودة إليها، لتكون أول من يكلّمها عند الوظيفة القادمة.",
          prompt: "ذكّرني عندما يحين وقت المتابعة", uses: ["المتابعة"],
          visual: { kind: "plan", columns: [
            { title: "تم التواصل", items: ["أفق للاتصالات", "مستشفيات واحة"] },
            { title: "اجتماع", items: ["بنيان: الإثنين الساعة 10"] },
            { title: "لاحقًا", items: ["العودة إلى واحة في مارس"] },
          ] },
        },
      ],
    },
    {
      id: "person", chip: "استعد لاجتماع",
      tryTool: { slug: "people", q: "المدير المالي تجزئة" },
      sellLabel: "الهدف", toLabel: "مع",
      title: "استعد لاجتماع مع مدير مالي",
      sell: "اجتماع أول ناجح", to: "مديرة مالية في مجموعة تجزئة",
      outcome: "مسيرتها، وأخبار شركتها، وبماذا تبدأ",
      seed: "لدي اجتماع مع المدير المالي لمجموعة تجزئة سعودية. ابحث عنه وعن شركته وأعطني نقاط حديث ورسالة تعريف.",
      steps: [
        {
          label: "اقرأ", title: "اقرأ الشخص", body: "كل منصب بتاريخه، وأين درس، وما يتحدّث عنه علنًا.",
          prompt: "المدير المالي لمجموعة تجزئة في الرياض", uses: ["من يشغل هذا المنصب"],
          visual: { kind: "profile", name: "هند ر•••", headline: "المديرة المالية · مجموعة تجزئة، الرياض", timeline: [
            { when: "2023–الآن", what: "مديرة مالية، مجموعة تجزئة (180 فرعًا)" },
            { when: "2018–23", what: "مديرة المالية، موزّع سلع استهلاكية" },
            { when: "2012–18", what: "تدقيق، إحدى الأربع الكبار، الرياض" },
          ], points: [] },
        },
        {
          label: "الأخبار", title: "اقرأ الشركة", body: "ماذا تفعل، وحجمها، وما تغيّر مؤخرًا: افتتاحات، توظيف، نتائج.",
          prompt: "ما الجديد في الشركة؟", uses: ["اقرأ شركة"],
          visual: { kind: "companies", rows: [
            { name: "افتتحت 22 فرعًا", meta: "الربع الثالث · الشرقية", size: "خبر" },
            { name: "توظّف: رئيس التخطيط المالي", meta: "قبل أسبوعين", size: "وظائف" },
            { name: "تطبيق نظام ERP جديد", meta: "مذكور في النتائج", size: "إشارة" },
          ] },
        },
        {
          label: "التحضير", title: "نقاط الحديث", body: "ثلاث نقاط تبدأ بها، مرتبطة بما يهمّها الآن.",
          prompt: "أعطني ثلاث بدايات", uses: ["اقرأ شركة"],
          visual: { kind: "profile", name: "نقاط الحديث", headline: "لهند ر••• · الثلاثاء 10ص", timeline: [], points: [
            "22 فرعًا جديدًا في ربع واحد: كيف يتابعون النقد لكل فرع؟",
            "يوظّفون في التخطيط المالي: الفريق يكبر والأدوات مفتوحة",
            "تطبيق ERP: اسأل عمّا لا يغطيه حتى الآن",
          ] },
        },
        {
          label: "الرسالة", title: "أرسل التعريف", body: "رسالة قصيرة قبل الاجتماع، ليبدأ بودّ.",
          prompt: "اكتب رسالة تأكيد للاجتماع", uses: ["الرسالة"],
          visual: { kind: "message", to: "هند ر•••", subject: "الثلاثاء، وفروعكم الـ22 الجديدة",
            body: "السلام عليكم أستاذة هند، يسعدني لقاؤكم يوم الثلاثاء. مع **22 فرعًا افتُتحت الربع الماضي** و**تطبيق نظام ERP الجاري**، سأحضر صفحة واحدة عن متابعة مجموعات التجزئة للنقد في كل فرع أسبوعيًا. هل من موضوع ترغبون أن أضيفه؟" },
        },
      ],
    },
    {
      id: "plan", chip: "ابنِ خطة دخول السوق",
      tryTool: { slug: "gtm" },
      title: "ابنِ خطة دخول السوق من موقعك",
      sell: "نظام نقاط بيع للمطاعم", to: "من يشتري منك، ويجدهم انترو",
      outcome: "شرائحك، والشركات المستهدفة، والقنوات، وأول الرسائل",
      seed: "ابنِ خطة دخول السوق لنظام نقاط البيع للمطاعم في السعودية: الشرائح، والشركات المستهدفة، وأصحاب القرار، والقنوات، وأول الرسائل.",
      steps: [
        {
          label: "اقرأ", title: "يقرأ موقعك", body: "انترو يقرأ ماذا تبيع ولمن، ويقسم السوق إلى شرائح.",
          prompt: "yourpos.sa", uses: ["خطة دخول السوق"],
          visual: { kind: "companies", rows: [
            { name: "مطاعم بفرع واحد", meta: "توقيع سريع، قيمة أقل", size: "شريحة 1" },
            { name: "مجموعات المطاعم (5 فروع فأكثر)", meta: "أبطأ، صفقات أكبر", size: "شريحة 2" },
            { name: "المطابخ السحابية", meta: "تحتاج ربط تطبيقات التوصيل", size: "شريحة 3" },
          ] },
        },
        {
          label: "الأهداف", title: "سمّ الشركات", body: "شركات حقيقية في كل شريحة، ومن يقرّر في كل شركة.",
          prompt: "أهم الأهداف في الشريحة 2", uses: ["شركات تشبهها", "من يشغل هذا المنصب"],
          visual: { kind: "people", rows: [
            { initials: "بغ", name: "بدر غ•••", role: "رئيس التقنية", org: "مجموعة مشويات · 14 فرعًا", decides: true },
            { initials: "دم", name: "دانة م•••", role: "الرئيسة التنفيذية للعمليات", org: "مجموعة برجر · 9 فروع", decides: true },
            { initials: "تع", name: "تركي ع•••", role: "المؤسس", org: "سلسلة مندي · 6 فروع", decides: true },
          ] },
        },
        {
          label: "الخطة", title: "خطّط القنوات", body: "ماذا تفعل كل أسبوع: من تراسل، وماذا تنشر، وأين تحضر.",
          prompt: "خطة 4 أسابيع", uses: ["خطة دخول السوق"],
          visual: { kind: "plan", columns: [
            { title: "الأسبوع 1", items: ["راسل 20 مجموعة", "انشر: قصة عميل"] },
            { title: "الأسبوع 2", items: ["متابعات", "قائمة أجنحة معرض الأغذية"] },
            { title: "الأسبوع 3–4", items: ["عروض تجريبية", "عرض إحالة للعملاء"] },
          ] },
        },
        {
          label: "الرسالة", title: "أول الرسائل", body: "جاهزة للإرسال، واحدة لكل صاحب قرار، بالعربي أو الإنجليزي.",
          prompt: "اكتب لمجموعات المطاعم", uses: ["الرسالة"],
          visual: { kind: "message", to: "دانة م••• · مجموعة برجر", subject: "9 فروع، شاشة واحدة",
            body: "السلام عليكم أستاذة دانة، مع **9 فروع وفرعين قادمين في الخبر**، يصبح إغلاق اليوم في كل الفروع مرهقًا. نظامنا يعرض **مبيعات كل فرع ومخزونه في شاشة واحدة**، ويرتبط بتطبيقات التوصيل. هل أعرضه عليكم في 15 دقيقة؟" },
        },
      ],
    },
  ],
};
