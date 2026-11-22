import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/services/auth.service";
import { updateProfileFields } from "@/services/profile.service";
import { VerifyPhoneForm } from "@/components/auth/verify-phone-form";
import { safeReturnPath } from "@/lib/navigation";

export const dynamic = "force-dynamic";

export default async function OnboardingPhonePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  const { next } = await searchParams;
  const destination = safeReturnPath(next);
  const returnPath = destination.split(/[?#]/)[0] ?? "/home";
  const nextPath =
    returnPath === "/verify-phone" || returnPath.startsWith("/onboarding")
      ? "/home"
      : destination;
  const onboardingComplete = Boolean(profile.onboarding_completed_at);
  if (onboardingComplete && profile.phone_verified_at) redirect(nextPath);

  // Already verified (e.g. via the standalone gate earlier)? Advance to
  // the final step instead of asking again.
  if (profile.phone_verified_at) {
    if ((profile.onboarding_step ?? 1) < 3) {
      await updateProfileFields({ onboarding_step: 3 });
    }
    redirect("/onboarding/work-authorization");
  }

  if (!onboardingComplete && (profile.onboarding_step ?? 1) < 2)
    redirect("/onboarding");

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-[22px] font-medium tracking-[-0.02em]">
          Verify your phone
        </h1>
        <p className="text-sm text-muted-foreground">
          We&apos;ll text you a 6-digit code to confirm your number (India
          only).
        </p>
      </div>
      <VerifyPhoneForm
        initialPhone={profile.phone ?? ""}
        nextPath={
          onboardingComplete ? nextPath : "/onboarding/work-authorization"
        }
        advanceStepTo={onboardingComplete ? undefined : 3}
      />
    </div>
  );
}
