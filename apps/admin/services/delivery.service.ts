import "server-only";
import { drainDeliveries } from "@repo/experts-shared/delivery";
import { createAdminClient } from "@/lib/supabase/admin";
import { getResendApiKey } from "@/lib/supabase/env";

export async function processDeliveries(maxJobs = 10) {
  const admin = createAdminClient();
  if (!admin) throw new Error("Console is not configured");
  return drainDeliveries({
    db: admin, apiKey: getResendApiKey(), maxJobs,
    getRecipient: async (userId) => {
      const { data, error } = await admin.auth.admin.getUserById(userId);
      if (error) throw new Error("Recipient lookup failed");
      return data.user?.email ?? null;
    },
  });
}
