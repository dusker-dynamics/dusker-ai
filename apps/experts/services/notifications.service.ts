import "server-only";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function listNotifications(limit = 10) {
  const supabase = await createClient();
  if (!supabase) return [];
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];
  const { data } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(limit);
  return data ?? [];
}

export async function listNotificationsPage(page = 1) {
  const supabase = await createClient();
  if (!supabase) return { items: [], total: 0 };
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { items: [], total: 0 };
  const { data, count, error } = await supabase.from("notifications").select("*", { count: "exact" })
    .eq("user_id", user.id).order("created_at", { ascending: false }).order("id", { ascending: false })
    .range((page - 1) * 25, page * 25 - 1);
  if (error) throw new Error("Could not load notifications.");
  return { items: data ?? [], total: count ?? 0 };
}

export async function countUnread(): Promise<number> {
  const supabase = await createClient();
  if (!supabase) return 0;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return 0;
  const { count, error } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .is("read_at", null);
  if (error) throw new Error("Could not load unread notification count.");
  return count ?? 0;
}

export async function markAllRead() {
  const supabase = await createClient();
  if (!supabase) return;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;
  await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("user_id", user.id)
    .is("read_at", null);
}

export async function markRead(id: string) {
  const supabase = await createClient();
  if (!supabase) return;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;
  await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", user.id)
    .is("read_at", null);
}

/**
 * Single writer for notification creation. Respects communication prefs and
 * the unsubscribe-all switch (decision #27).
 */
export async function createNotification(input: {
  userId: string;
  kind: string;
  title: string;
  body?: string;
  link?: string;
  options?: { ignorePreferences?: boolean };
}) {
  const admin = createAdminClient();
  if (!admin) return;

  if (!input.options?.ignorePreferences) {
    const { data: prefs } = await admin
      .from("communication_prefs")
      .select("unsubscribe_all, notify_updates, looking_for_work")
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
