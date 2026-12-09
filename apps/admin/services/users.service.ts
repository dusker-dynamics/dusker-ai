import "server-only";
import { isOwnedStoragePath } from "@repo/experts-shared/access";

import { createLogger } from "@/lib/logger";
import { createAdminClient } from "@/lib/supabase/admin";
import { single } from "@/lib/supabase/embed";
import { recordAdminAction } from "./audit.service";
import { deleteUserAndFiles } from "./user-deletion.service";
import { hasActiveAdminSession } from "./auth.service";

const logger = createLogger("admin-users");

export type AdminUserRow = {
  id: string;
  full_name: string;
  email: string;
  status: string;
  role: string;
  phone: string | null;
  phone_verified_at: string | null;
  created_at: string;
  applications_count: number;
};

export async function listUsers(options: {
  search?: string;
  status?: string;
  page?: number;
}): Promise<{ items: AdminUserRow[]; total: number }> {
  if (!(await hasActiveAdminSession())) return { items: [], total: 0 };
  const admin = createAdminClient();
  if (!admin) return { items: [], total: 0 };

  const { data, error } = await admin.rpc("search_admin_users", {
    p_search: (options.search ?? "").trim().slice(0, 100),
    p_status: options.status ?? "all",
    p_page: Number.isFinite(options.page) ? Math.max(1, Math.trunc(options.page!)) : 1,
  });
  if (error) throw new Error("Could not load users. Please try again.");
  return data as { items: AdminUserRow[]; total: number };
}

