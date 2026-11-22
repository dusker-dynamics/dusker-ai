import "server-only";
import { isOwnedStoragePath } from "@repo/experts-shared/access";

import { createLogger } from "@/lib/logger";
import { createAdminClient } from "@/lib/supabase/admin";
import { single } from "@/lib/supabase/embed";
import { PAGE_SIZE } from "@repo/experts-shared/constants";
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

  const page = Math.max(1, Math.trunc(options.page ?? 1));
  const term = (options.search ?? "")
    .trim()
    .toLowerCase()
    .slice(0, 100)
    .replace(/[^\p{L}\p{N}@._+\-\s]/gu, " ");
  const searching = term.length > 0;

  let query = admin
    .from("profiles")
    .select(
      "id, full_name, status, role, phone, phone_verified_at, created_at",
      {
        count: "exact",
      },
    )
    .order("created_at", { ascending: false });

  if (options.status && options.status !== "all") {
    query = query.eq("status", options.status);
  }

  if (searching) {
    query = query.or(`full_name.ilike.%${term}%,phone.ilike.%${term}%`);
  }

  const profileResult = searching
    ? await query.limit(500)
    : await query.range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  let rows = profileResult.data ?? [];

  if (searching) {
    // Emails live in auth, not profiles: merge an email search into name/phone hits.
    const { data: authUsers } = await admin.auth.admin.listUsers({
      perPage: 1000,
    });
    const emailMatchIds = (authUsers?.users ?? [])
      .filter((user) => (user.email ?? "").toLowerCase().includes(term))
      .map((user) => user.id);
    const missing = emailMatchIds.filter(
      (id) => !rows.some((row) => row.id === id),
    );
    if (missing.length > 0) {
      let extraQuery = admin
        .from("profiles")
        .select(
          "id, full_name, status, role, phone, phone_verified_at, created_at",
        )
        .in("id", missing);
      if (options.status && options.status !== "all") {
        extraQuery = extraQuery.eq("status", options.status);
      }
      const { data: extra } = await extraQuery;
      rows = [...rows, ...(extra ?? [])];
    }
  }

  const total = searching ? rows.length : (profileResult.count ?? 0);
  const paged = searching
    ? rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
    : rows;
  const ids = paged.map((row) => row.id);

  const [authUsers, { data: counts }] = await Promise.all([
    Promise.all(ids.map((id) => admin.auth.admin.getUserById(id as string))),
    ids.length > 0
      ? admin.from("applications").select("user_id").in("user_id", ids)
      : Promise.resolve({ data: [] as Array<{ user_id: string }> }),
  ]);

  const emailById = new Map(
    authUsers.flatMap((result) => {
      const user = result.data.user;
      return user ? [[user.id, user.email ?? ""] as const] : [];
    }),
  );
  const countByUser = new Map<string, number>();
  for (const row of counts ?? []) {
    countByUser.set(
      row.user_id as string,
      (countByUser.get(row.user_id as string) ?? 0) + 1,
    );
  }

  return {
    items: paged.map((row) => ({
      id: row.id as string,
      full_name: (row.full_name as string) ?? "",
      email: emailById.get(row.id as string) ?? "",
      status: (row.status as string) ?? "active",
      role: (row.role as string) ?? "user",
      phone: (row.phone as string | null) ?? null,
      phone_verified_at: (row.phone_verified_at as string | null) ?? null,
      created_at: row.created_at as string,
      applications_count: countByUser.get(row.id as string) ?? 0,
    })),
    total,
  };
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

  const { error: authError } = await admin.auth.admin.updateUserById(input.userId, {
    ban_duration: "none",
  });
  if (authError) return { ok: false, error: "Could not restore sign-in access. Please try again." };

  const { error } = await admin
    .from("profiles")
    .update({ status: "active" })
    .eq("id", input.userId);
  if (error) return { ok: false, error: error.message };

  const { data: openBan } = await admin
    .from("bans")
    .select("id")
    .eq("user_id", input.userId)
    .is("lifted_at", null)
    .order("banned_at", { ascending: false })
    .maybeSingle();

  if (openBan) {
    await admin
      .from("bans")
      .update({
        lifted_at: new Date().toISOString(),
        lift_note: input.liftNote ?? "",
      })
      .eq("id", openBan.id);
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

  const deletion = await deleteUserAndFiles(admin, input.userId);
  if (!deletion.ok) return deletion;

  await recordAdminAction({
    adminId: input.adminId,
    action: "user_deleted",
    targetType: "profile",
    targetId: input.userId,
    details: { note: input.note ?? "" },
  });

  return { ok: true };
}
