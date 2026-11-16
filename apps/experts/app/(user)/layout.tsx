import { AppShell } from "@/components/layout/app-shell";
import {
  listNotifications,
  countUnread,
} from "@/services/notifications.service";
import { getCurrentProfile } from "@/services/auth.service";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [profile, notifications, unreadCount] = await Promise.all([
    getCurrentProfile(),
    listNotifications(10),
    countUnread(),
  ]);
  if (!profile) redirect("/login");
  if (profile.status === "banned") redirect("/banned");

  return (
    <AppShell
      profile={{
        full_name: profile?.full_name ?? "",
        email: profile?.email ?? "",
        avatar_path: profile?.avatar_path ?? null,
        role: profile?.role ?? "user",
        email_verified_at: profile?.email_verified_at ?? null,
      }}
      notifications={notifications}
      unreadCount={unreadCount}
    >
      {children}
    </AppShell>
  );
}
