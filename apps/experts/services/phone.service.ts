import "server-only";
import { randomUUID } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { createLogger } from "@/lib/logger";
import { generateOtp, getWhatsAppOtpConfig, hashOtp, sendWhatsAppOtp } from "@/lib/whatsapp-otp";
import { indianPhoneSchema, otpSchema } from "@repo/experts-shared/schemas";

const logger = createLogger("phone");
export type PhoneResult =
  | { ok: true }
  | { ok: false; error: string; retryAfterSeconds?: number };

const notConfigured: PhoneResult = { ok: false, error: "WhatsApp verification is not configured yet." };
const throttled: PhoneResult = {
  ok: false,
  error: "Too many attempts. Please wait before trying again.",
  retryAfterSeconds: 3600,
};

/** Reserve a persistent, rate-limited challenge before contacting Meta. */
export async function startVerification(phone: string): Promise<PhoneResult> {
  if (!indianPhoneSchema.safeParse(phone).success) return { ok: false, error: "Enter a valid +91 WhatsApp number." };
  const supabase = await createClient();
  const { data: { user } } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
  if (!user) return { ok: false, error: "Please sign in first." };
  const admin = createAdminClient();
  const config = getWhatsAppOtpConfig();
  if (!admin || !config) return notConfigured;

  const id = randomUUID();
  const code = generateOtp();
  const { data, error } = await admin.rpc("reserve_whatsapp_otp", {
    p_user_id: user.id, p_phone: phone, p_id: id,
    p_code_hash: hashOtp(config.secret, user.id, phone, code),
  });
  if (error) {
    logger.error("Could not reserve WhatsApp verification", { userId: user.id, code: error.code });
    return { ok: false, error: "Could not start verification. Please try again." };
  }
  if (data === "cooldown") return { ok: false, error: "Wait a minute before requesting another code.", retryAfterSeconds: 60 };
  if (data === "throttled") return throttled;
  if (data !== "reserved") return { ok: false, error: "Could not start verification." };

  try {
    await sendWhatsAppOtp(config, phone, code);
    const { data: activated, error: activateError } = await admin.from("whatsapp_otp_challenges")
      .update({ ready: true }).eq("id", id).eq("user_id", user.id).select("id").maybeSingle();
    if (activateError || !activated) throw new Error("Could not activate challenge");
    return { ok: true };
  } catch {
    // A failed/ambiguous send cannot leave a usable code. Retain rate-limit history.
    await admin.from("whatsapp_otp_challenges").delete().eq("id", id).eq("user_id", user.id);
    logger.warn("WhatsApp OTP send failed", { userId: user.id });
    return { ok: false, error: "Could not send the WhatsApp code. Check the number and try again." };
  }
}

/** Validation, consumption and profile verification happen in one transaction. */
export async function checkVerification(phone: string, code: string): Promise<PhoneResult> {
  if (!indianPhoneSchema.safeParse(phone).success || !otpSchema.safeParse(code).success) {
    return { ok: false, error: "Enter a valid phone number and 6-digit code." };
  }
  const supabase = await createClient();
  const { data: { user } } = (await supabase?.auth.getUser()) ?? { data: { user: null } };
  if (!user) return { ok: false, error: "Please sign in first." };
  const admin = createAdminClient();
  const config = getWhatsAppOtpConfig();
  if (!admin || !config) return notConfigured;
  const { data, error } = await admin.rpc("check_whatsapp_otp", {
    p_user_id: user.id, p_phone: phone,
    p_code_hash: hashOtp(config.secret, user.id, phone, code),
  });
  if (error) {
    logger.error("Could not check WhatsApp verification", { userId: user.id, code: error.code });
    return { ok: false, error: "Could not verify the code. Please try again." };
  }
  if (data === "verified") return { ok: true };
  if (data === "throttled") return throttled;
  return { ok: false, error: "That code is incorrect or expired. Try again or request a new code." };
}
