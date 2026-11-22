"use server";

import { revalidatePath } from "next/cache";
import { earningsRecordSchema } from "@repo/experts-shared/schemas";
import { getActiveAdminProfile as getAdminProfile } from "@/services/auth.service";
import { addEarningsRecord, markEarningsPaid } from "@/services/earnings.service";

type ActionResult = { ok: boolean; error?: string };

export async function addEarningsRecordAction(input: unknown): Promise<ActionResult> {
  const profile = await getAdminProfile();
  if (!profile || profile.role !== "admin") {
    return { ok: false, error: "Admin session required." };
  }

  const parsed = earningsRecordSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form" };
  }

  const result = await addEarningsRecord(profile.id, parsed.data);
  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/earnings");
  return { ok: true };
}

export async function markEarningsPaidAction(recordId: string): Promise<ActionResult> {
  const profile = await getAdminProfile();
  if (!profile || profile.role !== "admin") {
    return { ok: false, error: "Admin session required." };
  }

  const result = await markEarningsPaid(profile.id, recordId);
  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/earnings");
  return { ok: true };
}
