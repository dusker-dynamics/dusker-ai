import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-[22px] font-medium tracking-[-0.02em]">Welcome back</h1>
        <p className="text-sm text-muted-foreground">
          Sign in to explore opportunities and manage your applications.
        </p>
      </div>
      {params.error === "auth_failed" ? (
        <p role="alert" className="rounded-control border border-destructive/40 bg-destructive/5 px-3 py-2 text-[13px] text-destructive">
          The sign-in link expired. Please sign in again.
        </p>
      ) : null}
      {params.error === "missing_code" ? (
        <p role="alert" className="rounded-control border border-destructive/40 bg-destructive/5 px-3 py-2 text-[13px] text-destructive">
          The sign-in link was incomplete. Please sign in again.
        </p>
      ) : null}
      <LoginForm next={params.next} />
    </div>
  );
}
