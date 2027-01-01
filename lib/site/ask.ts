import { cleanDomain } from "@/lib/pending";
import { PLACE_CATEGORIES } from "./place-pages";

/**
 * The front door has one search box (components/site/HeroSearch.tsx) and
 * several free tools behind it. This decides which one a typed line is for:
 *
 *  - a website            → read the company
 *  - a role anywhere      → who holds this role
 *  - a kind of local spot → places on the map
 *  - anything else        → "wide": a sector or a goal, which needs the full
 *    search behind sign-in. The box says so; it never guesses.
 *
 * Pure and word-based, so it is instant and testable against the 100 examples.
 */
export type Ask = { tool: "company"; domain: string } | { tool: "people" } | { tool: "places" } | { tool: "wide" };

/** Same letters, whatever the keyboard: case, accents, tashkeel, alef, ta marbuta, ya. */
const fold = (v: string) =>
  v.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u064B-\u065F\u0640]/g, "")
    .replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");

const words = (v: string) => fold(v).split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/** An Arabic word also counts without its leading و / ال / لل / ب: «والمقاهي» is «مقاهي». */
const forms = (w: string) => [w, w.replace(/^[وبل]?ال/, ""), w.replace(/^لل/, ""), w.replace(/^و/, "")];

const set = (s: string) => new Set(s.split(/\s+/).filter(Boolean).flatMap((w) => words(w)));

const ROLES = set(`
  ceo cfo cto coo cio cmo cpo chro ciso vp svp evp chief head heads director directors manager managers
  owner owners founder founders cofounder president officer officers lead leads buyer buyers counsel
  مدير مديره مدراء مديرين رئيس رئيسه رؤساء مالك مالكه ملاك مؤسس مؤسسين مسؤول مسؤولين مسوول نائب صاحب اصحاب مستشار مستشارين
`);

const PLACES = new Set([
  ...PLACE_CATEGORIES.flatMap((c) => [...words(c.qEn), ...words(c.en), ...words(c.qAr), ...words(c.ar)]).map((w) => w.replace(/^ال/, "")),
  ...set(`
    cafe cafes coffeeshop roastery roasteries restaurant bakery clinic dentist dentists pharmacy gym salon salons spa barbershop hotel
    garage workshop workshops school nursery kindergarten florist laundry store stores shop supermarket supermarkets grocery groceries physiotherapy hall halls
    مقهي مقاهي كافيه كافيهات كوفي محمصه محامص مطعم مخبز مخابز عياده عيادات مجمعات صيدليه نادي نوادي صالونات حلاق حلاقين
    فندق فنادق ورش ورشه مدرسه مدارس حضانه روضه محل محلات متجر متاجر سوبرماركت بقاله بقالات مغاسل مغسله معرض معارض قاعه قاعات
  `),
]);
// Words in the category names that say nothing about a place on their own.
for (const w of ["and", "real", "estate", "private", "medical", "car", "services", "service", "offices", "agencies", "spaces", "space", "pet", "طبي", "طبيه", "الطبيه", "عمل", "العمل", "مشتركه", "المشتركه", "اطفال", "الاطفال", "مختصه", "المختصه", "مكتب", "مكاتب", "سيارات", "السيارات", "ملابس", "الملابس", "حيوانات", "اليفه"]) PLACES.delete(w);
// Two-word kinds whose words are too common to match alone.
const PLACE_PHRASES = ["real estate offices", "real estate agencies", "coworking spaces", "coworking space", "car wash", "مكتب عقار", "مكاتب عقار", "مكاتب العقار", "مساحه عمل", "مساحات عمل", "مساحات العمل", "مجمع طبي", "علاج طبيعي"];

export function routeAsk(text: string): Ask {
  const t = text.trim();
  const domain = t.includes(" ") ? null : cleanDomain(t);
  if (domain) return { tool: "company", domain };
  const has = (dict: Set<string>) => words(t).some((w) => forms(w).some((f) => dict.has(f)));
  if (has(ROLES)) return { tool: "people" };
  const line = fold(t);
  if (has(PLACES) || PLACE_PHRASES.some((p) => line.includes(fold(p)))) return { tool: "places" };
  return { tool: "wide" };
}
