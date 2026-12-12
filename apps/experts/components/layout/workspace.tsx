import type { getCurrentProfile } from "@/services/auth.service";
import { cookies } from "next/headers";
import { countUnread, listNotifications } from "@/services/notifications.service";
import { AppShell } from "./app-shell";

export async function Workspace({ profile, children }: {
  profile: NonNullable<Awaited<ReturnType<typeof getCurrentProfile>>>;
  children: React.ReactNode;
}) {
  const [notifications, unreadCount, cookieStore] = await Promise.all([listNotifications(10), countUnread(), cookies()]);
  return (
    <AppShell
      defaultOpen={cookieStore.get("sidebar_state")?.value !== "false"}
      profile={{
        full_name: profile.full_name ?? "",
        email: profile.email ?? "",
        avatar_path: profile.avatar_path ?? null,
        role: profile.role ?? "user",
        email_verified_at: profile.email_verified_at ?? null,
      }}
      notifications={notifications}
      unreadCount={unreadCount}
    >
      {children}
    </AppShell>
  );
}
