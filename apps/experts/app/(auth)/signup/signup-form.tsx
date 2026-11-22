"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { signUpSchema } from "@repo/experts-shared/schemas";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/inputs";
import { PasswordChecklist } from "@/components/auth/password-checklist";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { signUpAction } from "@/app/(auth)/actions";
import { flowDestination, withReturnPath } from "@/lib/navigation";
import { useState } from "react";

type SignUpValues = z.input<typeof signUpSchema>;

export function SignupForm({ next }: { next?: string }) {
  const [awaitingEmail, setAwaitingEmail] = useState(false);
  const router = useRouter();
  const { pending, run, error } = useServerAction();

  const form = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { fullName: "", email: "", password: "" },
    // Live errors + checklist while typing.
    mode: "onChange",
  });

  const password = form.watch("password");

  const onSubmit = form.handleSubmit(async (values) => {
    const result = await run(() => signUpAction(values, flowDestination(next)), {
      errorTitle: "Sign up failed",
    });
    if (result?.ok) {
      if (result.hasSession) router.replace(withReturnPath("/onboarding", next));
      else setAwaitingEmail(true);
    }
  });

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      {awaitingEmail ? <p role="status" className="rounded-control border border-border bg-muted p-3 text-sm leading-6">Check your email to confirm your account, then sign in to continue your application.</p> : null}
      {error ? (
        <p
          role="alert"
          className="rounded-control border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}
      <Field
        label="Full legal name"
        required
        error={form.formState.errors.fullName?.message}
        htmlFor="fullName"
      >
        <Input
          id="fullName"
          autoComplete="name"
          {...form.register("fullName")}
        />
      </Field>
      <Field
        label="Email"
        required
        error={form.formState.errors.email?.message}
        htmlFor="email"
      >
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          {...form.register("email")}
        />
      </Field>
      <Field
        label="Password"
        required
        error={form.formState.errors.password?.message}
        htmlFor="password"
      >
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          placeholder="Create a password"
          {...form.register("password")}
        />
      </Field>
      <PasswordChecklist password={password ?? ""} />
      <Button type="submit" size="lg" disabled={pending || awaitingEmail}>
        {pending ? "Creating account…" : "Create account"}
      </Button>
      <p className="text-center text-[13px] text-muted-foreground">
        Already have an account?{" "}
        <a
          href={withReturnPath("/login", next)}
          className="font-medium text-foreground underline underline-offset-2"
        >
          Sign in
        </a>
      </p>
    </form>
  );
}
