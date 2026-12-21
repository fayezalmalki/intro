import type { Metadata } from "next";
import { PlacesHub, placesHubMetadata } from "@/components/site/PlacePages";

export const dynamic = "force-dynamic";
export const metadata: Metadata = placesHubMetadata("en");

/** The directory hub: every built list, city by city (lib/site/place-pages.ts). */
export default function Page() {
  return <PlacesHub lang="en" />;
}
