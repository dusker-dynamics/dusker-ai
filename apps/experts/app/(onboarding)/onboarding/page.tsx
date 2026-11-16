import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/services/auth.service";

/** Sends the user to the step they last stopped at. */
export default async function OnboardingPage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.onboarding_completed_at) redirect("/home");

  if (profile.onboarding_step >= 3) redirect("/onboarding/work-authorization");
  if (profile.onboarding_step >= 2) redirect("/onboarding/phone");
  redirect("/onboarding/profile");
}
