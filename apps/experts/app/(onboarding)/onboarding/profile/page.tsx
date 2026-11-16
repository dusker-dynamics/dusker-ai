import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/services/auth.service";
import { getOnboardingStartData } from "@/services/profile.service";
import { OnboardingProfileForm } from "./onboarding-profile-form";

export const dynamic = "force-dynamic";

export default async function OnboardingProfilePage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.onboarding_completed_at) redirect("/home");
  if ((profile.onboarding_step ?? 1) > 1) redirect("/onboarding");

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
