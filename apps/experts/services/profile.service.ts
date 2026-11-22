import "server-only";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { ProfileBundle } from "@/types/profile";

/**
 * All profile reads/writes go through here. The signed-in client (RLS) is
 * used for the user's own rows; the service-role client only for
 * notification fan-out side effects.
 */

type ProfileTable =
  | "resumes"
  | "education"
  | "work_experience"
  | "projects"
  | "publications"
  | "certifications"
  | "awards"
  | "coding_profiles"
  | "profile_links"
  | "skills"
  | "languages"
  | "hobbies"
  | "location_details"
  | "availability"
  | "availability_hours"
  | "availability_exceptions"
  | "work_preferences"
  | "communication_prefs";

async function client() {
  const supabase = await createClient();
  if (!supabase) throw new Error("Platform is not configured yet.");
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Please sign in again.");
  return { supabase, userId: user.id, userEmail: user.email ?? "" };
}

export async function getProfileBundle() {
  const { supabase, userId, userEmail } = await client();

  const tables: ProfileTable[] = [
    "resumes",
    "education",
    "work_experience",
    "projects",
    "publications",
    "certifications",
    "awards",
    "coding_profiles",
    "profile_links",
    "skills",
    "languages",
    "hobbies",
    "location_details",
    "availability",
    "availability_hours",
    "availability_exceptions",
    "work_preferences",
    "communication_prefs",
  ];

  const [profileResult, ...tableResults] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", userId).single(),
    ...tables.map((table) =>
      supabase.from(table).select("*").eq("user_id", userId),
    ),
  ]);

  if (profileResult.error) throw new Error("Could not load your profile.");

  // Tables keyed by user_id hold a single row per user — expose the row (or
  // null) so tabs receive what their props expect; everything else stays an
  // array. coding_profiles keeps the array shape: the resume tab unwraps it.
  const SINGLE_ROW_TABLES = new Set<ProfileTable>([
    "location_details",
    "availability",
    "work_preferences",
    "communication_prefs",
  ]);

  const bundle: Record<string, unknown> = {};
  for (let i = 0; i < tables.length; i += 1) {
    const result = tableResults[i];
    if (!result) continue;
    const rows = (result.data ?? []) as unknown[];
    const table = tables[i] as ProfileTable;
    bundle[table] = SINGLE_ROW_TABLES.has(table) ? (rows[0] ?? null) : rows;
  }

  return {
    profile: { ...profileResult.data, email: userEmail },
    ...bundle,
  } as unknown as Omit<ProfileBundle, "deletion_request">;
}

export async function updateProfileFields(fields: Record<string, unknown>) {
  const { supabase, userId } = await client();
  const protectedColumns = new Set([
    "phone",
    "phone_verified_at",
    "onboarding_step",
    "onboarding_completed_at",
  ]);
  const requiresTrustedWrite = Object.keys(fields).some((key) =>
    protectedColumns.has(key),
  );
  const writer = requiresTrustedWrite ? createAdminClient() : supabase;
  if (!writer) throw new Error("Platform is not configured yet.");

  const { error } = await writer
    .from("profiles")
    .update(fields)
    .eq("id", userId);
  if (error) throw new Error(error.message);
}

/**
 * Seed data for onboarding step 1: basics + optional work experience and
 * education (the only sections shown inside the wizard).
 */
export async function getOnboardingStartData() {
  const { supabase, userId, userEmail } = await client();

  const [
    profileResult,
    resumeResult,
    educationResult,
    workResult,
    locationResult,
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select(
        "id, full_name, linkedin_url, linkedin_no_account, has_no_resume, onboarding_step, onboarding_completed_at, phone, phone_verified_at, email_verified_at",
      )
      .eq("id", userId)
      .single(),
    supabase
      .from("resumes")
      .select("id, original_name, size_bytes, is_active, uploaded_at, path")
      .eq("user_id", userId)
      .eq("is_active", true)
      .maybeSingle(),
    supabase.from("education").select("*").eq("user_id", userId).order("sort"),
    supabase
      .from("work_experience")
      .select("*")
      .eq("user_id", userId)
      .order("sort"),
    supabase
      .from("location_details")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle(),
  ]);

  if (profileResult.error) throw new Error("Could not load your profile.");

  return {
    profile: {
      ...profileResult.data,
      email: userEmail,
    },
    activeResume: resumeResult.data ?? null,
    education: educationResult.data ?? [],
    workExperience: workResult.data ?? [],
    location: locationResult.data ?? null,
  };
}

export async function upsertSingle(
  table:
    | "coding_profiles"
    | "location_details"
    | "availability"
    | "work_preferences"
    | "communication_prefs"
    | "availability_exceptions",
  values: Record<string, unknown>,
) {
  const { supabase, userId } = await client();
  const { error } = await supabase
    .from(table)
    .upsert({ user_id: userId, ...values });
  if (error) throw new Error(error.message);
}

export async function saveAvailabilityException(values: {
  date: string;
  kind: "unavailable" | "custom";
  ranges: Array<{ start: string; end: string }>;
  note: string;
}) {
  const { supabase, userId } = await client();
  const { data, error } = await supabase.from("availability_exceptions")
    .upsert({ ...values, user_id: userId }, { onConflict: "user_id,date" })
    .select("id, date, kind, ranges, note").single();
  if (error || !data) throw new Error("Could not save the date exception. Please try again.");
  return data;
}

/** Upsert all seven weekly rows without a destructive delete-first window. */
export async function replaceAvailabilityHours(
  rows: Array<{
    day: number;
    unavailable: boolean;
    ranges: Array<{ start: string; end: string }>;
  }>,
) {
  const { supabase, userId } = await client();
  if (rows.length === 0) return;
  const { error: insertError } = await supabase
    .from("availability_hours")
    .upsert(
      rows.map((row) => ({ ...row, user_id: userId })),
      {
        onConflict: "user_id,day",
      },
    );
  if (insertError) throw new Error(insertError.message);
}

