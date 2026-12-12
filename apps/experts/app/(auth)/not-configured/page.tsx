import type { Metadata } from "next";

export const metadata: Metadata = { title: "Setup required" };

export default function NotConfiguredPage() {
  return (
    <div className="flex min-w-0 flex-col items-start gap-4">
      <h1 className="text-2xl font-medium tracking-tight">Platform setup required</h1>
      <p className="max-w-full wrap-anywhere text-sm text-muted-foreground">
        Supabase environment variables are not configured for this deployment.
        Add <code className="rounded bg-muted px-1 py-0.5 font-mono text-[13px]">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
        and <code className="rounded bg-muted px-1 py-0.5 font-mono text-[13px]">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
        to continue.
      </p>
      <a
        href="/login"
        className="inline-flex min-h-11 items-center text-sm font-medium text-foreground underline underline-offset-2"
      >
        Try signing in anyway
      </a>
    </div>
  );
}
