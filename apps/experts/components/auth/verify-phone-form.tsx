"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { otpInputSchema, phoneInputSchema } from "@repo/experts-shared/schemas";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/shadcn/input-otp";
import { REGEXP_ONLY_DIGITS } from "input-otp";
import { PhoneInput } from "@/components/ui/phone-input";
import { toastError, toastSuccess } from "@/lib/toast";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { advanceOnboardingStepAction } from "@/app/(onboarding)/onboarding/actions";

type PhoneValues = z.input<typeof phoneInputSchema>;
type OtpValues = z.input<typeof otpInputSchema>;

export function VerifyPhoneForm({
  initialPhone,
  nextPath = "/home",
  advanceStepTo,
}: {
  initialPhone: string;
  /** Where to land after a successful verification (onboarding-aware). */
  nextPath?: string;
  /** Wizard step to persist on success (used by the onboarding variant). */
  advanceStepTo?: 2 | 3;
}) {
  const router = useRouter();
  const { pending, run, error } = useServerAction();
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [phone, setPhone] = useState(initialPhone);
  const [cooldown, setCooldown] = useState(0);
  const [devCode, setDevCode] = useState<string | null>(null);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const phoneForm = useForm<PhoneValues>({
    resolver: zodResolver(phoneInputSchema),
    defaultValues: { phone: initialPhone },
    mode: "onBlur",
  });

  const codeForm = useForm<OtpValues>({
    resolver: zodResolver(otpInputSchema),
    defaultValues: { code: "" },
    mode: "onBlur",
  });

  const onPhone = phoneForm.handleSubmit(async (values) => {
    setPhone(values.phone);
    const result = await run(
      async () => {
        const response = await fetch("/api/phone/start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone: values.phone }),
        });
        const data = await response.json();
        return data.ok
          ? {
              ok: true as const,
              devCode: (data.devCode as string | undefined) ?? null,
            }
          : {
              ok: false as const,
              error: String(data.error ?? "Could not send the code."),
            };
      },
      { errorTitle: "Could not send code" },
    );
    if (result?.ok) {
      setStep("code");
      setCooldown(60);
      setDevCode(result.devCode ?? null);
    }
  });

  const onCode = codeForm.handleSubmit(async (values) => {
    const result = await run(
      async () => {
        const response = await fetch("/api/phone/check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone, code: values.code }),
        });
        const data = await response.json();
        return data.ok
          ? { ok: true as const }
          : {
              ok: false as const,
              error: String(data.error ?? "Verification failed."),
            };
      },
      { errorTitle: "Verification failed" },
    );
    if (result?.ok) {
      if (advanceStepTo) {
        const advance = await run(() =>
          advanceOnboardingStepAction(advanceStepTo),
        );
        if (!advance?.ok) return;
      }
      toastSuccess(
        "Phone verified",
        "You're all set to apply to opportunities.",
      );
      router.replace(nextPath);
      router.refresh();
    }
  });

  const resend = async () => {
    if (cooldown > 0) return;
    const result = await run(
      async () => {
        const response = await fetch("/api/phone/start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ phone }),
        });
        const data = await response.json();
        return data.ok
          ? {
              ok: true as const,
              devCode: (data.devCode as string | undefined) ?? null,
            }
          : {
              ok: false as const,
              error: String(data.error ?? "Could not resend."),
            };
      },
      { errorTitle: "Could not resend" },
    );
    if (result?.ok) {
      setCooldown(60);
      setDevCode(result.devCode ?? null);
    } else {
      toastError(
        "Could not resend",
        "Please wait a minute before trying again.",
      );
    }
  };

  return (
    <div className="flex flex-col gap-4">
      {error ? (
        <p
          role="alert"
          className="rounded-control border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}
      {step === "code" && devCode ? (
        <p className="rounded-control border border-warning/50 bg-warning/5 px-3.5 py-2.5 text-[13px] text-muted-foreground">
          <span className="font-medium text-foreground">Dev mode</span> — no
          Twilio configured, so your code is{" "}
          <span className="font-mono text-base tracking-[0.3em] text-foreground">
            {devCode}
          </span>{" "}
          (
          <button
            type="button"
            onClick={() => {
              codeForm.setValue("code", devCode);
              void codeForm.trigger("code");
            }}
            className="underline underline-offset-2"
          >
            fill it in
          </button>
          )
        </p>
      ) : null}

      {step === "phone" ? (
        <form onSubmit={onPhone} className="flex flex-col gap-4" noValidate>
          <Field
            label="Phone number"
            required
            hint="We send a 6-digit code by SMS to this number."
            error={phoneForm.formState.errors.phone?.message}
            htmlFor="phone"
          >
            <Controller
              control={phoneForm.control}
              name="phone"
              render={({ field }) => (
                <PhoneInput
                  id="phone"
                  name={field.name}
                  ref={field.ref}
                  value={field.value ?? ""}
                  onBlur={field.onBlur}
                  onValueChange={field.onChange}
                  invalid={Boolean(phoneForm.formState.errors.phone)}
                />
              )}
            />
          </Field>
          <Button type="submit" size="lg" disabled={pending}>
            {pending ? "Sending…" : "Send code"}
          </Button>
        </form>
      ) : (
        <form onSubmit={onCode} className="flex flex-col gap-4" noValidate>
          <p className="text-sm text-muted-foreground">
            Sent to <span className="font-medium text-foreground">{phone}</span>
            {" · "}
            <button
              type="button"
              disabled={pending}
              onClick={() => setStep("phone")}
              className="underline underline-offset-2 hover:text-foreground"
            >
              change
            </button>
          </p>
          <Field
            label="Verification code"
            required
            error={codeForm.formState.errors.code?.message}
            htmlFor="code"
          >
            <Controller
              control={codeForm.control}
              name="code"
              render={({ field }) => (
                <InputOTP
                  id="code"
                  name={field.name}
                  ref={field.ref}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  maxLength={6}
                  pattern={REGEXP_ONLY_DIGITS}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  disabled={pending}
                  aria-invalid={Boolean(codeForm.formState.errors.code)}
                  aria-describedby={
                    codeForm.formState.errors.code
                      ? "code-description"
                      : undefined
                  }
                  containerClassName="w-full"
                >
                  <InputOTPGroup className="w-full gap-2">
                    {[0, 1, 2, 3, 4, 5].map((index) => (
                      <InputOTPSlot
                        key={index}
                        index={index}
                        className="h-12 min-w-0 flex-1 rounded-control border text-lg first:rounded-control last:rounded-control"
                      />
                    ))}
                  </InputOTPGroup>
                </InputOTP>
              )}
            />
          </Field>
          <Button type="submit" size="lg" disabled={pending}>
            {pending ? "Verifying…" : "Verify phone"}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={resend}
            disabled={cooldown > 0 || pending}
          >
            {cooldown > 0 ? `Resend available in ${cooldown}s` : "Resend code"}
          </Button>
        </form>
      )}
    </div>
  );
}
