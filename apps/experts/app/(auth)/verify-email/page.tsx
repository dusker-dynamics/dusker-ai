import type { Metadata } from "next";

export const metadata: Metadata = { title: "Confirm your email" };

export default function VerifyEmailPage() {
  return (
    <div className="flex flex-col gap-5 text-center">
      <h1 className="text-[22px] font-medium tracking-[-0.02em]">Check your inbox</h1>
      <p className="text-sm text-muted-foreground">
        We sent a confirmation link to your email address. Open it to activate
        your account, then sign in.
      </p>
      <a
        href="/login"
        className="mx-auto text-[13px] font-medium text-foreground underline underline-offset-2"
      >
        Back to sign in
      </a>
    </div>
  );
}
