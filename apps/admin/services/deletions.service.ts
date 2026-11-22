import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { recordAdminAction } from "./audit.service";
import { sendEmail } from "./email.service";
import { createNotification } from "@/services/notifications.service";
import { escapeHtml } from "@/lib/html";
import { deleteUserAndFiles } from "./user-deletion.service";
import { hasActiveAdminSession } from "./auth.service";
import { createLogger } from "@/lib/logger";

const logger = createLogger("admin-deletions");

export type DeletionRequestRow = {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  reason: string | null;
  status: string;
  requested_at: string;
  processed_at: string | null;
  note: string | null;
};

export async function listDeletionRequests(pendingPage = 1, processedPage = 1): Promise<{
  items: DeletionRequestRow[];
  pendingTotal?: number;
  processedTotal?: number;
}> {
  if (!(await hasActiveAdminSession())) return { items: [] };
  const admin = createAdminClient();
  if (!admin) return { items: [] };

  const base = () => admin.from("deletion_requests").select(
    `id, user_id, reason, status, requested_at, processed_at, note, user:profiles!deletion_requests_user_id_fkey (full_name)`, { count: "exact" });
  const [pending, processed] = await Promise.all([
    base().eq("status", "pending").order("requested_at").order("id").range((pendingPage - 1) * 25, pendingPage * 25 - 1),
    base().neq("status", "pending").order("requested_at", { ascending: false }).order("id").range((processedPage - 1) * 25, processedPage * 25 - 1),
  ]);
  if (pending.error || processed.error) {
    const error = pending.error ?? processed.error;
    logger.error("Deletion requests query failed", { code: error?.code, message: error?.message });
    throw new Error("Could not load deletion requests.");
  }
  const data = [...(pending.data ?? []), ...(processed.data ?? [])];

  const userIds = (data ?? []).map((row) => row.user_id as string);
  const emails = new Map<string, string>();
  await Promise.all([...new Set(userIds)].map(async (userId) => {
    const { data: authUser } = await admin.auth.admin.getUserById(userId);
    if (authUser?.user?.email) emails.set(userId, authUser.user.email);
  }));

  return {
    pendingTotal: pending.count ?? 0,
    processedTotal: processed.count ?? 0,
    items: (data ?? []).map((row) => {
      const user = row.user as unknown;
      const userName = Array.isArray(user)
        ? ((user[0] as { full_name?: string } | undefined)?.full_name ?? "")
        : ((user as { full_name?: string } | null)?.full_name ?? "");
      return {
        id: row.id as string,
        user_id: row.user_id as string,
        user_name: userName,
        user_email: emails.get(row.user_id as string) ?? "",
        reason: (row.reason as string | null) ?? null,
        status: row.status as string,
        requested_at: row.requested_at as string,
        processed_at: (row.processed_at as string | null) ?? null,
        note: (row.note as string | null) ?? null,
      };
    }),
  };
}

/** Accept: hard-delete the user (cascades wipe profile + applications). */
export async function processDeletionRequest(input: {
  adminId: string;
  requestId: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "Console is not configured." };

  const { data: request } = await admin
    .from("deletion_requests")
    .select("id, user_id, status")
    .eq("id", input.requestId)
    .single();
  if (!request) return { ok: false, error: "Request not found." };
  if (request.status !== "pending") {
    return { ok: false, error: "This request was already processed." };
  }

  const { data: target } = await admin
    .from("profiles")
    .select("role")
    .eq("id", request.user_id as string)
    .maybeSingle();
  if (target?.role === "admin") {
    return { ok: false, error: "Admin accounts cannot be deleted here." };
  }

  const deletion = await deleteUserAndFiles(admin, request.user_id as string, input.adminId);
  if (!deletion.ok) return deletion;

  await recordAdminAction({
    adminId: input.adminId,
    action: "deletion_request_processed",
    targetType: "deletion_request",
    targetId: input.requestId,
    details: { outcome: "completed" },
  });

  return { ok: true };
}

/** Reject: keep the account, explain why in a note. */
export async function rejectDeletionRequest(input: {
  adminId: string;
  requestId: string;
  note: string;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "Console is not configured." };

  const { data: request } = await admin
    .from("deletion_requests")
    .select("id, user_id, status")
    .eq("id", input.requestId)
    .single();
  if (!request) return { ok: false, error: "Request not found." };
  if (request.status !== "pending") {
    return { ok: false, error: "This request was already processed." };
  }

  await admin
    .from("deletion_requests")
    .update({
      status: "rejected",
      processed_at: new Date().toISOString(),
      note: input.note,
    })
    .eq("id", input.requestId);

  const userId = request.user_id as string;
  const { data: authUser } = await admin.auth.admin.getUserById(userId);
  const email = authUser?.user?.email;

  await createNotification({
    userId,
    kind: "deletion_rejected",
    title: "Your deletion request was declined",
    body:
      input.note ||
      "An administrator reviewed your request and declined it. Contact support for details.",
    options: { ignorePreferences: true },
  });

  if (email) {
    await sendEmail({
      userId,
      to: email,
      kind: "deletion_rejected",
      subject: "About your deletion request — Dusker Experts",
      html: `<p>Your account deletion request was reviewed and declined.</p>${
        input.note ? `<p><em>Note:</em> ${escapeHtml(input.note)}</p>` : ""
      }<p style="color:#64645f">Dusker Experts</p>`,
    });
  }

  await recordAdminAction({
    adminId: input.adminId,
    action: "deletion_request_rejected",
    targetType: "deletion_request",
    targetId: input.requestId,
    details: { note: input.note },
  });

  return { ok: true };
}
