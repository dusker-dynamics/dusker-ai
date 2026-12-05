import "server-only";
import { randomUUID } from "node:crypto";
import { sendDurableEmail } from "@repo/experts-shared/delivery";
import { createLogger } from "@/lib/logger";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getResendApiKey } from "@/lib/supabase/env";

const logger = createLogger("email");

/**
 * Storage service: the only place uploads/removals happen.
 * User-session uploads go to the owner's own folder; admins use service
 * role for listing media.
 */
export async function uploadUserFile(bucket: "resumes" | "avatars", file: File): Promise<string> {
  const supabase = await createClient();
  if (!supabase) throw new Error("Platform is not configured yet.");
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Please sign in again.");

  const path = `${user.id}/${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const { error } = await supabase.storage
    .from(bucket)
    .upload(path, await file.arrayBuffer(), {
      contentType: file.type,
      upsert: false,
    });
  if (error) throw new Error(`Upload failed: ${error.message}`);
  return path;
}

export async function removeUserFile(bucket: "resumes" | "avatars", path: string) {
  const supabase = await createClient();
  if (!supabase) return;
  await supabase.storage.from(bucket).remove([path]);
}

export async function getPublicUrl(bucket: "avatars" | "listing-media", path: string): Promise<string | null> {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl || null;
}

/** Signed URL for reading a private resume (owner or admin). */
export async function getResumeSignedUrl(path: string): Promise<string | null> {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data } = await supabase.storage
    .from("resumes")
    .createSignedUrl(path, 60 * 10);
  return data?.signedUrl ?? null;
}

/** Queue first, attempt immediately; Admin's scheduled worker retries failures. */
export async function sendEmail(input: {
  to: string;
  subject: string;
  html: string;
  kind: string;
  userId?: string;
  idempotencyKey?: string;
}): Promise<{ sent: boolean; queued?: boolean }> {
  const admin = createAdminClient();
  if (!admin || !input.userId) return { sent: false };
  try {
    return await sendDurableEmail({ db: admin, apiKey: getResendApiKey(), input: {
      ...input, userId: input.userId, key: input.idempotencyKey ?? `experts-email/${randomUUID()}`,
    } });
  } catch {
    logger.error("Email queue or immediate delivery failed", { kind: input.kind });
    return { sent: false };
  }
}
