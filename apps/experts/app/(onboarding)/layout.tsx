import type { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/card";
import { getCurrentProfile } from "@/services/auth.service";
import { signOutAction } from "@/app/(auth)/actions";
import { OnboardingNavigation } from "@/components/auth/onboarding-navigation";

export const metadata: Metadata = { title: "Set up your profile" };
export const dynamic = "force-dynamic";

export default async function OnboardingLayout({ children }: { children: React.ReactNode }) {
  const profile = await getCurrentProfile();
  return <div className="flex min-h-svh flex-col bg-background">
    <OnboardingNavigation completed={Boolean(profile?.onboarding_completed_at)} reached={profile?.onboarding_step ?? 1} />
    <main className="flex flex-1 items-start justify-center px-4 py-8 sm:px-8">
      <Card className="w-full max-w-2xl"><CardContent>{children}</CardContent></Card>
    </main>
    <footer className="border-t border-border px-5 py-3"><form action={signOutAction}><button type="submit" className="min-h-11 text-sm text-muted-foreground underline-offset-4 hover:underline">Sign out</button></form></footer>
  </div>;
}
