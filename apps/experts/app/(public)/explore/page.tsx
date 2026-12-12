import { getCurrentProfile } from "@/services/auth.service";
import { PublicBrowser } from "@/components/explore/public-browser";
import MemberExplore from "@/components/explore/member-explore";
import type { PublicSearchParams } from "@/lib/opportunity-filters";

export const dynamic = "force-dynamic";

export default async function ExplorePage({ searchParams }: { searchParams: Promise<PublicSearchParams> }) {
  const params = await searchParams;
  const profile = await getCurrentProfile();
  // Retain saved/progress/eligibility controls for existing members. Guests and
  // incomplete accounts can browse without entering the private app layout.
  if (profile?.status === "active" && profile.onboarding_completed_at) {
    const single = Object.fromEntries(Object.entries(params).map(([key, value]) => [key, typeof value === "string" ? value : undefined]));
    return <MemberExplore searchParams={Promise.resolve(single)} />;
  }
  return <PublicBrowser params={params} basePath="/explore" />;
}
