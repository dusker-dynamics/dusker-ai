"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { signInSchema } from "@repo/experts-shared/schemas";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/inputs";
import { FormError } from "@/components/ui/form-error";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { adminSignInAction } from "./actions";

type Values = z.input<typeof signInSchema>;

export function AdminLoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const { pending, run, error } = useServerAction();

  const form = useForm<Values>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
    mode: "onBlur",
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const result = await run(() => adminSignInAction(values, next), {
      errorTitle: "Sign in failed",
    });
    if (result?.ok) router.push(next && next.startsWith("/") && !next.startsWith("//") && !/[\\\u0000-\u001f]/.test(next) ? next : "/");
  });

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <FormError message={error} />
      <Field label="Email" required error={form.formState.errors.email?.message} htmlFor="email">
        <Input id="email" type="email" autoComplete="email" placeholder="admin@dusker.ai" {...form.register("email")} />
      </Field>
      <Field label="Password" required error={form.formState.errors.password?.message} htmlFor="password">
        <Input id="password" type="password" autoComplete="current-password" {...form.register("password")} />
      </Field>
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Signing in…" : "Sign in to console"}
      </Button>
    </form>
  );
}
