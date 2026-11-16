import Link from "next/link";
import { getCurrentProfile } from "@/services/auth.service";
import { siteConfig } from "@/config/site";
import { signOutAction } from "@/app/(auth)/actions";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Set up your profile" };

export const dynamic = "force-dynamic";

/**
 * Three-step onboarding wizard (Mercor-style): wordmark top-center,
 * back arrow top-left, step indicator, segmented progress bar, and a quiet
 * sign-out in the bottom-left corner.
 */
export default async function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getCurrentProfile();
  const step = Math.min(Math.max(profile?.onboarding_step ?? 1, 1), 3);

  const backHref =
    step >= 3
      ? "/onboarding/phone"
      : step === 2
        ? "/onboarding/profile"
        : null;

  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="grid h-16 grid-cols-[1fr_auto_1fr] items-center px-5">
        <div>
          {backHref ? (
            <Link
              href={backHref}
              aria-label="Back"
              className="inline-flex size-9 items-center justify-center rounded-control text-muted-foreground hover:bg-surface-hover hover:text-foreground"
            >
              ←
            </Link>
          ) : null}
        </div>
        <Link
          href="/"
          className="font-wordmark text-wordmark tracking-wordmark text-foreground"
        >
          {siteConfig.name}
        </Link>
        <span className="justify-self-end text-[13px] text-subtle-foreground">
          Step {step} of 3
        </span>
      </header>

      <div className="mx-auto w-full max-w-xl px-5">
        <div aria-hidden="true" className="flex items-center gap-2">
          {[1, 2, 3].map((index) => (
            <span
              key={index}
              className={`h-1.5 flex-1 rounded-full ${
                index <= step ? "bg-primary" : "bg-muted"
              }`}
            />
          ))}
        </div>
      </div>

      <main className="flex flex-1 justify-center px-5 pb-16 pt-10">
        <div className="w-full max-w-xl">{children}</div>
      </main>

      <footer className="px-5 pb-5">
        <form action={signOutAction}>
          <button
            type="submit"
            className="text-[13px] text-subtle-foreground underline-offset-2 hover:text-foreground hover:underline"
          >
            Sign out
          </button>
        </form>
      </footer>
    </div>
  );
}
