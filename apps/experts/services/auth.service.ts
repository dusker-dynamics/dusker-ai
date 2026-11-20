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

/**
 * auth-js wraps fetch/network failures as AuthRetryableFetchError (status 0,
 * message "fetch failed"). They are transient — retry or ask the user to
 * retry, never treat them as bad credentials.
 */
function isNetworkAuthError(error: unknown): boolean {
  return (
    error instanceof Error &&
    (error.name === "AuthRetryableFetchError" ||
      (error as { status?: number }).status === 0)
  );
}

const NETWORK_AUTH_MESSAGE =
  "Can't reach the sign-in service right now. Check your internet connection and try again.";

function siteOrigin(): string | null {
  const value = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  return value && /^https?:\/\//.test(value) ? value : null;
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function signUp(input: {
  fullName: string;
  email: string;
  password: string;
}): Promise<AuthResult> {
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Platform is not configured yet." };
  const origin = siteOrigin();
  if (!origin)
    return { ok: false, error: "The public site URL is not configured." };

  const { data, error } = await supabase.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      data: { full_name: input.fullName },
      emailRedirectTo: `${origin}/api/auth/callback`,
    },
  });

  if (error) {
    logger.warn("Sign-up failed", { email: input.email, error });
    return {
      ok: false,
      error: isNetworkAuthError(error)
        ? NETWORK_AUTH_MESSAGE
        : friendlyAuthError(error.message),
    };
  }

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

  // One retry: auth-js does not retry network-class failures itself, and a
  // single connect-timeout on a flaky network should not log the user out of
  // the flow. Password grant is idempotent, so the retry is safe.
  let lastError: Error | undefined;
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: input.email,
      password: input.password,
    });

    if (!error) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("status")
        .eq("id", data.user.id)
        .single();

      if (profile?.status === "banned") {
        logger.warn("Banned user attempted sign-in", { userId: data.user.id });
        await supabase.auth.signOut();
        return {
          ok: false,
          error: "This account has been banned. Contact support.",
        };
      }

      await maybePromoteAdmin(data.user.id, input.email);
      logger.info("Signed in", { userId: data.user.id, attempt });
      return { ok: true };
    }

    lastError = error;
    if (!isNetworkAuthError(error) || attempt === 2) break;
    logger.warn("Sign-in hit a network error — retrying", { attempt, error });
    await sleep(400);
  }

  logger.warn("Sign-in failed", { email: input.email, error: lastError });
  return {
    ok: false,
    error:
      lastError && isNetworkAuthError(lastError)
        ? NETWORK_AUTH_MESSAGE
        : friendlyAuthError(lastError?.message ?? "Sign-in failed."),
  };
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  if (supabase) await supabase.auth.signOut();
}

export async function startGoogleOAuth(
  next: string,
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Platform is not configured yet." };

  const origin = siteOrigin();
  if (!origin)
    return { ok: false, error: "The public site URL is not configured." };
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

  const origin = siteOrigin();
  if (!origin)
    return { ok: false, error: "The public site URL is not configured." };
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/reset-password`,
  });

  if (error) {
    logger.warn("Password reset request failed", { email, error });
    return {
      ok: false,
      error: isNetworkAuthError(error)
        ? NETWORK_AUTH_MESSAGE
        : friendlyAuthError(error.message),
    };
  }
  return { ok: true };
}

export async function updatePassword(password: string): Promise<AuthResult> {
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Platform is not configured yet." };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    logger.error("Password update failed", { error });
    return {
      ok: false,
      error: isNetworkAuthError(error)
        ? NETWORK_AUTH_MESSAGE
        : friendlyAuthError(error.message),
    };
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

  // A transient network failure must not look like "signed out": pages redirect
  // to /login when this returns null, which would bounce a signed-in user.
  let user: { id: string; email?: string } | null = null;
  let userError: { name?: string; status?: number } | null = null;
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    const result = await supabase.auth.getUser();
    user = result.data.user;
    userError = result.error;
    if (!userError) break;
    const transient =
      userError.name === "AuthRetryableFetchError" ||
      userError.status === 0;
    if (!transient || attempt === 2) break;
    logger.warn("Auth user fetch failed — retrying", { attempt, error: userError });
    await sleep(300);
  }

  if (userError && userError.name !== "AuthSessionMissingError") {
    logger.warn("Auth user fetch failed in getCurrentProfile", {
      error: userError,
    });
  }
  if (!user) return null;

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (!error && profile) {
      return { ...profile, email: user.email ?? "" };
    }

    if (attempt === 2) {
      logger.error("Profile fetch failed", { userId: user.id, error });
      return null;
    }
    await sleep(250);
  }
  return null;
});
