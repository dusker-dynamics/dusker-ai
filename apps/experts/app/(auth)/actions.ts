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

const logger = createLogger("auth-actions");

function safeNext(next: string | undefined): string {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/home";
}

export async function signUpAction(input: unknown) {
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Check the form" };
  }
  const result = await signUp(parsed.data);
  if (!result.ok) return { ok: false as const, error: result.error };

  // Non-blocking: never fail signup because the verification email failed.
  let emailSent = false;
  if (result.userId) {
    try {
      emailSent = (await sendEmailVerification(result.userId, parsed.data.email)).ok;
    } catch (error) {
      emailSent = false;
      logger.error("Post-signup verification email threw", { userId: result.userId, error });
    }
  }
  logger.info("Signed up", { userId: result.userId, emailSent });
  return {
    ok: true as const,
    hasSession: result.hasSession ?? false,
    email: parsed.data.email,
    emailSent,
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
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Check the form" };
  }
  const result = await signIn(parsed.data);
  if (!result.ok) return { ok: false as const, error: result.error };
  redirect(safeNext(next));
}

export async function googleAction(next?: string) {
  const result = await startGoogleOAuth(safeNext(next));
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
  return result.ok ? { ok: true as const } : { ok: false as const, error: result.error };
}

export async function resetPasswordAction(input: unknown) {
  const parsed = resetPasswordSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Check the form" };
  }
  const result = await updatePassword(parsed.data.password);
  if (!result.ok) return { ok: false as const, error: result.error };
  redirect("/home");
}
