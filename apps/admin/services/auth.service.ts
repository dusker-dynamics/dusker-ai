import "server-only";

import { createClient } from "@/lib/supabase/server";
import { isActiveAdmin } from "@repo/experts-shared/access";
import { createLogger } from "@/lib/logger";
import { cache } from "react";

const logger = createLogger("admin-auth");

function isNetworkAuthError(error: Error & { status?: number }): boolean {
  return error.name === "AuthRetryableFetchError" || error.status === 0;
}

export type AdminAuthResult = { ok: true } | { ok: false; error: string };

export async function signIn(input: {
  email: string;
  password: string;
}): Promise<AdminAuthResult> {
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Console is not configured yet." };

  let result = await supabase.auth.signInWithPassword({
    email: input.email,
    password: input.password,
  });
  if (result.error && isNetworkAuthError(result.error)) {
    logger.warn("Admin sign-in hit a network error — retrying", {
      error: result.error,
    });
    await new Promise((resolve) => setTimeout(resolve, 400));
    result = await supabase.auth.signInWithPassword({
      email: input.email,
      password: input.password,
    });
  }

  if (result.error) {
    logger.warn("Admin sign-in failed", {
      email: input.email,
      error: result.error,
    });
    const message = isNetworkAuthError(result.error)
      ? "Can't reach the sign-in service right now. Check your connection and try again."
      : result.error.message.includes("Invalid login credentials")
        ? "Incorrect email or password."
        : "Could not sign in. Please try again.";
    return { ok: false, error: message };
  }
  const { data } = result;

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role, status")
    .eq("id", data.user.id)
    .single();

  if (profileError) {
    await supabase.auth.signOut();
    return { ok: false, error: "Could not verify console access. Please try again." };
  }

  if (profile?.status === "banned") {
    await supabase.auth.signOut();
    return { ok: false, error: "This account is banned." };
  }

  if (!isActiveAdmin(profile)) {
    await supabase.auth.signOut();
    return { ok: false, error: "This account does not have console access." };
  }

  return { ok: true };
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  if (supabase) await supabase.auth.signOut();
}

export const getAdminProfile = cache(async function getAdminProfile() {
  const supabase = await createClient();
  if (!supabase) return null;

  // A transient auth/network failure must not look like a signed-out session,
  // otherwise the admin layout bounces an authenticated admin to /login.
  let user: { id: string; email?: string } | null = null;
  let userError: { name?: string; status?: number } | null = null;
  for (let attempt = 1; attempt <= 2; attempt += 1) {
    const result = await supabase.auth.getUser();
    user = result.data.user;
    userError = result.error;
    if (!userError) break;
    if (
      (userError.name !== "AuthRetryableFetchError" && userError.status !== 0) ||
      attempt === 2
    ) {
      break;
    }
    logger.warn("Admin auth fetch failed — retrying", { attempt, error: userError });
    await new Promise((resolve) => setTimeout(resolve, 300));
  }

  if (!user) {
    if (userError && userError.name !== "AuthSessionMissingError") {
      logger.warn("Admin auth fetch failed", { error: userError });
    }
    return null;
  }

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (!error && profile) return { ...profile, email: user.email ?? "" };

    if (attempt === 2) {
      logger.error("Admin profile fetch failed", { userId: user.id, error });
      return null;
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  return null;
});

/** Data-access-layer guard for service-role reads. */
export async function hasActiveAdminSession(): Promise<boolean> {
  return (await getActiveAdminProfile()) !== null;
}

/** Use at every privileged action/route, independently of the proxy. */
export async function getActiveAdminProfile() {
  const profile = await getAdminProfile();
  return isActiveAdmin(profile) ? profile : null;
}
