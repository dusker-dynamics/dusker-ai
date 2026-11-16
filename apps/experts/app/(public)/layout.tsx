import Link from "next/link";
import { DuskerBrand } from "@/components/ui/brand";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="sticky top-0 z-30 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" aria-label="Dusker home" className="inline-flex">
            <DuskerBrand />
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/explore" className="text-muted-foreground hover:text-foreground">
              Explore
            </Link>
            <Link
              href="/login"
              className="inline-flex h-10 items-center rounded-control border border-border-strong px-4 font-medium hover:bg-surface-hover"
            >
              Sign in
            </Link>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-border py-8">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-2 px-5 text-[13px] text-muted-foreground sm:px-8">
          <p>© {new Date().getFullYear()} Dusker AI — Expert marketplace</p>
          <p>
            One reusable profile. Apply once, work anywhere.
          </p>
        </div>
      </footer>
    </div>
  );
}
