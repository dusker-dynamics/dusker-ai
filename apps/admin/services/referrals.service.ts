import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import { PAGE_SIZE } from "@repo/experts-shared/constants";
import { recordAdminAction } from "./audit.service";
import { hasActiveAdminSession } from "./auth.service";

export type ReferralRow = {
  id: string;
  referrer_id: string;
  referrer_name: string;
  referred_name: string;
  referred_email: string;
  status: string;
  bonus_amount: number;
  currency: string;
  notes: string;
  created_at: string;
};

export async function listReferrals(options: {
  status?: string;
  page?: number;
}): Promise<{ items: ReferralRow[]; total: number }> {
  if (!(await hasActiveAdminSession())) return { items: [], total: 0 };
  const admin = createAdminClient();
  if (!admin) return { items: [], total: 0 };

  const page = options.page ?? 1;
  let query = admin
    .from("referral_records")
    .select(
      `id, referrer_id, referred_name, referred_email, status, bonus_amount, currency, notes, created_at,
        referrer:profiles!referral_records_referrer_id_fkey ( full_name )`,
      { count: "exact" },
    )
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1);

  if (options.status && options.status !== "all")
    query = query.eq("status", options.status);

  const { data, count, error } = await query;
  if (error) throw new Error("Could not load referrals. Please try again.");

  return {
    items: (data ?? []).map((row) => {
      const referrer = row.referrer as unknown;
      const referrerName = Array.isArray(referrer)
        ? ((referrer[0] as { full_name?: string } | undefined)?.full_name ?? "")
        : ((referrer as { full_name?: string } | null)?.full_name ?? "");
      return {
        id: row.id as string,
        referrer_id: row.referrer_id as string,
        referrer_name: referrerName,
        referred_name: row.referred_name as string,
        referred_email: row.referred_email as string,
        status: row.status as string,
        bonus_amount: Number(row.bonus_amount),
        currency: row.currency as string,
        notes: (row.notes as string) ?? "",
        created_at: row.created_at as string,
      };
    }),
    total: count ?? 0,
  };
}

export async function addReferralRecord(
  adminId: string,
  input: Record<string, unknown>,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "Console is not configured." };

  const { error } = await admin.from("referral_records").insert({
    referrer_id: input.referrerId,
    referred_name: input.referredName,
    referred_email: input.referredEmail,
    status: input.status ?? "pending",
    bonus_amount: input.bonusAmount ?? 0,
    currency: input.currency,
    notes: input.notes ?? "",
    added_by: adminId,
  });
  if (error) return { ok: false, error: error.message };

  await recordAdminAction({
    adminId,
    action: "referral_record_added",
    targetType: "referral_record",
    targetId: null,
    details: {
      referrerId: input.referrerId,
      referredEmail: input.referredEmail,
    },
  });

  return { ok: true };
}

export async function updateReferralStatus(
  adminId: string,
  recordId: string,
  status: "pending" | "completed" | "rejected",
): Promise<{ ok: true } | { ok: false; error: string }> {
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "Console is not configured." };

  const { error } = await admin
    .from("referral_records")
    .update({ status })
    .eq("id", recordId);
  if (error) return { ok: false, error: error.message };

  await recordAdminAction({
    adminId,
    action: "referral_status_updated",
    targetType: "referral_record",
    targetId: recordId,
    details: { status },
  });

  return { ok: true };
}
