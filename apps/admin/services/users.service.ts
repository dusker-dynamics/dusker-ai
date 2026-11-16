import "server-only";

import { createLogger } from "@/lib/logger";
import { createAdminClient } from "@/lib/supabase/admin";
import { single } from "@/lib/supabase/embed";
import { PAGE_SIZE } from "@repo/experts-shared/constants";
import { recordAdminAction } from "./audit.service";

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
  const admin = createAdminClient();
  if (!admin) return { items: [], total: 0 };

  const page = options.page ?? 1;
  const searching = Boolean(options.search);
  const term = (options.search ?? "").toLowerCase();

  let query = admin
    .from("profiles")
    .select("id, full_name, status, role, phone, phone_verified_at, created_at")
    .order("created_at", { ascending: false });

  if (options.status && options.status !== "all") {
    query = query.eq("status", options.status);
  }

  const { data: profiles } = await query.limit(searching ? 500 : 10000);
  let rows = profiles ?? [];

  if (searching) {
    // Emails live in auth, not profiles: merge an email search into name/phone hits.
    const { data: authUsers } = await admin.auth.admin.listUsers({ perPage: 500 });
    const emailMatchIds = (authUsers?.users ?? [])
      .filter((user) => (user.email ?? "").toLowerCase().includes(term))
      .map((user) => user.id);
    const missing = emailMatchIds.filter(
      (id) => !rows.some((row) => row.id === id),
    );
    if (missing.length > 0) {
      const { data: extra } = await admin
        .from("profiles")
        .select("id, full_name, status, role, phone, phone_verified_at, created_at")
        .in("id", missing);
      rows = [...rows, ...(extra ?? [])];
    }
  }

  const total = rows.length;
  const paged = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const ids = paged.map((row) => row.id);

  const [{ data: authUsers }, { data: counts }] = await Promise.all([
    admin.auth.admin.listUsers({ perPage: 500 }),
    ids.length > 0
      ? admin.from("applications").select("user_id").in("user_id", ids)
      : Promise.resolve({ data: [] as Array<{ user_id: string }> }),
  ]);

  const emailById = new Map(
    (authUsers?.users ?? []).map((user) => [user.id, user.email ?? ""]),
  );
  const countByUser = new Map<string, number>();
  for (const row of counts ?? []) {
    countByUser.set(row.user_id as string, (countByUser.get(row.user_id as string) ?? 0) + 1);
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
  const admin = createAdminClient();
  if (!admin) return null;

  const [profile, bans, applications, deletionRequests, earnings, referrals, resumes] =
    await Promise.all([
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
    ]);

  const { data: authUser } = await admin.auth.admin.getUserById(userId);

  // Admin-signed URLs for the user's resumes (private bucket).
  const resumesWithUrls = await Promise.all(
    (resumes.data ?? []).map(async (resume) => {
      const { data: signed } = await admin.storage
        .from("resumes")
        .createSignedUrl(resume.path as string, 60 * 60);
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
      opportunity: single<{ id: string; slug: string; title: string; status: string }>(
        row.opportunity,
      ),
    })),
    deletion_requests: deletionRequests.data ?? [],
    earnings: earnings.data ?? [],
    referrals: referrals.data ?? [],
    resumes: resumesWithUrls,
  };
}

export async function banUser(input: {
  adminId: string;
  userId: string;
  reason: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "Console is not configured." };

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

  // Kill active sessions immediately (instant block, decision #7).
  try {
    await admin.auth.admin.signOut(input.userId);
  } catch (error) {
    logger.warn("Could not force sign-out for banned user", { userId: input.userId, error });
  }

  await recordAdminAction({
    adminId: input.adminId,
    action: "user_banned",
    targetType: "profile",
    targetId: input.userId,
    details: { reason: input.reason },
  });

  return { ok: true };
}

export async function unbanUser(input: {
  adminId: string;
  userId: string;
  liftNote?: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "Console is not configured." };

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
      .update({ lifted_at: new Date().toISOString(), lift_note: input.liftNote ?? "" })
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

  // Cascades wipe profiles and sub-tables; storage objects stay but are orphaned.
  const { error } = await admin.auth.admin.deleteUser(input.userId);
  if (error) return { ok: false, error: error.message };

  await recordAdminAction({
    adminId: input.adminId,
    action: "user_deleted",
    targetType: "profile",
    targetId: input.userId,
    details: { note: input.note ?? "" },
  });

  return { ok: true };
}
