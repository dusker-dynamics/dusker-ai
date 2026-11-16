import "server-only";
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

/** Admin: signed URL for any resume (service role). */
export async function getAnyResumeSignedUrl(path: string): Promise<string | null> {
  const admin = createAdminClient();
  if (!admin) return null;
  const { data } = await admin.storage.from("resumes").createSignedUrl(path, 60 * 10);
  return data?.signedUrl ?? null;
}

/**
 * Email service (transactional). Resend-backed when configured; the SMS
 * channel is stubbed for a later phase.
 */
export async function sendEmail(input: {
  to: string;
  subject: string;
  html: string;
  kind: string;
  userId?: string;
}): Promise<{ sent: boolean }> {
  const apiKey = getResendApiKey();
  const admin = createAdminClient();

  if (!apiKey || !admin) {
    if (admin && input.userId) {
      await admin.from("email_log").insert({
        user_id: input.userId,
        kind: input.kind,
        to_email: input.to,
        error: "resend_not_configured",
      });
    }
    logger.warn("Email skipped — Resend not configured", { kind: input.kind });
    return { sent: false };
  }

  try {
    const { Resend } = await import("resend");
    const resend = new Resend(apiKey);
    const { data, error } = await resend.emails.send({
      from: "Dusker Experts <noreply@dusker.ai>",
      to: [input.to],
      subject: input.subject,
      html: input.html,
    });

    await admin.from("email_log").insert({
      user_id: input.userId ?? null,
      kind: input.kind,
      to_email: input.to,
      provider_id: data?.id ?? null,
      error: error?.message ?? null,
    });

    if (error) {
      logger.error("Resend rejected an email", { kind: input.kind, message: error.message });
    } else {
      logger.info("Email sent", { kind: input.kind });
    }

    return { sent: !error };
  } catch (error) {
    await admin.from("email_log").insert({
      user_id: input.userId ?? null,
      kind: input.kind,
      to_email: input.to,
      error: error instanceof Error ? error.message : "send_failed",
    });
    logger.error("Email delivery threw", { kind: input.kind, error });
    return { sent: false };
  }
}