export async function insertRows(
  table: ProfileTable,
  rows: Array<Record<string, unknown>>,
) {
  const { supabase, userId } = await client();
  const payload = rows.map((row) => ({ ...row, user_id: userId }));
  const { error } = await supabase.from(table).insert(payload);
  if (error) throw new Error(error.message);
}

export async function updateRow(
  table: ProfileTable,
  id: string,
  fields: Record<string, unknown>,
) {
  const { supabase, userId } = await client();
  const { error } = await supabase
    .from(table)
    .update(fields)
    .eq("id", id)
    .eq("user_id", userId);
  if (error) throw new Error(error.message);
}

export async function deleteRow(table: ProfileTable, id: string) {
  const { supabase, userId } = await client();
  const { error } = await supabase
    .from(table)
    .delete()
    .eq("id", id)
    .eq("user_id", userId);
  if (error) throw new Error(error.message);
}

/* Skills / languages / hobbies: name-keyed sync helpers */

export async function addNamed(
  table: "skills" | "languages" | "hobbies",
  name: string,
  extra?: Record<string, unknown>,
) {
  const { supabase, userId } = await client();
  const { error } = await supabase
    .from(table)
    .insert({ user_id: userId, name, ...(extra ?? {}) });
  if (error && error.code !== "23505") throw new Error(error.message);
}

export async function removeNamed(
  table: "skills" | "languages" | "hobbies",
  id: string,
) {
  await deleteRow(table, id);
}

/* Resume management */

export async function getActiveResume() {
  const { supabase, userId } = await client();
  const { data } = await supabase
    .from("resumes")
    .select("*")
    .eq("user_id", userId)
    .eq("is_active", true)
    .maybeSingle();
  return data ?? null;
}

export async function setActiveResume(resumeId: string) {
  const { supabase, userId } = await client();
  const { error } = await supabase
    .from("resumes")
    .update({ is_active: false })
    .eq("user_id", userId)
    .eq("is_active", true);
  if (error) throw new Error(error.message);
  const { error: activateError } = await supabase
    .from("resumes")
    .update({ is_active: true })
    .eq("id", resumeId)
    .eq("user_id", userId);
  if (activateError) throw new Error(activateError.message);
}

export async function addResume(row: {
  path: string;
  original_name: string;
  size_bytes: number;
}) {
  const { supabase, userId } = await client();
  const { data: previous } = await supabase
    .from("resumes")
    .select("id")
    .eq("user_id", userId)
    .eq("is_active", true);

  // Insert inactive first. If any later operation fails, the existing active
  // resume remains recoverable rather than leaving the user with none.
  const { data, error: insertError } = await supabase
    .from("resumes")
    .insert({ user_id: userId, ...row, is_active: false })
    .select()
    .single();
  if (insertError) throw new Error(insertError.message);

  const { error } = await supabase
    .from("resumes")
    .update({ is_active: false })
    .eq("user_id", userId)
    .eq("is_active", true)
    .neq("id", data.id);
  if (error) {
    await supabase
      .from("resumes")
      .delete()
      .eq("id", data.id)
      .eq("user_id", userId);
    throw new Error(error.message);
  }

  const { error: activateError } = await supabase
    .from("resumes")
    .update({ is_active: true })
    .eq("id", data.id)
    .eq("user_id", userId);
  if (activateError) {
    const previousIds = (previous ?? []).map((item) => item.id);
    if (previousIds.length > 0) {
      await supabase
        .from("resumes")
        .update({ is_active: true })
        .eq("user_id", userId)
        .in("id", previousIds);
    }
    await supabase
      .from("resumes")
      .delete()
      .eq("id", data.id)
      .eq("user_id", userId);
    throw new Error(activateError.message);
  }
  return data;
}

export async function removeResume(resumeId: string) {
  const { supabase, userId } = await client();
  const { data } = await supabase
    .from("resumes")
    .select("path, is_active")
    .eq("id", resumeId)
    .eq("user_id", userId)
    .single();
  const { error } = await supabase
    .from("resumes")
    .delete()
    .eq("id", resumeId)
    .eq("user_id", userId);
  if (error) throw new Error(error.message);
  if (data?.path) {
    await supabase.storage.from("resumes").remove([data.path]);
  }

  // Removing the active version should not leave the user without one while
  // older uploads still exist — promote the most recent remaining resume.
  if (data?.is_active) {
    const { data: remaining } = await supabase
      .from("resumes")
      .select("id")
      .eq("user_id", userId)
      .order("uploaded_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (remaining) {
      await supabase
        .from("resumes")
        .update({ is_active: true })
        .eq("id", remaining.id)
        .eq("user_id", userId);
    }
  }
}

/** Request account deletion (admin processes it). */
export async function requestAccountDeletion(reason: string) {
  const { supabase, userId } = await client();
  const { error } = await supabase
    .from("deletion_requests")
    .insert({ user_id: userId, reason });
  if (error && error.code !== "23505") throw new Error(error.message);

  const admin = createAdminClient();
  if (admin) {
    await admin.from("notifications").insert({
      user_id: userId,
      kind: "deletion_requested",
      title: "Deletion request received",
      body: "An administrator will review your request shortly.",
    });
  }
}

export async function getPendingDeletionRequest() {
  const { supabase, userId } = await client();
  const { data } = await supabase
    .from("deletion_requests")
    .select("*")
    .eq("user_id", userId)
    .eq("status", "pending")
    .maybeSingle();
  return data ?? null;
}
