import { AdminShell } from "@/components/layout/admin-shell";
import { getAdminProfile } from "@/services/auth.service";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getAdminProfile();
  if (!profile) redirect("/login");
  if (profile.status === "banned") redirect("/login?error=banned");
  if (profile.role !== "admin") redirect("/login?error=forbidden");

  return (
    <AdminShell
      profile={{
        full_name: profile.full_name ?? "",
        email: profile.email ?? "",
        avatar_path: profile.avatar_path ?? null,
      }}
    >
      {children}
    </AdminShell>
  );
}
