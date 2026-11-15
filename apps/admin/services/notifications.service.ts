import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Console-side notification writer (service role). Respects communication
 * preferences unless a caller opts out (e.g. legal/account notices).
 */
export async function createNotification(input: {
  userId: string;
  kind: string;
  title: string;
  body?: string;
  link?: string;
  options?: { ignorePreferences?: boolean };
}): Promise<void> {
  const admin = createAdminClient();
  if (!admin) return;

  if (!input.options?.ignorePreferences) {
    const { data: prefs } = await admin
      .from("communication_prefs")
      .select("unsubscribe_all, notify_updates")
      .eq("user_id", input.userId)
      .single();

    if (prefs?.unsubscribe_all) return;
    if (input.kind.startsWith("application") && prefs?.notify_updates === false) return;
  }

  await admin.from("notifications").insert({
    user_id: input.userId,
    kind: input.kind,
    title: input.title,
    body: input.body ?? "",
    link: input.link ?? "",
  });
}
