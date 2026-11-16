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

type SignUpValues = z.input<typeof signUpSchema>;

export function SignupForm() {
  const router = useRouter();
  const { pending, run } = useServerAction();

  const form = useForm<SignUpValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: { fullName: "", email: "", password: "" },
    // Live errors + checklist while typing.
    mode: "onChange",
  });

  const password = form.watch("password");

  const onSubmit = form.handleSubmit(async (values) => {
    const result = await run(() => signUpAction(values), { errorTitle: "Sign up failed" });
    if (result?.ok) {
      const query = new URLSearchParams({ email: values.email });
      if (!result.hasSession) query.set("pending", "1");
      router.push(`/verify-email?${query.toString()}`);
    }
  });

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <Field label="Full legal name" required error={form.formState.errors.fullName?.message} htmlFor="fullName">
        <Input id="fullName" autoComplete="name" placeholder="Aditya Maurya" {...form.register("fullName")} />
      </Field>
      <Field label="Email" required error={form.formState.errors.email?.message} htmlFor="email">
        <Input id="email" type="email" autoComplete="email" placeholder="you@example.com" {...form.register("email")} />
      </Field>
      <Field
        label="Password"
        required
        error={form.formState.errors.password?.message}
        htmlFor="password"
      >
        <Input id="password" type="password" autoComplete="new-password" placeholder="Create a password" {...form.register("password")} />
      </Field>
      <PasswordChecklist password={password ?? ""} />
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Creating account…" : "Create account"}
      </Button>
      <p className="text-center text-[13px] text-muted-foreground">
        Already have an account?{" "}
        <a href="/login" className="font-medium text-foreground underline underline-offset-2">
          Sign in
        </a>
      </p>
    </form>
  );
}
