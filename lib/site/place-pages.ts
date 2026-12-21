import type { Place } from "@/lib/sourcing/treg";
import type { ToolLang } from "./tools";

/**
 * Directory pages: "Cafés in Riyadh" at /places/riyadh/cafes (Arabic at
 * /ar/places/riyadh/cafes), one per category and city in the grid below.
 *
 * Built overnight from a maps search (lib/place-pages-build.ts), never when a
 * crawler visits, and stored in D1 (place_pages). A page with fewer than
 * MIN_PLACES real results stays out of the sitemap and is marked noindex.
 * Businesses only: no person's name is shown.
 */

export const MIN_PLACES = 5;
/** Places shown on a page. */
export const PAGE_PLACES = 20;
/** A page is rebuilt at most this often. */
export const REFRESH_DAYS = 30;
/** Pages built a night, both languages each (~$0.0006 a page). */
export const BUILD_NIGHTLY = 60;

export interface PlaceCity { id: string; en: string; ar: string }
export interface PlaceCategory {
  id: string;
  /** Plural, as in a title: "Cafés", "مقاهي". */
  en: string; ar: string;
  /** What the maps search is for, before " in <city>". */
  qEn: string; qAr: string;
}

export const PLACE_CITIES: PlaceCity[] = [
  { id: "riyadh", en: "Riyadh", ar: "الرياض" },
  { id: "jeddah", en: "Jeddah", ar: "جدة" },
  { id: "dammam", en: "Dammam", ar: "الدمام" },
  { id: "khobar", en: "Khobar", ar: "الخبر" },
  { id: "makkah", en: "Makkah", ar: "مكة" },
  { id: "madinah", en: "Madinah", ar: "المدينة المنورة" },
  { id: "taif", en: "Taif", ar: "الطائف" },
  { id: "abha", en: "Abha", ar: "أبها" },
];

export const PLACE_CATEGORIES: PlaceCategory[] = [
  { id: "cafes", en: "Cafés", ar: "مقاهي", qEn: "Cafes", qAr: "مقاهي" },
  { id: "specialty-coffee", en: "Specialty coffee shops", ar: "مقاهي القهوة المختصة", qEn: "Specialty coffee", qAr: "قهوة مختصة" },
  { id: "restaurants", en: "Restaurants", ar: "مطاعم", qEn: "Restaurants", qAr: "مطاعم" },
  { id: "bakeries", en: "Bakeries", ar: "مخابز", qEn: "Bakeries", qAr: "مخابز" },
  { id: "dental-clinics", en: "Dental clinics", ar: "عيادات الأسنان", qEn: "Dental clinics", qAr: "عيادات أسنان" },
  { id: "medical-clinics", en: "Medical clinics", ar: "المجمعات الطبية", qEn: "Medical clinics", qAr: "مجمع طبي" },
  { id: "pharmacies", en: "Pharmacies", ar: "صيدليات", qEn: "Pharmacies", qAr: "صيدليات" },
  { id: "gyms", en: "Gyms", ar: "نوادي رياضية", qEn: "Gyms", qAr: "نادي رياضي" },
  { id: "beauty-salons", en: "Beauty salons", ar: "صالونات تجميل", qEn: "Beauty salons", qAr: "صالون تجميل" },
  { id: "barbershops", en: "Barbershops", ar: "صالونات حلاقة", qEn: "Barbershops", qAr: "صالون حلاقة" },
  { id: "hotels", en: "Hotels", ar: "فنادق", qEn: "Hotels", qAr: "فنادق" },
  { id: "car-repair", en: "Car repair shops", ar: "ورش السيارات", qEn: "Car repair shops", qAr: "ورشة سيارات" },
  { id: "real-estate-offices", en: "Real estate offices", ar: "مكاتب العقار", qEn: "Real estate agencies", qAr: "مكتب عقار" },
  { id: "private-schools", en: "Private schools", ar: "المدارس الأهلية", qEn: "Private schools", qAr: "مدارس أهلية" },
  { id: "nurseries", en: "Nurseries", ar: "حضانات الأطفال", qEn: "Nurseries and kindergartens", qAr: "حضانة أطفال" },
  { id: "coworking-spaces", en: "Coworking spaces", ar: "مساحات العمل المشتركة", qEn: "Coworking spaces", qAr: "مساحة عمل مشتركة" },
  { id: "flower-shops", en: "Flower shops", ar: "محلات الورد", qEn: "Flower shops", qAr: "محل ورد" },
  { id: "optical-shops", en: "Optical shops", ar: "محلات النظارات", qEn: "Optical stores", qAr: "محل نظارات" },
  { id: "laundries", en: "Laundries", ar: "مغاسل الملابس", qEn: "Laundry services", qAr: "مغسلة ملابس" },
  { id: "pet-shops", en: "Pet shops", ar: "محلات الحيوانات الأليفة", qEn: "Pet shops", qAr: "محل حيوانات أليفة" },
];

export const placeCity = (id: string) => PLACE_CITIES.find((c) => c.id === id);
export const placeCategory = (id: string) => PLACE_CATEGORIES.find((c) => c.id === id);

/** Every page in the grid, city by city. */
export function allPlacePages(): { city: PlaceCity; category: PlaceCategory }[] {
  return PLACE_CITIES.flatMap((city) => PLACE_CATEGORIES.map((category) => ({ city, category })));
}

export function placePath(city: string, category: string, lang: ToolLang): string {
  return `${lang === "ar" ? "/ar" : ""}/places/${city}/${category}`;
}
export const placesHubPath = (lang: ToolLang) => (lang === "ar" ? "/ar/places" : "/places");

