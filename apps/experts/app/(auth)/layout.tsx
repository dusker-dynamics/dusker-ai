import Link from "next/link";
import { DuskerBrand } from "@/components/ui/brand";
import { siteConfig } from "@/config/site";

/** Centered auth shell: wordmark, quiet card, support link. */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="platform-wash flex min-h-svh flex-col bg-background">
      <header className="flex h-16 shrink-0 items-center border-b border-border px-4 sm:px-8">
        <Link href="/" aria-label="Dusker home" className="inline-flex">
          <DuskerBrand />
        </Link>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-8 sm:py-16">
        <div className="w-full max-w-[440px] rounded-panel border border-border bg-surface-raised p-6 sm:p-8">
          {children}
        </div>
      </main>
      <footer className="px-5 pb-6 text-center text-[13px] text-subtle-foreground">
        Trouble signing in? Contact{" "}
        <a
          href={`mailto:${siteConfig.supportEmail}`}
          className="underline underline-offset-2 hover:text-foreground"
        >
          {siteConfig.supportEmail}
        </a>
      </footer>
    </div>
  );
}
