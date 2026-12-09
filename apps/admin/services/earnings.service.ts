import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { PAGE_SIZE } from "@repo/experts-shared/constants";
import { recordAdminAction } from "./audit.service";
import { hasActiveAdminSession } from "./auth.service";

export type EarningsRow = {
  id: string;
  user_id: string;
  user_name: string;
  amount: number;
  currency: string;
  kind: string;
  description: string;
  effective_date: string;
  status: string;
  notes: string;
  created_at: string;
};

export async function listEarnings(options: {
  status?: string;
  userId?: string;
  page?: number;
}): Promise<{ items: EarningsRow[]; total: number }> {
  if (!(await hasActiveAdminSession())) return { items: [], total: 0 };
  const admin = createAdminClient();
  if (!admin) return { items: [], total: 0 };

  const page = options.page ?? 1;
  let query = admin
    .from("earnings_records")
    .select(
      `id, user_id, amount, currency, kind, description, effective_date, status, notes, created_at,
        user:profiles!earnings_records_user_id_fkey ( full_name )`,
      { count: "exact" },
    )
    .order("effective_date", { ascending: false })
    .order("id", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  if (options.status && options.status !== "all")
    query = query.eq("status", options.status);
  if (options.userId) query = query.eq("user_id", options.userId);

  const { data, count, error } = await query;
  if (error) throw new Error("Could not load earnings records. Please try again.");

  return {
    items: (data ?? []).map((row) => ({
      id: row.id as string,
      user_id: row.user_id as string,
      user_name: singleName(row.user) ?? "",
      amount: Number(row.amount),
      currency: row.currency as string,
      kind: row.kind as string,
      description: row.description as string,
      effective_date: row.effective_date as string,
      status: row.status as string,
      notes: (row.notes as string) ?? "",
      created_at: row.created_at as string,
    })),
    total: count ?? 0,
  };
}

function singleName(user: unknown): string | null {
  if (Array.isArray(user))
    return (user[0] as { full_name?: string } | undefined)?.full_name ?? null;
  return (user as { full_name?: string } | null)?.full_name ?? null;
}

export async function addEarningsRecord(
  adminId: string,
  input: Record<string, unknown>,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "Console is not configured." };

  const { error } = await admin.from("earnings_records").insert({
    user_id: input.userId,
    amount: input.amount,
    currency: input.currency,
    kind: input.kind,
    description: input.description,
    effective_date: input.effectiveDate,
    status: input.status ?? "recorded",
    notes: input.notes ?? "",
    added_by: adminId,
  });
  if (error) return { ok: false, error: error.message };

  await recordAdminAction({
    adminId,
    action: "earnings_record_added",
    targetType: "earnings_record",
    targetId: null,
    details: {
      userId: input.userId,
      amount: input.amount,
      currency: input.currency,
    },
  });

  return { ok: true };
}

export async function markEarningsPaid(
  adminId: string,
  recordId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "Console is not configured." };

  const { error } = await admin
    .from("earnings_records")
    .update({ status: "paid" })
    .eq("id", recordId);
  if (error) return { ok: false, error: error.message };

  await recordAdminAction({
    adminId,
    action: "earnings_marked_paid",
    targetType: "earnings_record",
    targetId: recordId,
    details: {},
  });

  return { ok: true };
}

/** Users never see earnings (decision #28): no notifications from here. */
export async function earningsTotals(): Promise<{
  recordedUsd: number;
  paidUsd: number;
  recordedInr: number;
  paidInr: number;
}> {
  if (!(await hasActiveAdminSession())) {
    return { recordedUsd: 0, paidUsd: 0, recordedInr: 0, paidInr: 0 };
  }
  const admin = createAdminClient();
  if (!admin) {
    return { recordedUsd: 0, paidUsd: 0, recordedInr: 0, paidInr: 0 };
  }
  const { data, error } = await admin.rpc("admin_earnings_totals");
  if (error) throw new Error("Could not load earnings totals.");
  return {
    recordedUsd: Number(data.recordedUsd), paidUsd: Number(data.paidUsd),
    recordedInr: Number(data.recordedInr), paidInr: Number(data.paidInr),
  };
}
