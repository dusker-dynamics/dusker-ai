import type { Metadata } from "next";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = { title: "Create account" };

export default async function SignupPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-[22px] font-medium tracking-[-0.02em]">Create your account</h1>
        <p className="text-sm text-muted-foreground">
          One profile, every opportunity at Dusker Experts.
        </p>
      </div>
      <SignupForm next={next} />
    </div>
  );
}
