import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/services/auth.service";
import { flowDestination, withReturnPath } from "@/lib/navigation";

/** Sends the user to the step they last stopped at. */
export default async function OnboardingPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const profile = await getCurrentProfile();
  if (!profile) redirect(withReturnPath("/login", next));
  if (profile.onboarding_completed_at) redirect(flowDestination(next));

  if (profile.onboarding_step >= 3) redirect(withReturnPath("/onboarding/work-authorization", next));
  if (profile.onboarding_step >= 2) redirect(withReturnPath("/onboarding/phone", next));
  redirect(withReturnPath("/onboarding/profile", next));
}
