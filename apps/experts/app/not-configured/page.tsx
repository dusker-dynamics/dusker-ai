import type { Metadata } from "next";

export const metadata: Metadata = { title: "Setup required" };

export default function NotConfiguredPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 px-5 text-center">
      <h1 className="text-[22px] font-medium tracking-[-0.02em]">Platform setup required</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        Supabase environment variables are not configured for this deployment.
        Add <code className="rounded bg-muted px-1 py-0.5 font-mono text-[13px]">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
        and <code className="rounded bg-muted px-1 py-0.5 font-mono text-[13px]">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
        to continue.
      </p>
      <a
        href="/login"
        className="text-[13px] font-medium text-foreground underline underline-offset-2"
      >
        Try signing in anyway
      </a>
    </div>
  );
}
