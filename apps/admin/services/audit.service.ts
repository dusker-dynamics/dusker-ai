import "server-only";

import { createLogger } from "@/lib/logger";
import { createAdminClient } from "@/lib/supabase/admin";
import { PAGE_SIZE } from "@repo/experts-shared/constants";
import { hasActiveAdminSession } from "./auth.service";

const logger = createLogger("admin-audit");

export type AuditEntry = {
  id: string;
  admin_id: string | null;
  action: string;
  target_type: string;
  target_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
};

/** Append an admin action to the audit trail. Never throws — logging must not break operations. */
export async function recordAdminAction(input: {
  adminId: string;
  action: string;
  targetType: string;
  targetId?: string | null;
  details?: Record<string, unknown>;
}): Promise<void> {
  const admin = createAdminClient();
  if (!admin) return;
  try {
    await admin.from("admin_actions").insert({
      admin_id: input.adminId,
      action: input.action,
      target_type: input.targetType,
      target_id: input.targetId ?? null,
      details: input.details ?? {},
    });
  } catch (error) {
    // Audit write failures must not break the operation itself — but they
    // must be visible.
    logger.error("Audit trail write failed", { action: input.action, error });
  }
}

export async function listAuditEntries(
  page = 1,
): Promise<{ items: AuditEntry[]; total: number }> {
  if (!(await hasActiveAdminSession())) return { items: [], total: 0 };
  const admin = createAdminClient();
  if (!admin) return { items: [], total: 0 };

  const { data, count, error } = await admin.from("admin_actions").select("*", { count: "exact" })
    .order("created_at", { ascending: false }).order("id", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);
  if (error) throw new Error("Could not load audit entries.");
  const ids = [...new Set((data ?? []).map((row) => row.admin_id as string | null).filter((id): id is string => Boolean(id)))];
  const admins = ids.length ? await admin.from("profiles").select("id, full_name").in("id", ids) : { data: [] };

  const names = new Map(
    (admins.data ?? []).map((row) => [
      row.id as string,
      row.full_name as string,
    ]),
  );

  return {
    items: (data ?? []).map((row) => ({
      id: row.id as string,
      admin_id: row.admin_id as string | null,
      action: row.action as string,
      target_type: row.target_type as string,
      target_id: (row.target_id as string | null) ?? null,
      details: (row.details as Record<string, unknown>) ?? {},
      created_at: row.created_at as string,
      adminName: row.admin_id
        ? (names.get(row.admin_id as string) ?? "Unknown")
        : "System",
    })) as AuditEntry[],
    total: count ?? 0,
  };
}
