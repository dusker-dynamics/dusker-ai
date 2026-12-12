import { Workspace } from "@/components/layout/workspace";
import { getCurrentProfile } from "@/services/auth.service";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login");
  if (profile.status === "banned") redirect("/banned");

  return <Workspace profile={profile}>{children}</Workspace>;
}
