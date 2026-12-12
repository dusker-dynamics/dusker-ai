import Link from "next/link";
import { ThemeSelect } from "@repo/ui/theme-select";
import { Workspace } from "@/components/layout/workspace";
import { buttonVariants } from "@/components/ui/shadcn/button";
import { cn } from "@/lib/utils";
import { DuskerBrand, DuskerMark } from "@/components/ui/brand";
import { getCurrentProfile } from "@/services/auth.service";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const profile = await getCurrentProfile();
  if (profile?.status === "active" && profile.onboarding_completed_at) {
    return <Workspace profile={profile}>{children}</Workspace>;
  }
  return (
    <div className="flex min-h-svh flex-col">
      <a href="#public-content" className="skip-link">Skip to content</a>
      <header className="sticky top-0 z-30 h-(--platform-header-height) border-b border-border bg-background">
        <div className="mx-auto flex h-full w-full max-w-6xl items-center justify-between gap-2 px-4 sm:px-8">
          <Link href="/" aria-label="Dusker AI home" className="inline-flex">
            <span className="min-[360px]:hidden"><DuskerMark /></span>
            <span className="hidden min-[360px]:inline-flex"><DuskerBrand /></span>
          </Link>
          <nav aria-label="Public navigation" className="flex items-center gap-2 text-sm sm:gap-4">
            <ThemeSelect />
            <Link href="/#opportunities" className="hidden min-h-11 items-center text-muted-foreground hover:text-foreground sm:inline-flex">
              Browse
            </Link>
            <Link
              href={profile?.status === "active" ? "/home" : "/login"}
              className={cn(buttonVariants(), "rounded-control")}
            >
              {profile?.status === "active" ? "Continue" : "Sign in"}
            </Link>
          </nav>
        </div>
      </header>
      <main id="public-content" tabIndex={-1} className="flex-1 outline-none">{children}</main>
      <footer className="border-t border-border py-8">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-5 text-[13px] text-muted-foreground sm:px-8">
          <p>© {new Date().getFullYear()} Dusker AI — Expert marketplace</p>
          <p>
            One profile. More opportunities.
          </p>
        </div>
      </footer>
    </div>
  );
}
