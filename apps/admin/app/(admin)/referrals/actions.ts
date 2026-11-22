"use server";

import { revalidatePath } from "next/cache";
import { referralRecordSchema } from "@repo/experts-shared/schemas";
import { getActiveAdminProfile as getAdminProfile } from "@/services/auth.service";
import { addReferralRecord, updateReferralStatus } from "@/services/referrals.service";

type ActionResult = { ok: boolean; error?: string };

export async function addReferralRecordAction(input: unknown): Promise<ActionResult> {
  const profile = await getAdminProfile();
  if (!profile || profile.role !== "admin") {
    return { ok: false, error: "Admin session required." };
  }

  const parsed = referralRecordSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form" };
  }

  const result = await addReferralRecord(profile.id, parsed.data);
  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/referrals");
  return { ok: true };
}

export async function updateReferralStatusAction(
  recordId: string,
  status: "pending" | "completed" | "rejected",
): Promise<ActionResult> {
  const profile = await getAdminProfile();
  if (!profile || profile.role !== "admin") {
    return { ok: false, error: "Admin session required." };
  }

  const result = await updateReferralStatus(profile.id, recordId, status);
  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/referrals");
  return { ok: true };
}
