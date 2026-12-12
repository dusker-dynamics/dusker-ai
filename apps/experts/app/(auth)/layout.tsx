import Link from "next/link";
import { ThemeSelect } from "@repo/ui/theme-select";
import { Card, CardContent } from "@/components/ui/card";
import { DuskerBrand } from "@/components/ui/brand";
import { siteConfig } from "@/config/site";

/** Centered auth shell: wordmark, quiet card, support link. */
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="flex h-(--platform-header-height) shrink-0 items-center justify-between gap-4 border-b border-border bg-background px-4 sm:px-8">
        <Link href="/" aria-label="Dusker AI home" className="inline-flex">
          <DuskerBrand />
        </Link>
        <ThemeSelect />
      </header>
      <main className="mx-auto flex w-full max-w-[1320px] flex-1 items-center justify-center px-5 py-12 sm:px-8 sm:py-20 lg:px-10">
        <Card className="w-full max-w-md"><CardContent>{children}</CardContent></Card>
      </main>
      <footer className="px-5 pb-6 text-center text-[13px] text-subtle-foreground">
        Need a hand?{" "}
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
