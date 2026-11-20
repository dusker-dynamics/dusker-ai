"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { resetPasswordSchema } from "@repo/experts-shared/schemas";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/inputs";
import { PasswordChecklist } from "@/components/auth/password-checklist";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { resetPasswordAction } from "@/app/(auth)/actions";

type Values = z.input<typeof resetPasswordSchema>;

export function ResetPasswordForm() {
  const router = useRouter();
  const { pending, run, error } = useServerAction();

  const form = useForm<Values>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
    // Live errors while typing.
    mode: "onChange",
  });

  const password = form.watch("password");

  const onSubmit = form.handleSubmit(async (values) => {
    const result = await run(() => resetPasswordAction(values), {
      errorTitle: "Password update failed",
    });
    if (result?.ok) router.push("/home");
  });

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      {error ? (
        <p
          role="alert"
          className="rounded-control border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
        >
          {error}
        </p>
      ) : null}
      <Field
        label="New password"
        required
        error={form.formState.errors.password?.message}
        htmlFor="password"
      >
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          {...form.register("password")}
        />
      </Field>
      <PasswordChecklist password={password ?? ""} />
      <Field
        label="Confirm password"
        required
        error={form.formState.errors.confirmPassword?.message}
        htmlFor="confirmPassword"
      >
        <Input
          id="confirmPassword"
          type="password"
          autoComplete="new-password"
          {...form.register("confirmPassword")}
        />
      </Field>
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Updating…" : "Update password"}
      </Button>
    </form>
  );
}
