import "server-only";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAdminAllowlist } from "@/lib/supabase/env";

export type AdminAuthResult =
  | { ok: true }
  | { ok: false; error: string };

export async function signIn(input: {
  email: string;
  password: string;
}): Promise<AdminAuthResult> {
  const supabase = await createClient();
  if (!supabase) return { ok: false, error: "Console is not configured yet." };

  const { data, error } = await supabase.auth.signInWithPassword({
    email: input.email,
    password: input.password,
  });

  if (error) {
    const message = error.message.includes("Invalid login credentials")
      ? "Incorrect email or password."
      : error.message;
    return { ok: false, error: message };
  }

  await maybePromoteAdmin(data.user.id, input.email);

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, status")
    .eq("id", data.user.id)
    .single();

  if (profile?.status === "banned") {
    await supabase.auth.signOut();
    return { ok: false, error: "This account is banned." };
  }

  if (profile?.role !== "admin") {
    await supabase.auth.signOut();
    return { ok: false, error: "This account does not have console access." };
  }

  return { ok: true };
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  if (supabase) await supabase.auth.signOut();
}

/** Bootstrap: promote ADMIN_EMAILS entries on first console sign-in. */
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
  await admin.from("admin_actions").insert({
    admin_id: userId,
    action: "bootstrap_admin_promotion",
    target_type: "profile",
    target_id: userId,
    details: { email },
  });
}

export async function getAdminProfile() {
  const supabase = await createClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) return null;
  return { ...profile, email: user.email ?? "" };
}
