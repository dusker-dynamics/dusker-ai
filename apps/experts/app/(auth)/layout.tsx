import Link from "next/link";
import { siteConfig } from "@/config/site";

/** Centered auth shell: wordmark, quiet card, support link. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="flex h-16 items-center px-5">
        <Link
          href="/login"
          className="font-wordmark text-wordmark tracking-wordmark text-foreground"
        >
          {siteConfig.name}
        </Link>
      </header>
      <main className="flex flex-1 items-center justify-center px-5 pb-24">
        <div className="w-full max-w-sm">{children}</div>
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
