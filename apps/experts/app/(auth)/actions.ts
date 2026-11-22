"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  signInSchema,
  signUpSchema,
} from "@repo/experts-shared/schemas";
import {
  getCurrentProfile,
  requestPasswordReset,
  signIn,
  signOut,
  startGoogleOAuth,
  signUp,
  updatePassword,
} from "@/services/auth.service";
import { sendEmailVerification } from "@/services/email-verification.service";
import { createLogger } from "@/lib/logger";
import { safeReturnPath, flowDestination } from "@/lib/navigation";

const logger = createLogger("auth-actions");

export async function signUpAction(input: unknown, next?: string) {
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? "Check the form",
    };
  }
  const result = await signUp(parsed.data, flowDestination(next));
  if (!result.ok) return { ok: false as const, error: result.error };

  // Email verification is requested explicitly from Profile → Account.
  logger.info("Signed up", { userId: result.userId });
  revalidatePath("/", "layout");
  return {
    ok: true as const,
    hasSession: result.hasSession ?? false,
    email: parsed.data.email,
  };
}

/** Re-sends the verification email for the signed-in user's address. */
export async function resendEmailVerificationAction() {
  const profile = await getCurrentProfile();
  if (!profile) return { ok: false as const, error: "Please sign in again." };
  const result = await sendEmailVerification(profile.id, profile.email);
  return result.ok
    ? { ok: true as const }
    : { ok: false as const, error: result.error };
}

export async function signInAction(input: unknown, next?: string) {
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? "Check the form",
    };
  }
  const result = await signIn(parsed.data);
  if (!result.ok) return { ok: false as const, error: result.error };
  revalidatePath("/", "layout");
  redirect(safeReturnPath(next));
}

export async function googleAction(next?: string) {
  const result = await startGoogleOAuth(safeReturnPath(next));
  return result.ok
    ? { ok: true as const, url: result.url }
    : { ok: false as const, error: result.error };
}

export async function signOutAction() {
  logger.info("Sign-out requested");
  await signOut();
  revalidatePath("/", "layout");
  redirect("/login");
}

export async function forgotPasswordAction(input: unknown) {
  const parsed = forgotPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: "Enter a valid email address" };
  }
  const result = await requestPasswordReset(parsed.data.email);
  return result.ok
    ? { ok: true as const }
    : { ok: false as const, error: result.error };
}

export async function resetPasswordAction(input: unknown) {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? "Check the form",
    };
  }
  const result = await updatePassword(parsed.data.password);
  if (!result.ok) return { ok: false as const, error: result.error };
  revalidatePath("/", "layout");
  redirect("/home");
}
