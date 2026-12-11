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

function siteOrigin(): string | null {
  const value = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  return value && /^https?:\/\//.test(value) ? value : null;
}

function secret(): string | null {
  const key = process.env.EMAIL_VERIFICATION_SECRET ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
  return key?.trim() ? key : null;
}

export function isEmailVerificationConfigured(): boolean {
  return secret() !== null;
}

function sign(payload: string, key: string): string {
  return createHmac("sha256", key).update(payload).digest("base64url");
}

export function createEmailVerificationToken(
  userId: string,
  email: string,
): string {
  const key = secret();
  if (!key) throw new Error("Email verification is not configured yet.");
  const encodedEmail = Buffer.from(email.trim().toLowerCase()).toString(
    "base64url",
  );
  const payload = `v1.${userId}.${Date.now() + TOKEN_TTL_MS}.${encodedEmail}`;
  return `${Buffer.from(payload).toString("base64url")}.${sign(payload, key)}`;
}

function parseEmailVerificationToken(
  token: string,
  key: string,
): { userId: string; email: string } | null {
  const dot = token.lastIndexOf(".");
  if (dot < 0) return null;
  let payload: string;
  try {
    payload = Buffer.from(token.slice(0, dot), "base64url").toString("utf8");
  } catch {
    return null;
  }
  const parts = payload.split(".");
  if (parts.length !== 4 || parts[0] !== "v1") return null;
  const userId = parts[1];
  const expiresRaw = parts[2];
  const encodedEmail = parts[3];
  if (!userId || !expiresRaw || !encodedEmail) return null;
  const expiresAt = Number(expiresRaw);
  const expected = sign(payload, key);
  const provided = token.slice(dot + 1);
  const a = Buffer.from(provided);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  if (!Number.isFinite(expiresAt) || expiresAt < Date.now()) return null;
  try {
    const email = Buffer.from(encodedEmail, "base64url").toString("utf8");
    return userId && email ? { userId, email } : null;
  } catch {
    return null;
  }
}

export function verificationLink(token: string): string {
  const origin = siteOrigin() ?? "";
  return `${origin}/api/email/verify?token=${encodeURIComponent(token)}`;
}

/** Throttle both queued and already accepted verification requests. */
async function recentlySent(userId: string, toEmail: string): Promise<boolean> {
  const admin = createAdminClient();
  if (!admin) return false;
  const since = new Date(Date.now() - RESEND_COOLDOWN_MS).toISOString();
  const [logged, queued] = await Promise.all([admin
    .from("email_log")
    .select("id", { count: "exact", head: true })
    .eq("kind", "email_verification")
    .eq("to_email", toEmail)
    .gte("sent_at", since),
  admin.from("delivery_outbox").select("id", { count: "exact", head: true })
    .eq("kind", "email_verification").eq("user_id", userId)
    .contains("payload", { to: toEmail }).gte("created_at", since),
  ]);
  return Boolean(logged.error || queued.error) || (logged.count ?? 0) > 0 || (queued.count ?? 0) > 0;
}

/** Sends the verification email. Returns an error string when throttled. */
export async function sendEmailVerification(
  userId: string,
  toEmail: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const origin = siteOrigin();
  if (!origin || !isEmailVerificationConfigured()) {
    logger.error("Verification email skipped — configuration incomplete");
    return { ok: false, error: "Email verification is not configured yet." };
  }
  if (await recentlySent(userId, toEmail)) {
    logger.warn("Verification email resend throttled", { toEmail });
    return {
      ok: false,
      error: "A verification email was just requested. Wait a minute.",
    };
  }

  const link = verificationLink(createEmailVerificationToken(userId, toEmail));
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

  if (!result.sent && !result.queued) {
    logger.error("Verification email not sent", { toEmail });
    return {
      ok: false,
      error: "Email sending is not configured yet. Try again later.",
    };
  }
  logger.info(result.sent ? "Verification email accepted" : "Verification email queued", { userId });
  return { ok: true };
}

/** Validates a token and stamps email_verified_at (service role). */
export async function verifyEmailToken(
  token: string,
): Promise<{ ok: true; userId: string } | { ok: false }> {
  const key = secret();
  if (!key) return { ok: false };
  const parsed = parseEmailVerificationToken(token, key);
  if (!parsed) {
    logger.warn("Invalid email verification token presented");
    return { ok: false };
  }

  const admin = createAdminClient();
  if (!admin) return { ok: false };

  // The token proves control of the address it was sent to. If the user
  // changed their auth email after issuance, the old link must not verify the
  // new address.
  const { data: authUser, error: authError } =
    await admin.auth.admin.getUserById(parsed.userId);
  if (
    authError ||
    authUser.user?.email?.trim().toLowerCase() !== parsed.email
  ) {
    logger.warn("Email verification token no longer matches the user's email", {
      userId: parsed.userId,
    });
    return { ok: false };
  }

  const { error } = await admin
    .from("profiles")
    .update({ email_verified_at: new Date().toISOString() })
    .eq("id", parsed.userId);
  if (error) {
    logger.error("Email verification stamp failed", {
      userId: parsed.userId,
      error,
    });
    return { ok: false };
  }
  logger.info("Email verified via link", { userId: parsed.userId });
  return { ok: true, userId: parsed.userId };
}
