import "server-only";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { createLogger } from "@/lib/logger";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAdminAllowlist } from "@/lib/supabase/env";

const logger = createLogger("auth");

export type AuthResult =
  | { ok: true; hasSession?: boolean; userId?: string }
  | { ok: false; error: string };

function friendlyAuthError(message: string): string {
  if (message.includes("Invalid login credentials")) {
    return "Incorrect email or password.";
  }
  if (message.includes("already registered")) {
    return "An account with this email already exists. Try signing in.";
  }
  if (message.includes("rate limit")) {
    return "Too many attempts. Please wait a moment and try again.";
  }
  return message;
}

export async function signUp(input: {
  fullName: string;
  email: string;
  password: string;
}): Promise<AuthResult> {
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Platform is not configured yet." };

  const { data, error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      data: { full_name: input.fullName },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/api/auth/callback`,
    },
  });

  if (error) return { ok: false, error: friendlyAuthError(error.message) };

  // With Supabase "Confirm email" off, a session comes back right away and
  // the flow continues (email verification is non-blocking). If
  // confirmation is still on, session is null and the user must click the
  // Supabase email first.
  return { ok: true, hasSession: Boolean(data.session), userId: data.user?.id };
}

export async function signIn(input: {
  email: string;
  password: string;
}): Promise<AuthResult> {
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Platform is not configured yet." };

  const { data, error } = await supabase.auth.signInWithPassword({
    email: input.email,
    password: input.password,
  });

  if (error) {
    logger.warn("Sign-in failed", { email: input.email, message: error.message });
    return { ok: false, error: friendlyAuthError(error.message) };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("status")
    .eq("id", data.user.id)
    .single();

  if (profile?.status === "banned") {
    logger.warn("Banned user attempted sign-in", { userId: data.user.id });
    await supabase.auth.signOut();
    return { ok: false, error: "This account has been banned. Contact support." };
  }

  await maybePromoteAdmin(data.user.id, input.email);
  logger.info("Signed in", { userId: data.user.id });
  return { ok: true };
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  if (supabase) await supabase.auth.signOut();
}

export async function startGoogleOAuth(next: string): Promise<
  { ok: true; url: string } | { ok: false; error: string }
> {
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Platform is not configured yet." };

  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const callbackUrl = `${origin}/api/auth/callback?next=${encodeURIComponent(next)}`;

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: callbackUrl },
  });

  if (error || !data.url) {
    logger.warn("Google OAuth start failed", { message: error?.message });
    return { ok: false, error: "Google sign-in is not available right now." };
  }
  return { ok: true, url: data.url };
}

export async function requestPasswordReset(email: string): Promise<AuthResult> {
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Platform is not configured yet." };

  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/reset-password`,
  });

  if (error) {
    logger.warn("Password reset request failed", { email, message: error.message });
    return { ok: false, error: friendlyAuthError(error.message) };
  }
  return { ok: true };
}

export async function updatePassword(password: string): Promise<AuthResult> {
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Platform is not configured yet." };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    logger.error("Password update failed", { message: error.message });
    return { ok: false, error: friendlyAuthError(error.message) };
  }
  return { ok: true };
}

/** Promotes allowlisted emails to admin (bootstrap; audit-logged). */
async function maybePromoteAdmin(userId: string, email: string): Promise<void> {
  const allowlist = getAdminAllowlist();
  if (!allowlist.includes(email.toLowerCase())) return;

  const admin = createAdminClient();
  if (!admin) return;

  const { data: profile } = await admin
    .from("profiles")
    .select("role")
    .eq("id", userId)
    .single();

  if (profile?.role === "admin") return;

  await admin.from("profiles").update({ role: "admin" }).eq("id", userId);
  logger.info("Admin bootstrap promotion", { userId, email });
  await admin.from("admin_actions").insert({
    admin_id: userId,
    action: "bootstrap_admin_promotion",
    target_type: "profile",
    target_id: userId,
    details: { email },
  });
}

/** Current session's profile row + auth email (null when signed out). */
// cache(): layouts and pages both ask for the profile in one request — one
// auth round-trip serves them all (the onboarding pages were paying for
// several sequential Supabase calls before).
export const getCurrentProfile = cache(async function getCurrentProfile() {
  const supabase = await createClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error || !profile) {
    logger.error("Profile fetch failed", { userId: user.id, error });
    return null;
  }
  return { ...profile, email: user.email ?? "" };
});
