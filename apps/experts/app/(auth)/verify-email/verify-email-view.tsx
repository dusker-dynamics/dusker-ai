"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { resendEmailVerificationAction } from "@/app/(auth)/actions";

type Props = {
  email: string;
  sessionActive: boolean;
  verified: boolean;
};

export function VerifyEmailView({ email, sessionActive, verified }: Props) {
  const { pending, run } = useServerAction();
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const resend = async () => {
    if (cooldown > 0) return;
    const result = await run(() => resendEmailVerificationAction(), {
      errorTitle: "Could not resend",
    });
    if (result?.ok) setCooldown(60);
  };

  return (
    <div className="flex flex-col gap-5 text-center">
      <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-surface text-xl">
        ✉️
      </div>
      <h1 className="text-[22px] font-medium tracking-[-0.02em]">Check your inbox</h1>
      {email ? (
        <p className="text-sm text-muted-foreground">
          We sent a confirmation email to{" "}
          <span className="font-medium text-foreground">{email}</span>. Click the link inside to
          verify your address.
        </p>
      ) : (
        <p className="text-sm text-muted-foreground">
          We sent a confirmation email to your address. Click the link inside to verify it.
        </p>
      )}

      {verified ? (
        <p className="rounded-control border border-success/40 bg-success/5 px-3.5 py-2.5 text-[13px] text-foreground">
          Email verified — you&apos;re all set.
        </p>
      ) : null}

      {sessionActive ? (
        <div className="flex flex-col gap-2">
          <Link href="/verify-phone" className="block">
            <Button size="lg" className="w-full">
              Continue — verify your phone
            </Button>
          </Link>
          <Button variant="ghost" size="sm" onClick={resend} disabled={cooldown > 0 || pending}>
            {cooldown > 0 ? `Resend available in ${cooldown}s` : "Resend email"}
          </Button>
        </div>
      ) : (
        <p className="text-[13px] text-muted-foreground">
          Open the email and confirm your address, then{" "}
          <Link href="/login" className="font-medium text-foreground underline underline-offset-2">
            sign in
          </Link>
          .
        </p>
      )}

      <p className="text-[13px] text-subtle-foreground">
        Email verification is optional for now — you can also do it later from your profile
        settings. Didn&apos;t get it? Check your spam folder.
      </p>
      <Link
        href="/signup"
        className="mx-auto text-[13px] font-medium text-foreground underline underline-offset-2"
      >
        Wrong address? Sign up again
      </Link>
    </div>
  );
}
