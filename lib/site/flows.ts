import type { ToolLang } from "./tools";

/**
 * Whole flows on the front door (/ and /ar): a goal someone comes with
 * ("sell beans to cafés"), played out as the steps Intro runs for it, each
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
    eyebrow: "See it run",
    heading: "Pick a goal. Watch the whole flow.",
    sub: "From finding the places and people to the message you send and the plan you follow. Every flow below is something Intro can run for you.",
    sellLabel: "You sell", toLabel: "To", uses: "Intro uses", ask: "You ask",
    example: "Example run · sample names", cta: "Run this flow", step: "Step",
    tools: "Or run one step on its own", toolsSub: "Each tool is one step from the flows above. Free, no account.",
    tryStep: "Try step 1 free", whole: "Run the whole flow", tryHint: "Runs here, no account",
    decides: "Decides", pause: "Pause", play: "Play",
    msgTo: "To", msgSubject: "Subject", send: "Send",
  },
  ar: {
    eyebrow: "شوفها تشتغل",
    heading: "اختر هدفك، وشوف المسار كامل.",
    sub: "من إيجاد الأماكن والناس، إلى الرسالة اللي ترسلها والخطة اللي تمشي عليها. كل مسار تحت يقدر انترو يشغّله لك.",
    sellLabel: "تبيع", toLabel: "لمين", uses: "يستخدم انترو", ask: "تطلب",
    example: "تشغيل تجريبي · أسماء للتوضيح", cta: "شغّل هالمسار", step: "خطوة",
    tools: "أو شغّل خطوة وحدة لحالها", toolsSub: "كل أداة خطوة من المسارات فوق. مجانية وبدون حساب.",
    tryStep: "جرّب الخطوة الأولى مجانًا", whole: "شغّل المسار كامل", tryHint: "تشتغل هنا، بدون حساب",
    decides: "صاحب القرار", pause: "إيقاف", play: "تشغيل",
    msgTo: "إلى", msgSubject: "الموضوع", send: "أرسل",
  },
} as const;

export type FlowsPageCopy = (typeof FLOWS_PAGE)[ToolLang];

export const FLOWS: Record<ToolLang, Flow[]> = {
  en: [
    {
      id: "beans", chip: "Sell coffee beans to cafés",
      tryTool: { slug: "places", q: "Specialty coffee in north Riyadh" },
      title: "Sell specialty beans to cafés in Riyadh",
      sell: "Specialty coffee beans", to: "Independent cafés, Riyadh",
      outcome: "A route of cafés, who to ask for, and a message for each.",
      seed: "We roast specialty coffee beans and want to supply independent cafés in Riyadh. Find the cafés, the owner or head barista at each, and draft an intro message.",
      steps: [
        {
          label: "Map", title: "Map the cafés", body: "Intro searches places by area and type, then keeps the independents with good ratings and drops the big chains.",
          prompt: "Independent specialty cafés in north Riyadh, rated 4.3+", uses: ["Find places", "Reviews"],
          visual: { kind: "map", city: "North Riyadh", pins: [
            { name: "Halfmoon Roastery", meta: "Al Yasmin · 4.7 · 1.2k reviews", tag: "Roasts in-house", x: 28, y: 30 },
            { name: "Sard Coffee", meta: "Al Malqa · 4.6 · 860 reviews", tag: "Buys beans", x: 52, y: 22 },
            { name: "Nakhla Corner", meta: "Hittin · 4.5 · 410 reviews", tag: "Buys beans", x: 36, y: 62 },
            { name: "Oud & Bean", meta: "Al Narjis · 4.4 · 290 reviews", tag: "Few reviews", x: 72, y: 48 },
          ] },
        },
        {
          label: "Decide", title: "Find who decides", body: "For each café: the owner, the head barista or whoever buys the beans, from public profiles and the café's own pages.",
          prompt: "Who buys the beans at each café?", uses: ["Who holds this role", "Read a company"],
          visual: { kind: "people", rows: [
            { initials: "FA", name: "Faisal A•••", role: "Owner", org: "Sard Coffee", decides: true },
            { initials: "RM", name: "Reem M•••", role: "Head barista", org: "Sard Coffee" },
            { initials: "KS", name: "Khalid S•••", role: "Co-founder", org: "Nakhla Corner", decides: true },
            { initials: "LH", name: "Lama H•••", role: "Operations", org: "Oud & Bean", decides: true },
          ] },
        },
        {
          label: "Write", title: "Prepare the message", body: "One message per café, written from what Intro read about it: what they serve, what's new, and a reason to say yes.",
          prompt: "Write a short intro offering a free tasting", uses: ["Outreach Studio"],
          visual: { kind: "message", to: "Faisal A••• · Sard Coffee", subject: "A tasting for Sard's V60 bar",
            body: "Hi Faisal, I saw **Sard's V60 menu rotates every month** and that **your Malqa branch opened in March**. We roast a washed Ethiopian and a Colombian natural in Riyadh, **roasted within 5 days of delivery**. Can I bring a free tasting kit for your team next week?" },
        },
        {
          label: "Plan", title: "Plan the week", body: "Intro groups the cafés by area, so you visit the close ones together and follow up on the right day.",
          prompt: "Plan visits and follow-ups for two weeks", uses: ["Leads board"],
          visual: { kind: "plan", columns: [
            { title: "Sun · Al Malqa", items: ["Sard Coffee: tasting", "Halfmoon: drop samples"] },
            { title: "Tue · Hittin", items: ["Nakhla Corner: meet Khalid"] },
            { title: "Thu · follow-ups", items: ["Oud & Bean: second message", "Sard: price list"] },
          ] },
        },
      ],
    },
    {
      id: "influence", chip: "Sell influencer marketing to cafés",
      tryTool: { slug: "places", q: "New cafés in Jeddah" },
      title: "Sell influencer campaigns to new cafés in Jeddah",
      sell: "Influencer marketing", to: "New cafés in Jeddah",
      outcome: "New cafés few people have found yet, their owners, and a pitch.",
      seed: "We run influencer marketing campaigns and want to sell them to new cafés in Jeddah that few people have found yet. Find the cafés, their owners, and draft a pitch.",
      steps: [
        {
          label: "Map", title: "Find the new cafés", body: "Cafés with a good rating but few reviews are usually new: people like them, not many know them yet. These are the ones that need to be found.",
          prompt: "Cafés in Jeddah, rated 4.3+, under 100 reviews", uses: ["Find places", "Reviews"],
          visual: { kind: "map", city: "Jeddah", pins: [
            { name: "Corniche Brew", meta: "Al Shati · 4.6 · 42 reviews", tag: "Few reviews", x: 22, y: 40 },
            { name: "Tamr Lab", meta: "Al Rawdah · 4.8 · 38 reviews", tag: "Few reviews", x: 54, y: 30 },
            { name: "Balad Beans", meta: "Al Balad · 4.5 · 17 reviews", tag: "Few reviews", x: 64, y: 70 },
            { name: "Salt & Saffron", meta: "Al Zahra · 4.4 · 86 reviews", x: 40, y: 58 },
          ] },
        },
        {
          label: "Decide", title: "Reach the owner", body: "At a new café the owner decides on marketing. Intro finds them and how to reach them.",
          prompt: "Owner or marketing lead at each café", uses: ["Who holds this role"],
          visual: { kind: "people", rows: [
            { initials: "MA", name: "Majed A•••", role: "Founder", org: "Corniche Brew", decides: true },
            { initials: "SN", name: "Sara N•••", role: "Owner", org: "Tamr Lab", decides: true },
            { initials: "OB", name: "Omar B•••", role: "Brand & marketing", org: "Salt & Saffron", decides: true },
          ] },
        },
        {
          label: "Write", title: "Pitch with their numbers", body: "The pitch points at what Intro found: a strong rating that few people have seen yet, and what their own site says they want.",
          prompt: "Pitch a 3-creator launch campaign", uses: ["Outreach Studio"],
          visual: { kind: "message", to: "Sara N••• · Tamr Lab", subject: "3 Jeddah creators for Tamr Lab",
            body: "Hi Sara, **Tamr Lab is rated 4.8 but has only 38 reviews**, so most of Jeddah hasn't found it yet. Your site says **you're launching a date-latte menu this month**. We'd run a launch weekend with three local food creators and report every visit. Want the plan and the price?" },
        },
        {
          label: "Plan", title: "Track every deal", body: "Each café moves across the board as it replies, so nothing waits on memory.",
          prompt: "Put them on a board", uses: ["Leads board"],
          visual: { kind: "plan", columns: [
            { title: "To contact", items: ["Balad Beans", "Salt & Saffron"] },
            { title: "Messaged", items: ["Corniche Brew"] },
            { title: "Meeting", items: ["Tamr Lab · Wed 4pm"] },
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
          prompt: "Write to each about fuel and idle time", uses: ["Outreach Studio", "Enrich a list"],
          visual: { kind: "message", to: "Yousef H••• · Red Sea Haulage", subject: "Idle time across 300 trucks",
            body: "Hi Yousef, I saw **Red Sea Haulage is hiring 40 drivers** for the new port route. Fleets your size usually lose **8–12% of fuel to idling**. We show it per truck, live, in Arabic. Worth 20 minutes next week?" },
        },
        {
          label: "Plan", title: "Work the pipeline", body: "Drag each company from contacted to meeting to won, and see the whole sector in one place.",
          prompt: "Show the pipeline", uses: ["Leads board"],
          visual: { kind: "plan", columns: [
            { title: "Mapped · 48", items: ["Najd Last Mile", "+47 more"] },
            { title: "Contacted · 12", items: ["Sahra Freight", "Barid Cold"] },
            { title: "Meeting · 3", items: ["Red Sea Haulage"] },
          ] },
        },
      ],
    },
    {
      id: "person", chip: "Research a person",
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
          prompt: "Write a note to confirm the meeting", uses: ["Outreach Studio"],
          visual: { kind: "message", to: "Hind R•••", subject: "Tuesday, and your 22 new stores",
            body: "Hi Hind, looking forward to Tuesday. With **22 stores opened last quarter** and **the ERP rollout under way**, I'll bring one page on how other retail groups see cash per store weekly. Anything you'd like me to cover?" },
        },
      ],
    },
    {
      id: "plan", chip: "Build a marketing plan",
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
            { name: "Cafés & bakeries", meta: "Fast to sign, low ticket", size: "Segment 1" },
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
            { title: "Week 3–4", items: ["Demos", "Café referral offer"] },
          ] },
        },
        {
          label: "Write", title: "First messages", body: "Ready to send, one per decision maker, in Arabic or English.",
          prompt: "Write to the restaurant groups", uses: ["Outreach Studio"],
          visual: { kind: "message", to: "Dana M••• · Burger group", subject: "9 branches, one screen",
            body: "Hi Dana, with **9 branches and 2 opening in Khobar**, closing the day across all of them gets heavy. Our POS shows **every branch's sales and stock on one screen**, linked to the delivery apps. Can I show you in 15 minutes?" },
        },
      ],
    },
  ],
  ar: [
    {
      id: "beans", chip: "بيع البن للمقاهي",
      tryTool: { slug: "places", q: "مقهى مختص شمال الرياض" },
      title: "بيع البن المختص لمقاهي الرياض",
      sell: "بن مختص", to: "مقاهي مستقلة، الرياض",
      outcome: "مسار زيارات للمقاهي، ومين تطلب، ورسالة لكل وحدة.",
      seed: "نحمّص بن مختص ونبي نورّد للمقاهي المستقلة في الرياض. طلّع لي المقاهي، والمالك أو رئيس الباريستا في كل وحدة، واكتب رسالة تعريف.",
      steps: [
        {
          label: "خريطة", title: "حدّد المقاهي", body: "يبحث انترو في الأماكن حسب الحي والنوع، ويبقي المستقلة بتقييم عالي ويستبعد السلاسل الكبيرة.",
          prompt: "مقاهي مختصة مستقلة شمال الرياض، تقييم ٤٫٣ وفوق", uses: ["لقّ الأماكن", "التقييمات"],
          visual: { kind: "map", city: "شمال الرياض", pins: [
            { name: "محمصة هلال", meta: "الياسمين · ٤٫٧ · ١٢٠٠ تقييم", tag: "تحمّص بنفسها", x: 28, y: 30 },
            { name: "سرد كوفي", meta: "الملقا · ٤٫٦ · ٨٦٠ تقييم", tag: "تشتري بن", x: 52, y: 22 },
            { name: "ركن النخلة", meta: "حطين · ٤٫٥ · ٤١٠ تقييم", tag: "تشتري بن", x: 36, y: 62 },
            { name: "عود وبن", meta: "النرجس · ٤٫٤ · ٢٩٠ تقييم", tag: "تقييمات قليلة", x: 72, y: 48 },
          ] },
        },
        {
          label: "القرار", title: "اعرف مين يقرّر", body: "لكل مقهى: المالك، أو رئيس الباريستا، أو اللي يشتري البن، من الحسابات العامة وصفحات المقهى.",
          prompt: "مين يشتري البن في كل مقهى؟", uses: ["مين في هالمنصب", "اقرأ شركة"],
          visual: { kind: "people", rows: [
            { initials: "فع", name: "فيصل ع•••", role: "المالك", org: "سرد كوفي", decides: true },
            { initials: "رم", name: "ريم م•••", role: "رئيسة الباريستا", org: "سرد كوفي" },
            { initials: "خس", name: "خالد س•••", role: "شريك مؤسس", org: "ركن النخلة", decides: true },
            { initials: "لح", name: "لمى ح•••", role: "العمليات", org: "عود وبن", decides: true },
          ] },
        },
        {
          label: "الرسالة", title: "جهّز الرسالة", body: "رسالة لكل مقهى، مكتوبة من اللي قرأه انترو عنه: وش يقدّم، وش الجديد، وسبب يخليه يوافق.",
          prompt: "اكتب رسالة قصيرة وأعرض تذوّق مجاني", uses: ["استوديو التواصل"],
          visual: { kind: "message", to: "فيصل ع••• · سرد كوفي", subject: "تذوّق لركن V60 في سرد",
            body: "هلا فيصل، شفت إن **قائمة V60 عندكم تتغيّر كل شهر** وإن **فرع الملقا افتتح في مارس**. نحمّص في الرياض إثيوبي مغسول وكولومبي طبيعي، **محمّص خلال ٥ أيام من التوصيل**. أقدر أجيب لكم عدّة تذوّق مجانية الأسبوع الجاي؟" },
        },
        {
          label: "الخطة", title: "خطّط أسبوعك", body: "يجمع انترو المقاهي حسب الحي، عشان تزور القريبة من بعض سوا وتتابع في اليوم الصح.",
          prompt: "خطة زيارات ومتابعة لأسبوعين", uses: ["لوحة العملاء"],
          visual: { kind: "plan", columns: [
            { title: "الأحد · الملقا", items: ["سرد كوفي: تذوّق", "محمصة هلال: عيّنات"] },
            { title: "الثلاثاء · حطين", items: ["ركن النخلة: لقاء خالد"] },
            { title: "الخميس · متابعات", items: ["عود وبن: رسالة ثانية", "سرد: قائمة الأسعار"] },
          ] },
        },
      ],
    },
    {
      id: "influence", chip: "بيع التسويق بالمؤثرين للمقاهي",
      tryTool: { slug: "places", q: "مقاهي جديدة في جدة" },
      title: "بيع حملات المؤثرين للمقاهي الجديدة في جدة",
      sell: "تسويق بالمؤثرين", to: "مقاهي جديدة في جدة",
      outcome: "مقاهي جديدة قليل اللي يعرفها، وملّاكها، وعرض جاهز.",
      seed: "نسوّي حملات تسويق بالمؤثرين ونبي نبيعها للمقاهي الجديدة في جدة اللي قليل يعرفونها. طلّع المقاهي وملّاكها واكتب عرض.",
      steps: [
        {
          label: "خريطة", title: "لقّ المقاهي الجديدة", body: "المقهى اللي تقييمه عالي ومراجعاته قليلة غالبًا جديد: اللي جرّبوه حبّوه، بس قليل يعرفونه. هذي اللي تحتاج أحد يعرّف فيها.",
          prompt: "مقاهي جدة، تقييم ٤٫٣ وفوق، أقل من ١٠٠ مراجعة", uses: ["لقّ الأماكن", "التقييمات"],
          visual: { kind: "map", city: "جدة", pins: [
            { name: "كورنيش برو", meta: "الشاطئ · ٤٫٦ · ٤٢ تقييم", tag: "تقييمات قليلة", x: 22, y: 40 },
            { name: "معمل التمر", meta: "الروضة · ٤٫٨ · ٣٨ تقييم", tag: "تقييمات قليلة", x: 54, y: 30 },
            { name: "بن البلد", meta: "البلد · ٤٫٥ · ١٧ تقييم", tag: "تقييمات قليلة", x: 64, y: 70 },
            { name: "ملح وزعفران", meta: "الزهراء · ٤٫٤ · ٨٦ تقييم", x: 40, y: 58 },
          ] },
        },
        {
          label: "القرار", title: "وصّل للمالك", body: "في المقهى الجديد المالك هو اللي يقرّر في التسويق. انترو يلقاه ويعرف كيف توصله.",
          prompt: "المالك أو مسؤول التسويق في كل مقهى", uses: ["مين في هالمنصب"],
          visual: { kind: "people", rows: [
            { initials: "مع", name: "ماجد ع•••", role: "المؤسس", org: "كورنيش برو", decides: true },
            { initials: "سن", name: "سارة ن•••", role: "المالكة", org: "معمل التمر", decides: true },
            { initials: "عب", name: "عمر ب•••", role: "البراند والتسويق", org: "ملح وزعفران", decides: true },
          ] },
        },
        {
          label: "الرسالة", title: "اعرض بأرقامهم", body: "العرض يشير للي لقاه انترو: تقييم عالي قليل اللي شافه، واللي يقوله موقعهم عن خططهم.",
          prompt: "اعرض حملة افتتاح مع ٣ مؤثرين", uses: ["استوديو التواصل"],
          visual: { kind: "message", to: "سارة ن••• · معمل التمر", subject: "٣ مؤثرين من جدة لمعمل التمر",
            body: "هلا سارة، **معمل التمر تقييمه ٤٫٨ بس عنده ٣٨ مراجعة**، يعني أغلب جدة ما عرفته للحين. وموقعكم يقول إنكم **تطلقون قائمة لاتيه التمر هالشهر**. نسوّي ويكند إطلاق مع ٣ مؤثرين أكل من جدة ونقيس كل زيارة. تبين الخطة والسعر؟" },
        },
        {
          label: "المتابعة", title: "تابع كل صفقة", body: "كل مقهى ينتقل في اللوحة أول ما يرد، فما يضيع شيء.",
          prompt: "حطهم في لوحة", uses: ["لوحة العملاء"],
          visual: { kind: "plan", columns: [
            { title: "للتواصل", items: ["بن البلد", "ملح وزعفران"] },
            { title: "تم الإرسال", items: ["كورنيش برو"] },
            { title: "اجتماع", items: ["معمل التمر · الأربعاء ٤م"] },
          ] },
        },
      ],
    },
    {
      id: "map", chip: "ارسم خريطة قطاع",
      tryTool: { slug: "similar" },
      title: "خريطة شركات الخدمات اللوجستية في السعودية",
      sell: "نظام تتبّع أساطيل", to: "شركات النقل وسلاسل التبريد",
      outcome: "خريطة القطاع مع الشركات الشبيهة وصاحب القرار في كل وحدة.",
      seed: "نبيع نظام تتبّع أساطيل ونبي خريطة لشركات الخدمات اللوجستية وسلاسل التبريد في السعودية، مع أصحاب القرار في العمليات.",
      steps: [
        {
          label: "خريطة", title: "طلّع القطاع", body: "ابدأ من شركة تعرفها. انترو يقرأها ويطلّع الشركات الشبيهة، بحجمها ومدينتها.",
          prompt: "شركات تشبه شركة تبريد في الرياض", uses: ["شركات تشبهها", "اقرأ شركة"],
          visual: { kind: "companies", rows: [
            { name: "بريد للتبريد", meta: "سلاسل تبريد · الرياض", size: "٢٠٠–٥٠٠", tag: "شبيهة" },
            { name: "صحراء للشحن", meta: "شحن بري · الدمام", size: "٥٠٠–١٠٠٠", tag: "شبيهة" },
            { name: "نجد للتوصيل", meta: "توصيل · الرياض", size: "٥٠–٢٠٠" },
            { name: "البحر الأحمر للنقل", meta: "نقل ثقيل · جدة", size: "+١٠٠٠", tag: "توظّف سائقين" },
          ] },
        },
        {
          label: "القرار", title: "مين يدير العمليات", body: "انترو يلقى اللي يشترون نظام الأساطيل: رؤساء العمليات والأسطول وسلاسل الإمداد.",
          prompt: "رئيس الأسطول أو العمليات في كل شركة", uses: ["مين في هالمنصب"],
          visual: { kind: "people", rows: [
            { initials: "عت", name: "عبدالله ت•••", role: "نائب الرئيس للعمليات", org: "صحراء للشحن", decides: true },
            { initials: "نك", name: "نوف ك•••", role: "مديرة الأسطول", org: "بريد للتبريد", decides: true },
            { initials: "يح", name: "يوسف ح•••", role: "الرئيس التنفيذي للعمليات", org: "البحر الأحمر للنقل", decides: true },
          ] },
        },
        {
          label: "الرسالة", title: "رسالة لكل شركة", body: "رسالة لكل شخص، كل وحدة فيها الجديد في شركته.",
          prompt: "اكتب لهم عن الوقود ووقت التوقّف", uses: ["استوديو التواصل", "إثراء القائمة"],
          visual: { kind: "message", to: "يوسف ح••• · البحر الأحمر للنقل", subject: "وقت التوقّف في ٣٠٠ شاحنة",
            body: "هلا يوسف، شفت إن **البحر الأحمر للنقل توظّف ٤٠ سائق** لخط الميناء الجديد. الأساطيل بحجمكم عادة تخسر **٨–١٢٪ من الوقود في التشغيل وهي واقفة**. نوريكم هالشي لكل شاحنة، مباشر وبالعربي. تكفي ٢٠ دقيقة الأسبوع الجاي؟" },
        },
        {
          label: "المتابعة", title: "اشتغل على المسار", body: "اسحب كل شركة من التواصل للاجتماع للإغلاق، وشوف القطاع كله في مكان واحد.",
          prompt: "ورّني المسار", uses: ["لوحة العملاء"],
          visual: { kind: "plan", columns: [
            { title: "في الخريطة · ٤٨", items: ["نجد للتوصيل", "+٤٧ غيرها"] },
            { title: "تم التواصل · ١٢", items: ["صحراء للشحن", "بريد للتبريد"] },
            { title: "اجتماع · ٣", items: ["البحر الأحمر للنقل"] },
          ] },
        },
      ],
    },
    {
      id: "person", chip: "ابحث عن شخص",
      tryTool: { slug: "people", q: "المدير المالي تجزئة" },
      sellLabel: "الهدف", toLabel: "مع",
      title: "استعد لاجتماع مع مدير مالي",
      sell: "اجتماع أول ناجح", to: "مديرة مالية في مجموعة تجزئة",
      outcome: "مسيرتها، وأخبار شركتها، وبوش تبدأ.",
      seed: "عندي اجتماع مع المدير المالي لمجموعة تجزئة سعودية. ابحث عنه وعن شركته وأعطني نقاط حديث ورسالة تعريف.",
      steps: [
        {
          label: "اقرأ", title: "اقرأ الشخص", body: "كل منصب بتاريخه، ووين درس، ووش يتكلّم عنه علنًا.",
          prompt: "المدير المالي لمجموعة تجزئة في الرياض", uses: ["مين في هالمنصب"],
          visual: { kind: "profile", name: "هند ر•••", headline: "المديرة المالية · مجموعة تجزئة، الرياض", timeline: [
            { when: "٢٠٢٣–الآن", what: "مديرة مالية، مجموعة تجزئة (١٨٠ فرع)" },
            { when: "٢٠١٨–٢٣", what: "مديرة المالية، موزّع سلع استهلاكية" },
            { when: "٢٠١٢–١٨", what: "تدقيق، إحدى الأربع الكبار، الرياض" },
          ], points: [] },
        },
        {
          label: "الأخبار", title: "اقرأ الشركة", body: "وش تسوي، وحجمها، ووش تغيّر مؤخرًا: افتتاحات، توظيف، نتائج.",
          prompt: "وش الجديد في الشركة؟", uses: ["اقرأ شركة"],
          visual: { kind: "companies", rows: [
            { name: "افتتحت ٢٢ فرع", meta: "الربع الثالث · الشرقية", size: "خبر" },
            { name: "توظّف: رئيس التخطيط المالي", meta: "قبل أسبوعين", size: "وظائف" },
            { name: "تطبيق نظام ERP جديد", meta: "مذكور في النتائج", size: "إشارة" },
          ] },
        },
        {
          label: "التحضير", title: "نقاط الحديث", body: "ثلاث نقاط تبدأ فيها، مربوطة باللي يهمّها الحين.",
          prompt: "أعطني ثلاث بدايات", uses: ["اقرأ شركة"],
          visual: { kind: "profile", name: "نقاط الحديث", headline: "لهند ر••• · الثلاثاء ١٠ص", timeline: [], points: [
            "٢٢ فرع جديد في ربع واحد: كيف يتابعون النقد لكل فرع؟",
            "يوظّفون في التخطيط المالي: الفريق يكبر والأدوات مفتوحة",
            "تطبيق ERP: اسأل وش اللي ما يغطيه للحين",
          ] },
        },
        {
          label: "الرسالة", title: "أرسل التعريف", body: "رسالة قصيرة قبل الاجتماع، عشان يبدأ بدفء.",
          prompt: "اكتب رسالة تأكيد للاجتماع", uses: ["استوديو التواصل"],
          visual: { kind: "message", to: "هند ر•••", subject: "الثلاثاء، وفروعكم الـ٢٢ الجديدة",
            body: "هلا هند، متحمّس للقاء الثلاثاء. مع **٢٢ فرع افتتحت الربع الماضي** و**تطبيق ERP الجاري**، بجيب صفحة وحدة عن كيف مجموعات تجزئة ثانية تشوف النقد لكل فرع أسبوعيًا. فيه شي تحبين أغطيه؟" },
        },
      ],
    },
    {
      id: "plan", chip: "ابنِ خطة تسويق",
      tryTool: { slug: "gtm" },
      title: "ابنِ خطة دخول السوق من موقعك",
      sell: "نظام نقاط بيع للمطاعم", to: "اللي يشترون منك، يلقاهم انترو",
      outcome: "شرائحك، والشركات المستهدفة، والقنوات، وأول الرسائل.",
      seed: "ابنِ خطة دخول السوق لنظام نقاط البيع للمطاعم في السعودية: الشرائح، والشركات المستهدفة، وأصحاب القرار، والقنوات، وأول الرسائل.",
      steps: [
        {
          label: "اقرأ", title: "يقرأ موقعك", body: "انترو يقرأ وش تبيع ولمين، ويقسم السوق لشرائح.",
          prompt: "yourpos.sa", uses: ["خطة دخول السوق"],
          visual: { kind: "companies", rows: [
            { name: "المقاهي والمخابز", meta: "توقيع سريع، قيمة أقل", size: "شريحة ١" },
            { name: "مجموعات المطاعم (٥ فروع وفوق)", meta: "أبطأ، صفقات أكبر", size: "شريحة ٢" },
            { name: "المطابخ السحابية", meta: "تحتاج ربط تطبيقات التوصيل", size: "شريحة ٣" },
          ] },
        },
        {
          label: "الأهداف", title: "سمّ الشركات", body: "شركات حقيقية في كل شريحة، واللي يقرّر في كل وحدة.",
          prompt: "أهم الأهداف في الشريحة ٢", uses: ["شركات تشبهها", "مين في هالمنصب"],
          visual: { kind: "people", rows: [
            { initials: "بغ", name: "بدر غ•••", role: "رئيس التقنية", org: "مجموعة مشويات · ١٤ فرع", decides: true },
            { initials: "دم", name: "دانة م•••", role: "الرئيسة التنفيذية للعمليات", org: "مجموعة برجر · ٩ فروع", decides: true },
            { initials: "تع", name: "تركي ع•••", role: "المؤسس", org: "سلسلة مندي · ٦ فروع", decides: true },
          ] },
        },
        {
          label: "الخطة", title: "خطّط القنوات", body: "وش تسوي كل أسبوع: مين تراسل، وش تنشر، ووين تتواجد.",
          prompt: "خطة ٤ أسابيع", uses: ["خطة دخول السوق"],
          visual: { kind: "plan", columns: [
            { title: "الأسبوع ١", items: ["راسل ٢٠ مجموعة", "انشر: قصة عميل"] },
            { title: "الأسبوع ٢", items: ["متابعات", "قائمة أجنحة معرض الأغذية"] },
            { title: "الأسبوع ٣–٤", items: ["عروض تجريبية", "عرض إحالة للمقاهي"] },
          ] },
        },
        {
          label: "الرسالة", title: "أول الرسائل", body: "جاهزة للإرسال، وحدة لكل صاحب قرار، بالعربي أو الإنجليزي.",
          prompt: "اكتب لمجموعات المطاعم", uses: ["استوديو التواصل"],
          visual: { kind: "message", to: "دانة م••• · مجموعة برجر", subject: "٩ فروع، شاشة وحدة",
            body: "هلا دانة، مع **٩ فروع واثنين بيفتحون في الخبر**، إغلاق اليوم في كل الفروع يصير ثقيل. نظامنا يعرض **مبيعات ومخزون كل فرع في شاشة وحدة**، ومربوط بتطبيقات التوصيل. أقدر أوريك في ١٥ دقيقة؟" },
        },
      ],
    },
  ],
};