export async function getUserDetail(userId: string) {
  if (!(await hasActiveAdminSession())) return null;
  const admin = createAdminClient();
  if (!admin) return null;

  const [
    profile,
    bans,
    applications,
    deletionRequests,
    earnings,
    referrals,
    resumes,
    education,
    experience,
    skills,
    links,
    coding,
    location,
    availability,
    preferences,
    communications,
    emails,
    notifications,
    profileActions,
  ] = await Promise.all([
    admin.from("profiles").select("*").eq("id", userId).single(),
    admin
      .from("bans")
      .select("*")
      .eq("user_id", userId)
      .order("banned_at", { ascending: false }),
    admin
      .from("applications")
      .select(
        `id, status, submitted_at, started_at, updated_at, review_note,
           opportunity:opportunities ( id, slug, title, status )`,
      )
      .eq("user_id", userId)
      .order("updated_at", { ascending: false }),
    admin
      .from("deletion_requests")
      .select("*")
      .eq("user_id", userId)
      .order("requested_at", { ascending: false }),
    admin
      .from("earnings_records")
      .select("*")
      .eq("user_id", userId)
      .order("effective_date", { ascending: false }),
    admin
      .from("referral_records")
      .select("*")
      .eq("referrer_id", userId)
      .order("created_at", { ascending: false }),
    admin.from("resumes").select("*").eq("user_id", userId),
    admin
      .from("education")
      .select("id, school, degree, major, gpa, start_year, end_year")
      .eq("user_id", userId)
      .order("end_year", { ascending: false }),
    admin
      .from("work_experience")
      .select("id, company, role, city, country, start_year, end_year, description")
      .eq("user_id", userId)
      .order("start_year", { ascending: false }),
    admin.from("skills").select("name").eq("user_id", userId).order("sort"),
    admin
      .from("profile_links")
      .select("id, kind, label, url")
      .eq("user_id", userId)
      .order("sort"),
    admin.from("coding_profiles").select("*").eq("user_id", userId).maybeSingle(),
    admin.from("location_details").select("*").eq("user_id", userId).maybeSingle(),
    admin.from("availability").select("*").eq("user_id", userId).maybeSingle(),
    admin.from("work_preferences").select("*").eq("user_id", userId).maybeSingle(),
    admin.from("communication_prefs").select("*").eq("user_id", userId).maybeSingle(),
    admin
      .from("email_log")
      .select("id, kind, to_email, sent_at, error")
      .eq("user_id", userId)
      .order("sent_at", { ascending: false })
      .limit(8),
    admin
      .from("notifications")
      .select("id, kind, title, created_at, read_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(6),
    admin
      .from("admin_actions")
      .select("id, action, target_type, target_id, details, created_at")
      .eq("target_type", "profile")
      .eq("target_id", userId)
      .order("created_at", { ascending: false })
      .limit(10),
  ]);

  // Admin actions recorded against this user's applications.
  const applicationIds = (applications.data ?? []).map((row) => row.id as string);
  const { data: applicationActions } = applicationIds.length
    ? await admin
        .from("admin_actions")
        .select("id, action, target_type, target_id, details, created_at")
        .eq("target_type", "application")
        .in("target_id", applicationIds)
        .order("created_at", { ascending: false })
        .limit(10)
    : { data: [] as Array<Record<string, unknown>> };

  const audit = [...(profileActions.data ?? []), ...(applicationActions ?? [])]
    .sort(
      (a, b) =>
        new Date(b.created_at as string).getTime() - new Date(a.created_at as string).getTime(),
    )
    .slice(0, 10);

  const { data: authUser } = await admin.auth.admin.getUserById(userId);

  // Admin-signed URLs for the user's resumes (private bucket).
  const resumesWithUrls = await Promise.all(
    (resumes.data ?? []).map(async (resume) => {
      const { data: signed } = isOwnedStoragePath(userId, resume.path)
        ? await admin.storage.from("resumes").createSignedUrl(resume.path, 60 * 60)
        : { data: null };
      return {
        id: resume.id as string,
        original_name: resume.original_name as string,
        size_bytes: resume.size_bytes as number,
        uploaded_at: resume.uploaded_at as string,
        is_active: Boolean(resume.is_active),
        url: signed?.signedUrl ?? null,
      };
    }),
  );

  return {
    profile: profile.data
      ? { ...profile.data, email: authUser?.user?.email ?? "" }
      : null,
    bans: bans.data ?? [],
    applications: (applications.data ?? []).map((row) => ({
      ...row,
      opportunity: single<{
        id: string;
        slug: string;
        title: string;
        status: string;
      }>(row.opportunity),
    })),
    deletion_requests: deletionRequests.data ?? [],
    earnings: earnings.data ?? [],
    referrals: referrals.data ?? [],
    resumes: resumesWithUrls,
    education: education.data ?? [],
    experience: experience.data ?? [],
    skills: (skills.data ?? []).map((row) => row.name as string),
    links: links.data ?? [],
    coding: coding.data ?? null,
    location: location.data ?? null,
    availability: availability.data ?? null,
    preferences: preferences.data ?? null,
    communications: communications.data ?? null,
    emails: emails.data ?? [],
    notifications: notifications.data ?? [],
    audit,
  };
}

export async function banUser(input: {
  adminId: string;
  userId: string;
  reason: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "Console is not configured." };

  const { data: target } = await admin
    .from("profiles")
    .select("role")
    .eq("id", input.userId)
    .maybeSingle();
  if (!target) return { ok: false, error: "User not found." };
  if (target.role === "admin") {
    return { ok: false, error: "Admin accounts cannot be banned here." };
  }

  const { error: profileError } = await admin
    .from("profiles")
    .update({ status: "banned" })
    .eq("id", input.userId);

  if (profileError) return { ok: false, error: profileError.message };

  await admin.from("bans").insert({
    user_id: input.userId,
    reason: input.reason,
    banned_by: input.adminId,
  });

  // The profile/RLS gate blocks existing JWTs; Auth also rejects future sign-in
  // and refresh. signOut expects a session JWT, not this user's UUID.
  const { error: authError } = await admin.auth.admin.updateUserById(input.userId, {
    ban_duration: "876000h",
  });

  await recordAdminAction({
    adminId: input.adminId,
    action: "user_banned",
    targetType: "profile",
    targetId: input.userId,
    details: { reason: input.reason, authBanApplied: !authError },
  });

  if (authError) {
    logger.error("Profile banned but Auth ban failed", { userId: input.userId, error: authError });
    return { ok: false, error: "Account access is blocked, but the sign-in restriction could not be applied. Retry the ban." };
  }
  return { ok: true };
}

export async function unbanUser(input: {
  adminId: string;
  userId: string;
  liftNote?: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "Console is not configured." };

  // A failed deletion deliberately leaves the account locked. Restoring
  // access here would allow uploads/writes while cleanup is being retried.
  const { data: deletionJob, error: deletionError } = await admin
    .from("account_deletion_jobs")
    .select("id")
    .eq("owner_id", input.userId)
    .neq("status", "completed")
    .limit(1)
    .maybeSingle();
  if (deletionError) {
    return { ok: false, error: "Could not verify the account lock. Please try again." };
  }
  if (deletionJob) {
    return { ok: false, error: "This account is locked for deletion. Retry cleanup from Deletion requests instead." };
  }

  const { error: authError } = await admin.auth.admin.updateUserById(input.userId, {
    ban_duration: "none",
  });
  if (authError) return { ok: false, error: "Could not restore sign-in access. Please try again." };

  const { error } = await admin
    .from("profiles")
    .update({ status: "active" })
    .eq("id", input.userId);
  if (error) return { ok: false, error: error.message };

  // A retried ban may have produced several open audit records. Lift all
  // of them rather than maybeSingle(), which fails when more than one exists.
  const { error: liftError } = await admin
    .from("bans")
    .update({
      lifted_at: new Date().toISOString(),
      lift_note: input.liftNote ?? "",
    })
    .eq("user_id", input.userId)
    .is("lifted_at", null);
  if (liftError) {
    return { ok: false, error: "Sign-in access was restored, but the ban history could not be updated. Retry the unban." };
  }

  await recordAdminAction({
    adminId: input.adminId,
    action: "user_unbanned",
    targetType: "profile",
    targetId: input.userId,
    details: { liftNote: input.liftNote ?? "" },
  });

  return { ok: true };
}

export async function deleteUserCompletely(input: {
  adminId: string;
  userId: string;
  note?: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "Console is not configured." };

  const { data: target } = await admin
    .from("profiles")
    .select("role")
    .eq("id", input.userId)
    .maybeSingle();
  if (!target) return { ok: false, error: "User not found." };
  if (target.role === "admin") {
    return { ok: false, error: "Admin accounts cannot be deleted here." };
  }

  const deletion = await deleteUserAndFiles(admin, input.userId, input.adminId);
  if (!deletion.ok) return deletion;

  // The durable deletion job is the minimized audit record; do not retain
  // profile identifiers or free-text notes in a second post-delete audit.

  return { ok: true };
}
