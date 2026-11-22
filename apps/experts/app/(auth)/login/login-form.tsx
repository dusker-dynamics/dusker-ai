"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { signInSchema } from "@repo/experts-shared/schemas";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/inputs";
import { useServerAction } from "@/lib/hooks/use-server-action";
import { googleAction, signInAction } from "@/app/(auth)/actions";
import { safeReturnPath, withReturnPath } from "@/lib/navigation";

type SignInValues = z.input<typeof signInSchema>;

export function LoginForm({ next }: { next?: string }) {
  const router = useRouter();
  const { pending, run, error } = useServerAction();

  const form = useForm<SignInValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "" },
    mode: "onBlur",
  });

  const onSubmit = form.handleSubmit(async (values) => {
    const result = await run(() => signInAction(values, next), {
      errorTitle: "Sign in failed",
    });
    if (result?.ok) router.replace(safeReturnPath(next));
  });

  const onGoogle = async () => {
    const result = await run(() => googleAction(next), {
      errorTitle: "Google sign-in failed",
    });
    if (result?.ok) window.location.assign(result.url);
  };

  return (
    <div className="flex flex-col gap-4">
      <Button
        variant="secondary"
        size="lg"
        className="w-full"
        onClick={onGoogle}
        disabled={pending}
      >
        Continue with Google
      </Button>
      <div
        aria-hidden="true"
        className="flex items-center gap-3 text-xs text-subtle-foreground"
      >
        <span className="h-px flex-1 bg-border" />
        or sign in with email
        <span className="h-px flex-1 bg-border" />
      </div>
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
            autoComplete="current-password"
            placeholder="Your password"
            {...form.register("password")}
          />
        </Field>
        <div className="flex justify-end">
          <a
            href="/forgot-password"
            className="text-[13px] text-muted-foreground underline underline-offset-2 hover:text-foreground"
          >
            Forgot password?
          </a>
        </div>
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Signing in…" : "Sign in"}
        </Button>
      </form>
      <p className="text-center text-[13px] text-muted-foreground">
        New here?{" "}
        <a
          href={withReturnPath("/signup", next)}
          className="font-medium text-foreground underline underline-offset-2"
        >
          Create an account
        </a>
      </p>
    </div>
  );
}
