import type { Metadata } from "next";
import { getCurrentProfile } from "@/services/auth.service";
import { signOutAction } from "@/app/(auth)/actions";
import { OnboardingNavigation } from "@/components/auth/onboarding-navigation";

export const metadata: Metadata = { title: "Set up your profile" };
export const dynamic = "force-dynamic";

export default async function OnboardingLayout({ children }: { children: React.ReactNode }) {
  const profile = await getCurrentProfile();
  return <div className="platform-wash flex min-h-svh flex-col bg-background">
    <OnboardingNavigation completed={Boolean(profile?.onboarding_completed_at)} reached={profile?.onboarding_step ?? 1} />
    <main className="flex flex-1 justify-center px-4 py-8 sm:px-8">
      <div className="w-full max-w-2xl rounded-panel border border-border bg-surface-raised p-4 sm:p-8">{children}</div>
    </main>
    <footer className="px-5 pb-5"><form action={signOutAction}><button type="submit" className="min-h-11 text-sm text-muted-foreground underline-offset-4 hover:underline">Sign out</button></form></footer>
  </div>;
}
