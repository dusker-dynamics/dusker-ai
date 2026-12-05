import "server-only";
import { randomUUID } from "node:crypto";
import { sendDurableEmail } from "@repo/experts-shared/delivery";
import { createAdminClient } from "@/lib/supabase/admin";
import { getResendApiKey } from "@/lib/supabase/env";
import { createLogger } from "@/lib/logger";

const logger = createLogger("admin-email");

export async function sendEmail(input: {
  to: string; subject: string; html: string; kind: string; userId?: string; idempotencyKey?: string;
}): Promise<{ sent: boolean; queued?: boolean }> {
  const admin = createAdminClient();
  if (!admin || !input.userId) return { sent: false };
  try {
    return await sendDurableEmail({ db: admin, apiKey: getResendApiKey(), input: {
      ...input, userId: input.userId, key: input.idempotencyKey ?? `admin-email/${randomUUID()}`,
    } });
  } catch {
    logger.error("Email queue or immediate delivery failed", { kind: input.kind });
    return { sent: false };
  }
}
