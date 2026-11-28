import type { IconKey } from "@/components/site/ui";
import type { UseCaseId } from "./types";

/**
 * The goals people come with, used by Home, /new, /requests and onboarding
 * (the example becomes a ready search; the seed pre-fills a first request).
 */
export interface UseCase { id: UseCaseId; icon: IconKey; name: string; example: string; seed: string }

export const USE_CASES: Record<"ar" | "en", UseCase[]> = {
  "ar": [
    {
      "id": "sell",
      "icon": "briefcase",
      "name": "البيع لقطاع",
      "example": "شركة برمجيات تبيع أتمتة المطالبات لشركات التأمين",
      "seed": "نبيع برمجيات لأتمتة المطالبات ونبي اجتماعات مع أصحاب القرار في شركات التأمين السعودية"
    },
    {
      "id": "hire",
      "icon": "user-search",
      "name": "استقطاب الكفاءات",
      "example": "مؤسس يبحث عن رئيس هندسة في الرياض",
      "seed": "أبحث عن رئيس هندسة في الرياض وأبي أوصل لكفاءات قوية ما تبحث عن وظيفة حاليًا"
    },
    {
      "id": "partner",
      "icon": "handshake",
      "name": "بناء الشراكات",
      "example": "شركة ناشئة في سلاسل التبريد تبحث عن موزّعين",
      "seed": "نبحث عن شركاء توزيع في قطاع الخدمات اللوجستية وسلاسل التبريد في السعودية"
    },
    {
      "id": "enter-market",
      "icon": "flag",
      "name": "دخول السوق السعودي",
      "example": "شركة تقنية صحية إماراتية تبحث عن أول تجربة مع عيادات",
      "seed": "ندخل السوق السعودي ونحتاج أول عملاء تجريبيين من مجموعات العيادات الخاصة"
    },
    {
      "id": "hire-me",
      "icon": "user-check",
      "name": "وظيفتك القادمة",
      "example": "قائد منتجات يستهدف مناصب قيادية في التقنية المالية",
      "seed": "أنا قائد منتجات وأبحث عن منصب نائب رئيس أو رئيس المنتجات في شركات التقنية المالية السعودية"
    },
    {
      "id": "invest",
      "icon": "sprout",
      "name": "جولتك الاستثمارية",
      "example": "شركة برمجيات ناشئة في الرياض تجمع جولة بذرية",
      "seed": "نحن شركة برمجيات أعمال ناشئة في الرياض نجمع جولة بذرية ونبي نقابل مستثمرين سعوديين نشطين في هذي المرحلة"
    }
  ],
  "en": [
    {
      "id": "sell",
      "icon": "briefcase",
      "name": "Sell into a sector",
      "example": "SaaS team selling claims automation to insurers",
      "seed": "We sell claims-automation software and want meetings with decision makers at Saudi insurance companies"
    },
    {
      "id": "hire",
      "icon": "user-search",
      "name": "Hire senior talent",
      "example": "Founder hiring a head of engineering in Riyadh",
      "seed": "I'm hiring a head of engineering in Riyadh and want to reach strong candidates who aren't actively applying"
    },
    {
      "id": "partner",
      "icon": "handshake",
      "name": "Win partners",
      "example": "Cold-chain startup seeking logistics distributors",
      "seed": "We're looking for distribution partners in Saudi logistics and cold chain"
    },
    {
      "id": "enter-market",
      "icon": "flag",
      "name": "Enter Saudi",
      "example": "UAE health-tech landing its first clinic pilot",
      "seed": "We're entering the Saudi market and need our first pilot customers among private clinic groups"
    },
    {
      "id": "hire-me",
      "icon": "user-check",
      "name": "Land your next role",
      "example": "Product lead targeting fintech leadership roles",
      "seed": "I'm a product leader looking for a VP or head of product role at Saudi fintech companies"
    },
    {
      "id": "invest",
      "icon": "sprout",
      "name": "Raise your round",
      "example": "Seed-stage B2B SaaS raising in Riyadh",
      "seed": "We're a Riyadh B2B SaaS startup raising a seed round and want to meet active Saudi seed investors"
    }
  ]
};
