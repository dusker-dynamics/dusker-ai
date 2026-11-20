"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { signInSchema } from "@repo/experts-shared/schemas";
import { signIn, signOut } from "@/services/auth.service";

function safeNext(next: string | undefined): string {
  return next && next.startsWith("/") && !next.startsWith("//") && !/[\\\u0000-\u001f]/.test(next) ? next : "/";
}

export async function adminSignInAction(input: unknown, next?: string) {
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Check the form" };
  }
  const result = await signIn(parsed.data);
  if (!result.ok) return { ok: false as const, error: result.error };
  redirect(safeNext(next));
}

export async function adminSignOutAction() {
  await signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}
