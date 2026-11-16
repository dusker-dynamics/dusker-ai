import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { createLogger } from "@/lib/logger";
import { sendEmail } from "@/services/storage.service";

const logger = createLogger("email-verification");

/**
 * Platform-owned email verification (decision Q1-A).
 * Supabase "Confirm email" is off — signup grants a session immediately and
 * email verification is a non-blocking side quest: a signed HMAC token links
 * to /api/email/verify, which stamps profiles.email_verified_at (service
 * role, since users must never set that column themselves).
 */

const TOKEN_TTL_MS = 24 * 60 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;

function secret(): string {
  return (
    process.env.EMAIL_VERIFICATION_SECRET ??
    process.env.SUPABASE_SERVICE_ROLE_KEY ??
    ""
  );
}

export function isEmailVerificationConfigured(): boolean {
  return secret().length > 0;
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function createEmailVerificationToken(userId: string): string {
  const payload = `${userId}.${Date.now() + TOKEN_TTL_MS}`;
  return `${Buffer.from(payload).toString("base64url")}.${sign(payload)}`;
}

function parseEmailVerificationToken(token: string): string | null {
  const dot = token.lastIndexOf(".");
  if (dot < 0) return null;
  let payload: string;
  try {
    payload = Buffer.from(token.slice(0, dot), "base64url").toString("utf8");
  } catch {
    return null;
  }
  const separator = payload.lastIndexOf(".");
  if (separator < 0) return null;
  const userId = payload.slice(0, separator);
  const expiresAt = Number(payload.slice(separator + 1));
  const expected = sign(payload);
  const provided = token.slice(dot + 1);
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) return null;
  return userId || null;
}

export function verificationLink(token: string): string {
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  return `${origin}/api/email/verify?token=${encodeURIComponent(token)}`;
}

/** True when a verification email already went out recently (throttle). */
async function recentlySent(toEmail: string): Promise<boolean> {
  const admin = createAdminClient();
  if (!admin) return false;
  const since = new Date(Date.now() - RESEND_COOLDOWN_MS).toISOString();
  const { count } = await admin
    .from("email_log")
    .select("id", { count: "exact", head: true })
    .eq("kind", "email_verification")
    .eq("to_email", toEmail)
    .gte("sent_at", since);
  return (count ?? 0) > 0;
}

/** Sends the verification email. Returns an error string when throttled. */
export async function sendEmailVerification(
  userId: string,
  toEmail: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (await recentlySent(toEmail)) {
    logger.warn("Verification email resend throttled", { toEmail });
    return { ok: false, error: "A verification email was just sent. Wait a minute." };
  }

  const link = verificationLink(createEmailVerificationToken(userId));
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const result = await sendEmail({
    to: toEmail,
    subject: "Confirm your email for Dusker",
    kind: "email_verification",
    userId,
    html: `
      <div style="font-family:ui-sans-serif,system-ui,sans-serif;max-width:480px;margin:0 auto;padding:32px 0">
        <img src="${origin}/brand/dusker-logo.png" width="28" height="28" alt="Dusker"
          style="display:block;background:#fafaf8;border:1px solid #e8e8e4;border-radius:8px;padding:6px;margin:0 0 20px" />
        <p style="font-size:15px;color:#242422;margin:0 0 12px">Hi,</p>
        <p style="font-size:15px;color:#242422;margin:0 0 12px">
          Confirm your email address to finish setting up your Dusker profile:
        </p>
        <p style="margin:0 0 24px">
          <a href="${link}" style="display:inline-block;background:#242422;color:#ffffff;
             font-size:14px;padding:10px 20px;border-radius:6px;text-decoration:none">
            Confirm email
          </a>
        </p>
        <p style="font-size:13px;color:#64645f;margin:0 0 8px">
          This link expires in 24 hours. If you didn't sign up for Dusker, ignore this email.
        </p>
      </div>
    `,
  });

  if (!result.sent) {
    logger.error("Verification email not sent", { toEmail });
    return { ok: false, error: "Email sending is not configured yet. Try again later." };
  }
  logger.info("Verification email sent", { toEmail, userId });
  return { ok: true };
}

/** Validates a token and stamps email_verified_at (service role). */
export async function verifyEmailToken(
  token: string,
): Promise<{ ok: true; userId: string } | { ok: false }> {
  const userId = parseEmailVerificationToken(token);
  if (!userId) {
    logger.warn("Invalid email verification token presented");
    return { ok: false };
  }

  const admin = createAdminClient();
  if (!admin) return { ok: false };

  const { error } = await admin
    .from("profiles")
    .update({ email_verified_at: new Date().toISOString() })
    .eq("id", userId);
  if (error) {
    logger.error("Email verification stamp failed", { userId, error });
    return { ok: false };
  }
  logger.info("Email verified via link", { userId });
  return { ok: true, userId };
}
