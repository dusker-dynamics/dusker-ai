"use server";

import { revalidatePath } from "next/cache";
import { retryDeletionJob } from "@/services/user-deletion.service";
import { getActiveAdminProfile as getAdminProfile } from "@/services/auth.service";
import {
  processDeletionRequest,
  rejectDeletionRequest,
} from "@/services/deletions.service";

type ActionResult = { ok: boolean; error?: string };

export async function retryDeletionAction(id: string): Promise<ActionResult> {
  const result = await retryDeletionJob(id);
  revalidatePath("/deletions");
  return result;
}

export async function processDeletionRequestAction(requestId: string): Promise<ActionResult> {
  const profile = await getAdminProfile();
  if (!profile || profile.role !== "admin") {
    return { ok: false, error: "Admin session required." };
  }

  const result = await processDeletionRequest({ adminId: profile.id, requestId });
  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/deletions");
  return { ok: true };
}

export async function rejectDeletionRequestAction(
  requestId: string,
  note: string,
): Promise<ActionResult> {
  const profile = await getAdminProfile();
  if (!profile || profile.role !== "admin") {
    return { ok: false, error: "Admin session required." };
  }

  if (note.trim().length < 3) {
    return { ok: false, error: "Add a short note explaining the decision." };
  }

  const result = await rejectDeletionRequest({ adminId: profile.id, requestId, note });
  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/deletions");
  return { ok: true };
}
