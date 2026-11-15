import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { AdminLoginForm } from "./login-form";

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
    <div className="flex min-h-svh flex-col items-center justify-center px-5">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <p className="font-wordmark text-wordmark tracking-wordmark">{siteConfig.name}</p>
          <p className="mt-1 text-sm text-muted-foreground">Internal console — admins only.</p>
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
    </div>
  );
}
