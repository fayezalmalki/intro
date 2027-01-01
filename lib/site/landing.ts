import type { ToolLang } from "./tools";

/**
 * Words for the front door (/ and /ar), section by section. The page follows
 * one example, a coffee supplier looking for cafés, from search to reply, so
 * the names and companies in it are made up and the page says so.
 *
 * Every claim here must be something the product does today: unlock returns a
 * name, LinkedIn and work email (no mobile numbers), accounts are single-user,
 * and reading a company uses its website, news and jobs (not review text).
 */
export interface LandingCopy {
  meta: { title: string; description: string };
  hero: {
    eyebrow: (n: string) => string; heading: [string, string]; sub: string; placeholder: string; go: string; note: string; tryLabel: string;
    /** One click runs the line in the box, on the page. */
    examples: { label: string; q: string }[];
    lists: { label: string; goal: string }[];
    people: { initial: string; name: string; role: string; org: string }[];
    sample: string;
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
  offer: { heading: string; body: string; product: string; free: string; paid: string; packs: string; packsBody: string; popular: string; currency: string; packLine: (credits: string, window: string) => string; all: string; welcome: string };
  faq: { heading: string; items: { q: string; a: string }[] };
  close: { heading: string; body: string; placeholder: string; browse: string };
}

export const LANDING: Record<ToolLang, LandingCopy> = {
  en: {
    meta: {
      title: "Intro | Know who to talk to at any Saudi company",
      description: "Say who you sell to. See the decision maker at each Saudi company, a reason to reach them, and a first message to review. Search free, no account needed.",
    },
    hero: {
      eyebrow: (n) => `${n} Saudi companies to start from`,
      heading: ["Know who to talk to", "at any Saudi company"],
      sub: "Say who you sell to. Intro finds who decides at each company, gives you a reason to reach them, and drafts a message you review before it goes.",
      placeholder: "A place, a role or a company's website",
      go: "Search free",
      note: "Runs right here, no account. If a paid search finds no one, the credit comes back.",
      tryLabel: "Try one",
      examples: [
        { label: "Cafés in Riyadh", q: "Specialty coffee in Riyadh" },
        { label: "Dental clinics in Dammam", q: "Dental clinics in Dammam" },
        { label: "Heads of procurement", q: "Head of Procurement" },
        { label: "Read foodics.com", q: "foodics.com" },
      ],
      lists: [{ label: "Hiring now", goal: "hiring" }, { label: "PIF companies", goal: "pif" }],
      people: [
        { initial: "R", name: "Reem Al-Qahtani", role: "Operations manager", org: "Nakhla Corner, Hittin" },
        { initial: "N", name: "Noura Al-Otaibi", role: "Purchasing manager", org: "Halfmoon Roastery, Al Yasmin" },
        { initial: "F", name: "Fahd Al-Dosari", role: "Owner", org: "Sard Coffee, Al Malqa" },
      ],
      sample: "Names and companies in the examples on this page are made up",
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
        "Describe your customer in Arabic or English. Intro goes through the cafés on Google Maps, leaves out the big chains, and looks for who buys at each one.",
        "Every fact carries its source. You pay a credit to see the full name and work email, and it comes back if we can't find them.",
      ],
      link: "See who holds a role",
      badge: "Decides",
      rows: [
        { icon: "map-pin", label: "City", value: "Al Yasmin, Riyadh", source: "Google Maps" },
        { icon: "mail", label: "Work email", value: "noura@halfmoon.example", source: "Shown after you unlock", ltr: true },
        { icon: "link", label: "LinkedIn", value: "noura-alotaibi", source: "Shown after you unlock", ltr: true },
        { icon: "newspaper", label: "Why now", value: "Hiring a branch manager this month", source: "Job post" },
      ],
      byHand: ["By hand", "You move between maps, Instagram and LinkedIn, and collect names in a sheet."],
      withIntro: ["With Intro", "One list: each café, who decides there, and where each fact came from."],
    },
    read: {
      heading: "Read the company before you call",
      body: "From its website, news and open jobs: what it does, how big it is, and what changed lately. So you open with something that is about them.",
      org: "Halfmoon Roastery", orgMeta: "Specialty roastery and café, Riyadh",
      facts: [["Branches", "Two: Al Yasmin and Al Narjis"], ["Rating", "4.7 from 1.2K reviews"], ["Team", "15 to 30 people"], ["Buys", "Green beans, cups, equipment"]],
      note: "An example of a company read",
      tabs: [
        { id: "does", label: "What it does", source: "From the company's website", main: "Roasts in the shop every day, and sells its beans to other cafés as well as its own guests", angleLabel: "A reason to reach out", angle: "Offer a second supplier for Ethiopian beans", why: "It just opened a second branch and is hiring for it. Two branches need more beans than one supplier may cover." },
        { id: "buyers", label: "Who buys from it", source: "From its website and sector", main: "Small cafés without a roaster, and offices that order coffee by the month", angleLabel: "What that tells you", angle: "Steady supply matters more to it than the lowest price", why: "Its own customers wait on its deliveries, so a late shipment costs it twice." },
        { id: "similar", label: "Companies like it", source: "From its description and size", main: "Sard Coffee, Nakhla Corner and Beit Al Mohamas: independents of the same size, in the same city", angleLabel: "Your next step", angle: "Use the same message for all three, with each one's own reason", why: "What works with one independent roastery tends to fit its neighbours." },
      ],
    },
    write: {
      heading: "Open with what matters to them",
      body: [
        "Pick someone from your list and add one detail about your offer. Intro writes a message that fits their role and what changed at their company.",
        "Nothing goes out in your name without your approval. Edit the draft, then send it yourself from Gmail or WhatsApp.",
      ],
      link: "Start with an example",
      addLabel: "You add one detail", add: "A new Yirgacheffe shipment arrived this week",
      to: "To Noura Al-Otaibi", draft: "Drafted by Intro",
      lines: ["Hello Noura,", "Congratulations on the Al Narjis branch. We saw you're hiring for it. A new Yirgacheffe shipment reached us this week, roasted light, and it could carry both branches.", "Would a 2 kg sample on Sunday suit you?"],
      edit: "Edit", send: "Send from your Gmail",
    },
    follow: {
      heading: "Noura replied. What's next?",
      body: "Every conversation has a stage, notes and a next step with a date. Move a card when things change, and Intro reminds you when a follow-up is due.",
      noteLabel: "Note after the call, Halfmoon Roastery", note: "Asked for a 2 kg Yirgacheffe sample. Deliver Sunday to Al Yasmin, call Tuesday for the barista's view.",
      columns: [
        { stage: "saved", cards: [{ name: "Dahia Café", meta: "From the Riyadh cafés list" }, { name: "Beit Al Mohamas", meta: "From the Riyadh cafés list" }] },
        { stage: "contacted", cards: [{ name: "Nakhla Corner", meta: "Sent Monday" }, { name: "Rukn Al Bunn", meta: "Sent Monday" }] },
        { stage: "replied", cards: [{ name: "Oud & Bean", meta: "Asking about price" }, { name: "Hayy Coffee", meta: "Call on Thursday" }] },
        { stage: "meeting", cards: [{ name: "Halfmoon Roastery", meta: "Sample on Sunday", hot: true }] },
        { stage: "closed", cards: [{ name: "Sard Coffee", meta: "3 bags a month" }] },
      ],
    },
    tools: { heading: "Free tools, one job each", body: "They run right here with no account. Sign in only when you want full names and contacts.", examples: "See 100 ready examples" },
    offer: {
      heading: "Look for free. Pay for names.",
      body: "Every pack opens all five products. You pay for the full name and contact, not for looking.",
      product: "Product", free: "Free", paid: "With credits",
      packs: "Pay once, no subscription", packsBody: "Packs differ in amount and time only. Leftover credits move to your next pack.",
      popular: "Most popular", currency: "SAR", packLine: (c, w) => `${c} credits, valid for ${w}`, all: "Compare packs",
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
    close: { heading: "Who do you want to sell to?", body: "Start with a role, a kind of place, or a company's website", placeholder: "Describe who you're looking for", browse: "Rather browse first? Open 100 examples" },
  },
  ar: {
    meta: {
      title: "انترو | اعرف مع من تتكلّم في أي شركة سعودية",
      description: "صِف لمن تبيع، واعرف صاحب القرار في كل شركة سعودية، وسببًا للتواصل معه، ورسالة أولى تراجعها قبل الإرسال. ابحث مجانًا وبلا حساب.",
    },
    hero: {
      eyebrow: (n) => `${n} شركة سعودية للبداية`,
      heading: ["اعرف مع من تتكلّم", "في أي شركة سعودية"],
      sub: "صِف لمن تبيع، ونُطلع لك صاحب القرار في كل شركة، مع سبب للتواصل ورسالة جاهزة تراجعها قبل الإرسال",
      placeholder: "نوع مكان، أو منصب، أو موقع شركة",
      go: "ابحث مجانًا",
      note: "يعمل هنا مباشرة وبلا حساب. وإذا لم نجد أحدًا في بحث مدفوع يرجع رصيدك",
      tryLabel: "جرّب مثالًا",
      examples: [
        { label: "مقاهي الرياض", q: "مقهى مختص في الرياض" },
        { label: "عيادات الأسنان بالدمام", q: "عيادات أسنان في الدمام" },
        { label: "مدراء المشتريات", q: "مدير المشتريات" },
        { label: "اقرأ foodics.com", q: "foodics.com" },
      ],
      lists: [{ label: "شركات توظّف الآن", goal: "hiring" }, { label: "شركات صندوق الاستثمارات", goal: "pif" }],
      people: [
        { initial: "ر", name: "ريم القحطاني", role: "مديرة العمليات", org: "نخلة كورنر، حطين" },
        { initial: "ن", name: "نورة العتيبي", role: "مديرة المشتريات", org: "محمصة هاف مون، الياسمين" },
        { initial: "ف", name: "فهد الدوسري", role: "المالك", org: "سرد كوفي، الملقا" },
      ],
      sample: "الأسماء والشركات في أمثلة هذه الصفحة للتوضيح",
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
        "صِف عميلك بالعربي أو الإنجليزي. انترو يمرّ على المقاهي في خرائط Google، ويستبعد السلاسل الكبيرة، ويبحث عمّن يشتري في كل محل.",
        "كل معلومة معها مصدرها. الاسم الكامل وبريد العمل برصيد واحد، ويرجع لك إذا لم نجده.",
      ],
      link: "اعرف من يشغل منصبًا",
      badge: "صاحب القرار",
      rows: [
        { icon: "map-pin", label: "المدينة", value: "الرياض، حي الياسمين", source: "خرائط Google" },
        { icon: "mail", label: "بريد العمل", value: "noura@halfmoon.example", source: "يظهر بعد الكشف", ltr: true },
        { icon: "link", label: "لينكدإن", value: "noura-alotaibi", source: "يظهر بعد الكشف", ltr: true },
        { icon: "newspaper", label: "لماذا الآن", value: "يبحثون عن مدير فرع هذا الشهر", source: "إعلان وظيفة" },
      ],
      byHand: ["بالطريقة اليدوية", "تتنقّل بين الخرائط وإنستغرام ولينكدإن، وتجمع الأسماء في جدول"],
      withIntro: ["مع انترو", "قائمة واحدة: كل مقهى، ومن يقرّر فيه، ومصدر كل معلومة"],
    },
    read: {
      heading: "اقرأ الشركة قبل أن تكلّمها",
      body: "من موقعها وأخبارها ووظائفها المفتوحة: ماذا تفعل، وكم حجمها، وما الذي تغيّر مؤخرًا. حتى تبدأ كلامك بشيء يخصّها.",
      org: "محمصة هاف مون", orgMeta: "محمصة ومقهى مختص، الرياض",
      facts: [["الفروع", "فرعان: الياسمين والنرجس"], ["التقييم", "4.7 من 1.2 ألف تقييم"], ["الفريق", "15 إلى 30 موظفًا"], ["يشتري", "حبوب خضراء، أكواب، معدات"]],
      note: "مثال على قراءة شركة",
      tabs: [
        { id: "does", label: "ماذا تفعل", source: "من موقع الشركة", main: "تحمّص في المحل يوميًا، وتبيع حبوبها لمقاهٍ أخرى إلى جانب زبائنها", angleLabel: "سبب للتواصل", angle: "اعرض عليها مورّدًا ثانيًا للحبوب الإثيوبية", why: "افتتحت فرعًا ثانيًا وتوظّف له الآن. وفرعان يحتاجان كمية قد لا يغطيها مورّد واحد." },
        { id: "buyers", label: "من يشتري منها", source: "من موقعها وقطاعها", main: "مقاهٍ صغيرة بلا محمصة، ومكاتب تطلب القهوة شهريًا", angleLabel: "ماذا يعني لك", angle: "ثبات التوريد أهم عندها من أقل سعر", why: "زبائنها ينتظرون توصيلها، فأي شحنة متأخرة تكلّفها مرتين." },
        { id: "similar", label: "شركات تشبهها", source: "من وصفها وحجمها", main: "سرد كوفي ونخلة كورنر وبيت المحمّص: مستقلة، وبالحجم نفسه، وفي المدينة نفسها", angleLabel: "خطوتك التالية", angle: "أرسل الرسالة نفسها للثلاث، مع سبب يخصّ كل واحدة", why: "ما ينجح مع محمصة مستقلة يناسب جاراتها غالبًا." },
      ],
    },
    write: {
      heading: "ابدأ بما يهمّها",
      body: [
        "اختر شخصًا من قائمتك وأضف تفصيلًا واحدًا عن عرضك. انترو يكتب رسالة تناسب منصبها وما تغيّر في شركتها.",
        "لا يخرج شيء باسمك بدون موافقتك. عدّل المسودة، ثم أرسلها بنفسك من Gmail أو واتساب.",
      ],
      link: "ابدأ من مثال جاهز",
      addLabel: "تفصيل تضيفه أنت", add: "وصلتنا هذا الأسبوع شحنة جديدة من يرغاتشيفي",
      to: "إلى نورة العتيبي", draft: "مسودة من انترو",
      lines: ["السلام عليكم أستاذة نورة", "مبروك افتتاح فرع النرجس، ورأينا أنكم توظّفون له الآن. وصلتنا هذا الأسبوع شحنة يرغاتشيفي محمّصة بدرجة فاتحة، وتكفي الفرعين.", "هل تناسبكم عيّنة 2 كيلو يوم الأحد؟"],
      edit: "عدّل", send: "أرسل من Gmail",
    },
    follow: {
      heading: "ردّت نورة. ما التالي؟",
      body: "كل محادثة لها مرحلة وملاحظات وخطوة تالية بتاريخها. انقل البطاقة عندما يتغيّر شيء، وانترو يذكّرك بموعد المتابعة.",
      noteLabel: "ملاحظة بعد المكالمة، محمصة هاف مون", note: "طلبت عيّنة 2 كيلو يرغاتشيفي. التوصيل الأحد للياسمين، ونتّصل الثلاثاء لنسمع رأي الباريستا",
      columns: [
        { stage: "saved", cards: [{ name: "مقهى الضاحية", meta: "من قائمة مقاهي الرياض" }, { name: "بيت المحمّص", meta: "من قائمة مقاهي الرياض" }] },
        { stage: "contacted", cards: [{ name: "نخلة كورنر", meta: "أُرسلت الإثنين" }, { name: "ركن البن", meta: "أُرسلت الإثنين" }] },
        { stage: "replied", cards: [{ name: "أود آند بين", meta: "يسألون عن السعر" }, { name: "قهوة الحي", meta: "مكالمة الخميس" }] },
        { stage: "meeting", cards: [{ name: "محمصة هاف مون", meta: "العيّنة يوم الأحد", hot: true }] },
        { stage: "closed", cards: [{ name: "سرد كوفي", meta: "3 أكياس شهريًا" }] },
      ],
    },
    tools: { heading: "أدوات مجانية، لكل واحدة مهمة", body: "تعمل هنا مباشرة وبلا حساب. سجّل الدخول فقط عندما تريد الأسماء الكاملة والتواصل.", examples: "شاهد 100 مثال جاهز" },
    offer: {
      heading: "تصفّح مجانًا، وادفع للأسماء",
      body: "كل باقة تفتح المنتجات الخمسة. تدفع للاسم الكامل والتواصل، لا للتصفّح.",
      product: "المنتج", free: "مجانًا", paid: "برصيد",
      packs: "دفعة واحدة، بلا اشتراك", packsBody: "الفرق بين الباقات في الكمية والمدة فقط. والرصيد المتبقي ينتقل إلى باقتك التالية.",
      popular: "الأكثر طلبًا", currency: "ريال", packLine: (c, w) => `${c} رصيد، صالح لمدة ${w}`, all: "قارن الباقات",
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
    close: { heading: "لمن تريد أن تبيع؟", body: "ابدأ بمنصب، أو نوع مكان، أو موقع شركة", placeholder: "صِف من تبحث عنه", browse: "تفضّل أن تتصفّح أولًا؟ افتح 100 مثال" },
  },
};
