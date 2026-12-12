import type { Metadata } from "next";
import { AdminLoginForm } from "./login-form";
import { DuskerBrand } from "@/components/ui/brand";
import { ThemeSelect } from "@repo/ui/theme-select";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { FormError } from "@/components/ui/form-error";

export const metadata: Metadata = { title: "Console sign in" };

const ERRORS: Record<string, string> = {
  forbidden: "This account does not have console access.",
  banned: "This account is banned.",
  not_configured:
    "Supabase environment variables are missing on this deployment.",
  auth_failed: "The sign-in link expired. Please sign in again.",
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="flex min-h-svh flex-col bg-background">
      <header className="flex h-(--platform-header-height) shrink-0 items-center justify-between gap-4 border-b border-border bg-background px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <DuskerBrand />
          <span className="hidden border-l border-border pl-3 text-sm text-muted-foreground sm:block">
            Admin console
          </span>
        </div>
        <ThemeSelect />
      </header>
      <div className="grid flex-1 place-items-center px-4 py-8">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <h1 className="text-xl font-semibold tracking-tight">
              Admin sign in
            </h1>
            <p className="admin-page-description">
              Manage opportunities, review applications, and support your
              experts.
            </p>
          </CardHeader>
          <CardContent>
            {params.error && Object.hasOwn(ERRORS, params.error) && (
              <FormError message={ERRORS[params.error] ?? null} />
            )}
            <AdminLoginForm next={params.next} />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
