import "server-only";

import { createLogger } from "@/lib/logger";
import { createAdminClient } from "@/lib/supabase/admin";
import { getResendApiKey } from "@/lib/supabase/env";

const logger = createLogger("admin-email");

/**
 * Transactional email (Resend). Mirrors the experts app service so both
 * surfaces share one behavior: log every attempt to email_log.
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

  if (!admin) return { sent: false };

  if (!apiKey) {
    await admin.from("email_log").insert({
      user_id: input.userId ?? null,
      kind: input.kind,
      to_email: input.to,
      error: "resend_not_configured",
    });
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
