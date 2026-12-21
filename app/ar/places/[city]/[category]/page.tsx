import type { Metadata } from "next";
import { PlacePageView, placePageMetadata } from "@/components/site/PlacePages";

export const dynamic = "force-dynamic";

type P = { params: Promise<{ city: string; category: string }> };

export function generateMetadata({ params }: P): Promise<Metadata> {
  return placePageMetadata(params, "ar");
}

/** A directory page, e.g. Cafés in Riyadh (lib/site/place-pages.ts). */
export default function Page({ params }: P) {
  return <PlacePageView params={params} lang="ar" />;
}
