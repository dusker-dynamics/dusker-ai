import "server-only";
import twilio from "twilio";
import { createAdminClient } from "@/lib/supabase/admin";
import { createLogger } from "@/lib/logger";
import { createClient } from "@/lib/supabase/server";
import { getTwilioEnv } from "@/lib/supabase/env";
import { OTP_ALLOWED_COUNTRY_CODES } from "@repo/experts-shared/constants";

const logger = createLogger("phone");

export type PhoneResult =
  | { ok: true; devCode?: string }
  | { ok: false; error: string; retryAfterSeconds?: number };

const START_COOLDOWN_SECONDS = 60;
const START_HOURLY_LIMIT = 5;
const CHECK_HOURLY_LIMIT = 8;

/*
 * Dev mock mode: with no Twilio credentials the service generates the code
 * locally (returned as `devCode` + logged) instead of failing, so phone
 * verification is fully testable without a paid Twilio Verify account.
 * Never active in production builds — no credentials there means the
 * explicit "not configured" error.
 */
const devCodes = new Map<string, { code: string; expiresAt: number }>();
const DEV_CODE_TTL_MS = 10 * 60 * 1000;

export function isDevOtpMode(): boolean {
  return !getTwilioEnv() && process.env.NODE_ENV !== "production";
}

function randomCode(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function twilioClient() {
  const env = getTwilioEnv();
  if (!env) return null;
  return twilio(env.accountSid, env.authToken, { logLevel: "error" });
}

/** India-only SMS geo (decision #9): the number must start with +91. */
function isAllowedCountry(phone: string): boolean {
  return OTP_ALLOWED_COUNTRY_CODES.some((code) => phone.startsWith(code));
}

async function recordAndThrottle(
  userId: string,
  action: "start" | "check",
): Promise<{ blocked: boolean; retryAfterSeconds?: number }> {
  const admin = createAdminClient();
  if (!admin) return { blocked: false };

  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count } = await admin
    .from("otp_rate_limits")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .eq("action", action)
    .gte("created_at", since);

  const limit = action === "start" ? START_HOURLY_LIMIT : CHECK_HOURLY_LIMIT;
  if (count != null && count >= limit) {
    logger.warn("OTP rate limit hit", { userId, action, limit });
    return { blocked: true, retryAfterSeconds: 3600 };
  }

  await admin.from("otp_rate_limits").insert({ user_id: userId, action });

  if (action === "start") {
    const { count: recent } = await admin
      .from("otp_rate_limits")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("action", "start")
      .gte(
        "created_at",
        new Date(Date.now() - START_COOLDOWN_SECONDS * 1000).toISOString(),
      );
    if (recent != null && recent > 1) {
      return { blocked: true, retryAfterSeconds: START_COOLDOWN_SECONDS };
    }
  }

  return { blocked: false };
}

/** Send a Twilio Verify code to the signed-in user's phone. */
export async function startVerification(phone: string): Promise<PhoneResult> {
  if (!isAllowedCountry(phone)) {
    return {
      ok: false,
      error: "SMS verification is currently available for +91 numbers only.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
  if (!supabase || !user) return { ok: false, error: "Please sign in first." };

  const throttle = await recordAndThrottle(user.id, "start");
  if (throttle.blocked) {
    return {
      ok: false,
      error: `Too many attempts. Try again in ${Math.ceil((throttle.retryAfterSeconds ?? 60) / 60)} minute(s).`,
      retryAfterSeconds: throttle.retryAfterSeconds,
    };
  }

  // Persist the pending number so returning users land prefilled; it stays
  // editable until a verification actually succeeds (Q7).
  const admin = createAdminClient();
  if (!admin)
    return { ok: false, error: "SMS verification is not configured yet." };
  const { error: persistError } = await admin
    .from("profiles")
    .update({ phone, phone_verified_at: null })
    .eq("id", user.id);
  if (persistError) {
    logger.warn("Could not persist pending phone number", {
      userId: user.id,
      error: persistError,
    });
    return { ok: false, error: "Could not save this phone number." };
  }

  const client = twilioClient();
  if (!client) {
    if (isDevOtpMode()) {
      const code = randomCode();
      devCodes.set(phone, { code, expiresAt: Date.now() + DEV_CODE_TTL_MS });
      logger.debug(`dev OTP issued`, { phone });
      return { ok: true, devCode: code };
    }
    return { ok: false, error: "SMS verification is not configured yet." };
  }

  try {
    const env = getTwilioEnv();
    const verification = await client.verify.v2
      .services(env!.verifyServiceSid)
      .verifications.create({ to: phone, channel: "sms" });

    if (
      verification.status !== "pending" &&
      verification.status !== "approved"
    ) {
      logger.warn("Twilio verification not pending", {
        phone,
        status: verification.status,
      });
      return {
        ok: false,
        error: "Could not send the code. Check the number and retry.",
      };
    }
    logger.info("Verification code sent", { phone });
    return { ok: true };
  } catch (error) {
    logger.error("Twilio verification start failed", { phone, error });
    return {
      ok: false,
      error: "Could not send the code. Check the number and retry.",
    };
  }
}

/** Check the 6-digit code; on success stamp profiles.phone_verified_at. */
export async function checkVerification(
  phone: string,
  code: string,
): Promise<PhoneResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
  if (!supabase || !user) return { ok: false, error: "Please sign in first." };

  const throttle = await recordAndThrottle(user.id, "check");
  if (throttle.blocked) {
    return { ok: false, error: "Too many attempts. Please wait an hour." };
  }

  const client = twilioClient();
  if (!client) {
    if (isDevOtpMode()) {
      const entry = devCodes.get(phone);
      if (!entry || entry.expiresAt < Date.now()) {
        devCodes.delete(phone);
        return { ok: false, error: "That code has expired. Send a new one." };
      }
      if (entry.code !== code) {
        return {
          ok: false,
          error: "That code is not correct. Please try again.",
        };
      }
      devCodes.delete(phone);

      const admin = createAdminClient();
      if (!admin)
        return { ok: false, error: "Could not save the verification." };
      const { error } = await admin
        .from("profiles")
        .update({ phone, phone_verified_at: new Date().toISOString() })
        .eq("id", user.id);
      if (error)
        return { ok: false, error: "Could not save the verification." };
      return { ok: true };
    }
    return { ok: false, error: "SMS verification is not configured yet." };
  }

  try {
    const env = getTwilioEnv();
    const check = await client.verify.v2
      .services(env!.verifyServiceSid)
      .verificationChecks.create({ to: phone, code });

    if (check.status !== "approved") {
      return {
        ok: false,
        error: "That code is not correct. Please try again.",
      };
    }

    const admin = createAdminClient();
    if (!admin) return { ok: false, error: "Could not save the verification." };
    const { error } = await admin
      .from("profiles")
      .update({ phone, phone_verified_at: new Date().toISOString() })
      .eq("id", user.id);

    if (error) {
      logger.error("Twilio check approved but profile update failed", {
        phone,
        error,
      });
      return { ok: false, error: "Could not save the verification." };
    }
    logger.info("Phone verified", { phone, userId: user.id });
    return { ok: true };
  } catch (error) {
    logger.error("Twilio verification check failed", { phone, error });
    return {
      ok: false,
      error: "Verification failed. Check the code and try again.",
    };
  }
}
