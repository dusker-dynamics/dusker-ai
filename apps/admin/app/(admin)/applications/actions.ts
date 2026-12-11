"use server";

import { revalidatePath } from "next/cache";
import { applicationReviewSchema } from "@repo/experts-shared/schemas";
import { getActiveAdminProfile as getAdminProfile } from "@/services/auth.service";
import { setApplicationStatus } from "@/services/applications.service";

type ActionResult = { ok: boolean; error?: string; conflict?: boolean };

export async function setApplicationStatusAction(
  applicationId: string,
  status: string,
  note: string,
  expectedStatus: string,
): Promise<ActionResult> {
  const profile = await getAdminProfile();
  if (!profile || profile.role !== "admin") {
    return { ok: false, error: "Admin session required." };
  }

  if (!["in_review", "submitted"].includes(expectedStatus)) return { ok: false, error: "This status cannot be reviewed." };
  const parsed = applicationReviewSchema.safeParse({ status, note });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form" };
  }

  const result = await setApplicationStatus({
    adminId: profile.id,
    applicationId,
    expectedStatus,
    status: parsed.data.status,
    note: parsed.data.note ?? "",
  });
  if (!result.ok) return result;

  revalidatePath("/applications");
  revalidatePath(`/applications/${applicationId}`);
  return { ok: true };
}
