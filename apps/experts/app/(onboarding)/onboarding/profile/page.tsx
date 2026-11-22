import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/services/auth.service";
import { getOnboardingStartData } from "@/services/profile.service";
import { OnboardingProfileForm } from "./onboarding-profile-form";
import { flowDestination, withReturnPath } from "@/lib/navigation";

export const dynamic = "force-dynamic";

export default async function OnboardingProfilePage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const profile = await getCurrentProfile();
  if (!profile) redirect(withReturnPath("/login", next));
  if (profile.onboarding_completed_at) redirect(flowDestination(next));

  const data = await getOnboardingStartData();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-[22px] font-medium tracking-[-0.02em]">Tell us about yourself</h1>
        <p className="text-sm text-muted-foreground">
          Start with the basics — you can fill in the rest of your profile any time.
        </p>
      </div>
      <OnboardingProfileForm
        next={flowDestination(next)}
        fullName={data.profile.full_name ?? ""}
        email={data.profile.email}
        linkedinUrl={data.profile.linkedin_url ?? ""}
        linkedinNoAccount={data.profile.linkedin_no_account ?? false}
        noResume={data.profile.has_no_resume ?? false}
        activeResume={data.activeResume}
        education={data.education}
        workExperience={data.workExperience}
      />
    </div>
  );
}
