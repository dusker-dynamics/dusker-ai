import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/services/auth.service";
import { getOnboardingStartData, updateProfileFields } from "@/services/profile.service";
import { WorkAuthorizationForm } from "./work-authorization-form";
import { flowDestination, withReturnPath } from "@/lib/navigation";

export const dynamic = "force-dynamic";

export default async function OnboardingWorkAuthorizationPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const profile = await getCurrentProfile();
  if (!profile) redirect(withReturnPath("/login", next));
  if (profile.onboarding_completed_at) redirect(flowDestination(next));

  const step = profile.onboarding_step ?? 1;
  // Reachable once phone is verified (step 2 done) or the marker is already set.
  if (step < 3 && !profile.phone_verified_at) redirect(withReturnPath("/onboarding", next));
  if (step < 3) {
    await updateProfileFields({ onboarding_step: 3 });
  }

  const data = await getOnboardingStartData();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-[22px] font-medium tracking-[-0.02em]">Work authorization</h1>
        <p className="text-sm text-muted-foreground">
          Tell us where you&apos;ll be working from and sign the legal attestation.
        </p>
      </div>
      <WorkAuthorizationForm location={data.location} next={flowDestination(next)} />
    </div>
  );
}
