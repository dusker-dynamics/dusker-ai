import "server-only";
import { isOwnedStoragePath } from "@repo/experts-shared/access";
import { createAdminClient } from "@/lib/supabase/admin";
import { hasActiveAdminSession } from "./auth.service";

type Admin = NonNullable<ReturnType<typeof createAdminClient>>;
type Result = { ok: true } | { ok: false; error: string };

/** Enumerate the owner prefix, including orphan files absent from metadata. */
async function ownerFiles(admin: Admin, bucket: string, owner: string, prefix = owner): Promise<string[]> {
  const files: string[] = [];
  for (let offset = 0; ; offset += 100) {
    const { data, error } = await admin.storage.from(bucket).list(prefix, { limit: 100, offset, sortBy: { column: "name", order: "asc" } });
    if (error || !data) throw new Error("storage-list");
    for (const entry of data) {
      const path = `${prefix}/${entry.name}`;
      if (!isOwnedStoragePath(owner, path)) throw new Error("storage-path");
      if (entry.id) files.push(path);
      else files.push(...await ownerFiles(admin, bucket, owner, path));
    }
    if (data.length < 100) return files;
  }
}

async function runDeletion(admin: Admin, job: { id: string; owner_id: string | null; attempts: number }): Promise<Result> {
  if (!job.owner_id) return { ok: true };
  const owner = job.owner_id;
  let stage = "account-check";
  try {
    const { data: profile, error } = await admin.from("profiles").select("role").eq("id", owner).maybeSingle();
    if (error) throw error;
    if (profile?.role === "admin") return { ok: false, error: "Admin accounts cannot be deleted here." };
    const { error: attemptError } = await admin.from("account_deletion_jobs").update({
      attempts: job.attempts + 1, updated_at: new Date().toISOString(), status: "pending", failure_stage: null,
    }).eq("id", job.id);
    if (attemptError) throw attemptError;
    if (profile) {
      stage = "account-lock";
      // Stop both existing-JWT writes (RLS) and new sign-ins before enumerating.
      const { error: lockError } = await admin.from("profiles").update({ status: "banned" }).eq("id", owner);
      if (lockError) throw lockError;
      const { error: banError } = await admin.auth.admin.updateUserById(owner, { ban_duration: "876000h" });
      if (banError) throw banError;
    }
    stage = "storage-cleanup";
    for (const bucket of ["avatars", "resumes"]) {
      const paths = await ownerFiles(admin, bucket, owner);
      for (let offset = 0; offset < paths.length; offset += 100) {
        const { error: removeError } = await admin.storage.from(bucket).remove(paths.slice(offset, offset + 100));
        if (removeError) throw removeError;
      }
    }
    stage = "account-delete";
    const { error: deleteError } = await admin.auth.admin.deleteUser(owner);
    if (deleteError && deleteError.code !== "user_not_found") throw deleteError;
    stage = "completion-record";
    const { error: finishError } = await admin.from("account_deletion_jobs").update({
      owner_id: null, status: "completed", completed_at: new Date().toISOString(),
      updated_at: new Date().toISOString(), failure_stage: null,
    }).eq("id", job.id);
    if (finishError) throw finishError;
    return { ok: true };
  } catch {
    await admin.from("account_deletion_jobs").update({ status: "retry", failure_stage: stage, updated_at: new Date().toISOString() }).eq("id", job.id);
    return { ok: false, error: "Deletion is incomplete. Retry the operation from Deletion requests; accounts locked for deletion stay locked until cleanup finishes." };
  }
}

export async function deleteUserAndFiles(admin: Admin, userId: string, adminId: string): Promise<Result> {
  if (!(await hasActiveAdminSession())) return { ok: false, error: "Active admin session required." };
  const { error } = await admin.from("account_deletion_jobs").upsert({ owner_id: userId, admin_id: adminId }, { onConflict: "owner_id", ignoreDuplicates: true });
  if (error) return { ok: false, error: "Could not create the deletion operation." };
  const { data: job, error: readError } = await admin.from("account_deletion_jobs").select("id, owner_id, attempts").eq("owner_id", userId).single();
  if (readError || !job) return { ok: false, error: "Could not load the deletion operation." };
  return runDeletion(admin, job);
}

export async function retryDeletionJob(id: string): Promise<Result> {
  if (!(await hasActiveAdminSession())) return { ok: false, error: "Active admin session required." };
  const admin = createAdminClient();
  if (!admin) return { ok: false, error: "Console is not configured." };
  const { data, error } = await admin.from("account_deletion_jobs").select("id, owner_id, attempts").eq("id", id).single();
  if (error || !data) return { ok: false, error: "Operation not found." };
  return runDeletion(admin, data);
}

export async function listDeletionJobs(page = 1) {
  if (!(await hasActiveAdminSession())) return { items: [], pendingTotal: 0 };
  const admin = createAdminClient();
  if (!admin) return { items: [], pendingTotal: 0 };
  const columns = "id, status, created_at, completed_at, failure_stage";
  const [pending, completed] = await Promise.all([
    admin.from("account_deletion_jobs").select(columns, { count: "exact" }).neq("status", "completed")
      .order("created_at").order("id").range((page - 1) * 25, page * 25 - 1),
    admin.from("account_deletion_jobs").select(columns).eq("status", "completed")
      .order("completed_at", { ascending: false }).order("id").limit(25),
  ]);
  if (pending.error || completed.error) throw new Error("Could not load deletion operations.");
  return { items: [...(pending.data ?? []), ...(completed.data ?? [])], pendingTotal: pending.count ?? 0 };
}
