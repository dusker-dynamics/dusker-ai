import type { Metadata } from "next";
import { getCurrentProfile } from "@/services/auth.service";
import { VerifyPhoneForm } from "./verify-phone-form";

export const metadata: Metadata = { title: "Verify your phone" };

export default async function VerifyPhonePage() {
  const profile = await getCurrentProfile();
  // Inside onboarding, verification continues the wizard; afterwards it
  // simply returns home.
  const inOnboarding = Boolean(profile && !profile.onboarding_completed_at);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-[22px] font-medium tracking-[-0.02em]">Verify your phone</h1>
        <p className="text-sm text-muted-foreground">
          Phone verification is required before submitting applications. It
          enables text notifications about your applications.
        </p>
      </div>
      <VerifyPhoneForm
        initialPhone={profile?.phone ?? ""}
        nextPath={inOnboarding ? "/onboarding" : "/home"}
      />
    </div>
  );
}