/** The maps search a page is built from: "Cafes in Riyadh", "مقاهي في الرياض". */
export function placeQuery(city: PlaceCity, category: PlaceCategory, lang: ToolLang): string {
  return lang === "ar" ? `${category.qAr} في ${city.ar}` : `${category.qEn} in ${city.en}`;
}

/** The Find places tool, prefilled with the same search, for a fresh run. */
export function placeToolHref(city: PlaceCity, category: PlaceCategory, lang: ToolLang): string {
  return `${lang === "ar" ? "/ar" : "/"}?${new URLSearchParams({ run: "places", q: placeQuery(city, category, lang) })}#places`;
}

/** Best first: rating weighted by how many reviews back it, so 4.9 from 3 reviews doesn't top 4.6 from 2,000. */
export function rankPlaces(places: Place[]): Place[] {
  const score = (p: Place) => (p.rating ?? 0) * Math.log10(10 + (p.reviews ?? 0));
  const seen = new Set<string>();
  return places
    .filter((p) => {
      const key = (p.placeId ?? `${p.name}|${p.address ?? ""}`).toLowerCase();
      if (!p.name || seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => score(b) - score(a))
    .slice(0, PAGE_PLACES);
}

/** Only what a page shows, so a stored row carries no phone numbers or provider extras. */
export function pagePlace(p: Place): Place {
  const { name, address, category, rating, reviews, website, mapsUrl, lat, lng } = p;
  return Object.fromEntries(Object.entries({ name, address, category, rating, reviews, website, mapsUrl, lat, lng }).filter(([, v]) => v !== undefined && v !== null && v !== "")) as unknown as Place;
}

const MONTHS_AR = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export function monthYear(iso: string, lang: ToolLang): string {
  const d = new Date(iso);
  return `${(lang === "ar" ? MONTHS_AR : MONTHS_EN)[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export const PLACE_COPY = {
  en: {
    hubTitle: "Saudi business directory by city | Intro",
    hubDescription: "Cafés, clinics, gyms, salons, schools and more in Riyadh, Jeddah, Dammam and other Saudi cities, ranked by rating and reviews and refreshed monthly.",
    hubEyebrow: "Directory",
    hubHeading: "Local businesses in Saudi Arabia, by city",
    hubSub: "Each list is built from a maps search, ranked by rating and how many reviews back it, and refreshed every month.",
    title: (cat: string, city: string) => `Best ${cat.toLowerCase()} in ${city}, ranked by rating | Intro`,
    heading: (cat: string, city: string) => `${cat} in ${city}`,
    description: (cat: string, city: string, n: number) => `The ${n} best-rated ${cat.toLowerCase()} in ${city}, with ratings, reviews, area and website. Updated monthly. Save them as leads or run a fresh search, free.`,
    sub: (cat: string, city: string, n: number, when: string) => `${n} ${cat.toLowerCase()} in ${city}, ranked by rating and the number of reviews behind it. Updated ${when}.`,
    eyebrow: "Directory",
    reviews: (n: number) => `${n.toLocaleString("en")} reviews`,
    website: "Website",
    maps: "Google Maps",
    fresh: "Run a fresh search",
    reach: "Save them as leads and reach them",
    otherCities: (cat: string) => `${cat} in other cities`,
    otherCategories: (city: string) => `More in ${city}`,
    all: "All cities and categories",
    soon: "Being built",
    method: "How this list is made: a maps search for the category in the city, duplicates removed, ranked by rating weighted by review count. Intro isn't affiliated with these businesses.",
    crumbs: "Directory",
  },
  ar: {
    hubTitle: "دليل الأنشطة التجارية في السعودية حسب المدينة | انترو",
    hubDescription: "مقاهي وعيادات ونوادي وصالونات ومدارس وأكثر في الرياض وجدة والدمام ومدن سعودية أخرى، مرتبة حسب التقييم والمراجعات وتتحدث كل شهر.",
    hubEyebrow: "الدليل",
    hubHeading: "الأنشطة المحلية في السعودية، حسب المدينة",
    hubSub: "كل قائمة مبنية من بحث في الخرائط، ومرتبة حسب التقييم وعدد المراجعات، وتتحدث كل شهر.",
    title: (cat: string, city: string) => `أفضل ${cat} في ${city} حسب التقييم | انترو`,
    heading: (cat: string, city: string) => `${cat} في ${city}`,
    description: (cat: string, city: string, n: number) => `أفضل ${n} من ${cat} في ${city} حسب التقييم، مع عدد المراجعات والحي والموقع الإلكتروني. تتحدث شهريًا. احفظها كعملاء أو ابحث من جديد مجانًا.`,
    sub: (cat: string, city: string, n: number, when: string) => `${n} من ${cat} في ${city}، مرتبة حسب التقييم وعدد المراجعات. آخر تحديث ${when}.`,
    eyebrow: "الدليل",
    reviews: (n: number) => `${n.toLocaleString("ar-SA")} مراجعة`,
    website: "الموقع",
    maps: "خرائط Google",
    fresh: "ابحث من جديد",
    reach: "احفظها كعملاء وتواصل معها",
    otherCities: (cat: string) => `${cat} في مدن ثانية`,
    otherCategories: (city: string) => `المزيد في ${city}`,
    all: "كل المدن والفئات",
    soon: "قيد البناء",
    method: "كيف نبني القائمة: بحث في الخرائط عن الفئة في المدينة، بدون تكرار، ومرتبة حسب التقييم موزونًا بعدد المراجعات. انترو ما له علاقة بهذي الأنشطة.",
    crumbs: "الدليل",
  },
} satisfies Record<ToolLang, unknown>;
