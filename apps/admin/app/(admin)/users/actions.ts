"use server";

import { revalidatePath } from "next/cache";
import { banSchema, unbanSchema } from "@repo/experts-shared/schemas";
import { getActiveAdminProfile as getAdminProfile } from "@/services/auth.service";
import { banUser, deleteUserCompletely, unbanUser } from "@/services/users.service";

type ActionResult = { ok: boolean; error?: string };

async function requireAdmin(): Promise<{ ok: true; adminId: string } | { ok: false; error: string }> {
  const profile = await getAdminProfile();
  if (!profile || profile.role !== "admin") {
    return { ok: false, error: "Admin session required." };
  }
  return { ok: true, adminId: profile.id };
}

export async function banUserAction(userId: string, input: unknown): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const parsed = banSchema.safeParse({ userId, ...(input as object) });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form" };
  }

  const result = await banUser({
    adminId: auth.adminId,
    userId: parsed.data.userId,
    reason: parsed.data.reason,
  });
  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/users");
  revalidatePath(`/users/${userId}`);
  return { ok: true };
}

export async function unbanUserAction(userId: string, input: unknown): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const parsed = unbanSchema.safeParse({ userId, ...(input as object) });
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Check the form" };
  }

  const result = await unbanUser({
    adminId: auth.adminId,
    userId: parsed.data.userId,
    liftNote: parsed.data.liftNote,
  });
  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/users");
  revalidatePath(`/users/${userId}`);
  return { ok: true };
}

export async function deleteUserAction(userId: string, note: string): Promise<ActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const result = await deleteUserCompletely({
    adminId: auth.adminId,
    userId,
    note,
  });
  if (!result.ok) return { ok: false, error: result.error };

  revalidatePath("/users");
  return { ok: true };
}
