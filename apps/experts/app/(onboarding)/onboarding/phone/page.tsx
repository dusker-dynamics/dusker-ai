import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/services/auth.service";
import { updateProfileFields } from "@/services/profile.service";
import { VerifyPhoneForm } from "@/components/auth/verify-phone-form";
import { flowDestination, withReturnPath } from "@/lib/navigation";
import Link from "next/link";
import { buttonClass } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function OnboardingPhonePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const profile = await getCurrentProfile();
  if (!profile) redirect(withReturnPath("/login", next));
  const nextPath = flowDestination(next);
  const onboardingComplete = Boolean(profile.onboarding_completed_at);
  if (onboardingComplete && profile.phone_verified_at) redirect(nextPath);

  // Already verified (e.g. via the standalone gate earlier)? Advance to
  // the final step instead of asking again.
  if (profile.phone_verified_at) {
    if ((profile.onboarding_step ?? 1) < 3) {
      await updateProfileFields({ onboarding_step: 3 });
    }
    return <div className="flex flex-col gap-4"><h1 className="page-heading">Phone verified</h1><p className="text-sm text-muted-foreground">Your phone is verified. Continue to confirm your working location.</p><Link href={withReturnPath("/onboarding/work-authorization", nextPath)} className={buttonClass("primary", "md", "self-start")}>Continue</Link></div>;
  }

  if (!onboardingComplete && (profile.onboarding_step ?? 1) < 2)
    redirect(withReturnPath("/onboarding", nextPath));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-[22px] font-medium tracking-[-0.02em]">
          Verify your phone
        </h1>
        <p className="text-sm text-muted-foreground">
          We&apos;ll send you a 6-digit code on WhatsApp to confirm your number
          (India only).
        </p>
      </div>
      <VerifyPhoneForm
        initialPhone={profile.phone ?? ""}
        nextPath={
          onboardingComplete ? nextPath : withReturnPath("/onboarding/work-authorization", nextPath)
        }
        advanceStepTo={onboardingComplete ? undefined : 3}
      />
    </div>
  );
}
