import type { Metadata } from "next";
import { AdminLoginForm } from "./login-form";
import { DuskerBrand } from "@/components/ui/brand";

export const metadata: Metadata = { title: "Console sign in" };

const ERRORS: Record<string, string> = {
  forbidden: "This account does not have console access.",
  banned: "This account is banned.",
  not_configured: "Supabase environment variables are missing on this deployment.",
  auth_failed: "The sign-in link expired. Please sign in again.",
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="platform-wash flex min-h-svh flex-col items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-[440px] rounded-panel border border-border bg-surface-raised p-6 sm:p-8">
        <div className="mb-8 flex flex-col items-start gap-2">
          <DuskerBrand />
          <p className="mb-4 text-xs font-medium text-muted-foreground">Admin console</p>
          <h1 className="text-2xl font-medium tracking-tight">Welcome back</h1>
          <p className="text-sm leading-6 text-muted-foreground">Sign in to manage opportunities and support your experts.</p>
        </div>
        {params.error && ERRORS[params.error] ? (
          <p
            role="alert"
            className="mb-4 rounded-control border border-destructive/40 bg-destructive/5 px-3 py-2 text-[13px] text-destructive"
          >
            {ERRORS[params.error]}
          </p>
        ) : null}
        <AdminLoginForm next={params.next} />
      </div>
    </main>
  );
}
