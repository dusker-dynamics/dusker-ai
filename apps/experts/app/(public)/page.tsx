import type { Metadata } from "next";
import { PublicBrowser } from "@/components/explore/public-browser";
import type { PublicSearchParams } from "@/lib/opportunity-filters";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Explore opportunities", description: "Browse expert opportunities at Dusker AI. Read role requirements, location, and compensation before applying.", alternates: { canonical: "/" } };

export default async function LandingPage({ searchParams }: { searchParams: Promise<PublicSearchParams> }) {
  return <PublicBrowser params={await searchParams} />;
}
