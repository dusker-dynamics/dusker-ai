"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { forgotPasswordSchema } from "@repo/experts-shared/schemas";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/inputs";
import { toastSuccess } from "@/lib/toast";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { forgotPasswordAction } from "@/app/(auth)/actions";

type Values = z.input<typeof forgotPasswordSchema>;

export function ForgotPasswordForm() {
  const { pending, run } = useServerAction();

  const form = useForm<Values>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
    mode: "onBlur",
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const result = await run(() => forgotPasswordAction(values), {
      errorTitle: "Reset failed",
    });
    if (result?.ok) {
      toastSuccess("Check your inbox", "We sent a password reset link.");
      form.reset();
    }
  });

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <Field label="Email" required error={form.formState.errors.email?.message} htmlFor="email">
        <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" {...form.register("email")} />
      </Field>
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Sending…" : "Send reset link"}
      </Button>
      <p className="text-center text-[13px] text-muted-foreground">
        Remembered it?{" "}
        <a href="/login" className="font-medium text-foreground underline underline-offset-2">
          Sign in
        </a>
      </p>
    </form>
  );
}
