import Link from "next/link";
import { DuskerBrand } from "@/components/ui/brand";
import { getCurrentProfile } from "@/services/auth.service";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const profile = await getCurrentProfile();
  return (
    <div className="experts-ambient flex min-h-svh flex-col">
      <a href="#public-content" className="skip-link">Skip to content</a>
      <header className="sticky top-0 z-30 border-b border-border/50 bg-transparent backdrop-blur-md">
        <div className="mx-auto flex min-h-20 w-full max-w-[1320px] flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-2 sm:px-8 lg:px-10">
          <Link href="/" aria-label="Dusker home" className="inline-flex">
            <DuskerBrand />
          </Link>
          <nav aria-label="Public navigation" className="flex items-center gap-2 text-sm sm:gap-4">
            <Link href="/#opportunities" className="inline-flex min-h-11 items-center text-muted-foreground hover:text-foreground">
              Browse
            </Link>
            <Link
              href={profile?.status === "active" ? "/home" : "/login"}
              className="inline-flex h-11 items-center rounded-control border border-border-strong px-3 font-medium hover:bg-surface-hover"
            >
              {profile?.status === "active" ? "My workspace" : "Sign in"}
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
