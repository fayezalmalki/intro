import type { IconKey } from "@/components/site/ui";

/**
 * The five things Intro does, one name each, in the order the work happens.
 * These are the names on the landing, the header and the footer; each product
 * has a section on the front door (`#<id>`). Labels only: no URL depends on them.
 */
export type ProductId = "map" | "decide" | "read" | "write" | "follow";

export interface Product {
  id: ProductId;
  icon: IconKey;
  en: string;
  ar: string;
  /** What it gives you, in one line. */
  hint: { en: string; ar: string };
  /** What is free and what a credit buys. Must match lib/site/pricing.ts and the billing page. */
  free: { en: string; ar: string };
  paid: { en: string; ar: string };
}

export const PRODUCTS: Product[] = [
  {
    id: "map", icon: "map", en: "Map", ar: "الخريطة",
    hint: { en: "The companies and places you sell to", ar: "الشركات والأماكن التي تبيع لها" },
    free: { en: "Places on the map, and ready company lists", ar: "الأماكن على الخريطة، وقوائم الشركات الجاهزة" },
    paid: { en: "A company search: 1 credit", ar: "بحث الشركات: رصيد واحد" },
  },
  {
    id: "decide", icon: "user-check", en: "Decide", ar: "صاحب القرار",
    hint: { en: "The person who decides at each company", ar: "الشخص الذي يقرّر في كل شركة" },
    free: { en: "Roles, companies and first names", ar: "المناصب والشركات والأسماء الأولى" },
    paid: { en: "Full name and work email: 1 credit. A full list: 5", ar: "الاسم الكامل وبريد العمل: رصيد واحد. قائمة كاملة: 5" },
  },
  {
    id: "read", icon: "book", en: "Read", ar: "القراءة",
    hint: { en: "What a company does, and what changed there", ar: "ماذا تفعل الشركة، وما الذي تغيّر فيها" },
    free: { en: "What it does, its size, and who buys from it", ar: "ماذا تفعل، وحجمها، ومن يشتري منها" },
    paid: { en: "Its news and open jobs: 1 credit", ar: "أخبارها ووظائفها المفتوحة: رصيد واحد" },
  },
  {
    id: "write", icon: "send", en: "Write", ar: "الرسالة",
    hint: { en: "A message for each person, sent by you", ar: "رسالة تخصّ كل شخص، وأنت من يرسلها" },
    free: { en: "The draft, and sending from your Gmail or WhatsApp", ar: "المسودة، والإرسال من Gmail أو واتساب" },
    paid: { en: "First email sent through Intro: 1 credit", ar: "أول بريد يُرسل عبر انترو: رصيد واحد" },
  },
  {
    id: "follow", icon: "board", en: "Follow", ar: "المتابعة",
    hint: { en: "Where each conversation stands, and what's next", ar: "أين وصلت كل محادثة، وما خطوتك التالية" },
    free: { en: "The board, notes and follow-up reminders", ar: "اللوحة والملاحظات والتذكير بالمتابعة" },
    paid: { en: "Always free", ar: "مجانية دائمًا" },
  },
];

export const product = (id: ProductId): Product => PRODUCTS.find((p) => p.id === id)!;
