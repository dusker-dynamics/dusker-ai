import { redirect } from "next/navigation";
import { ProfileView } from "@/components/profile/profile-view";
import { getCurrentProfile } from "@/services/auth.service";
import {
  getPendingDeletionRequest,
  getProfileBundle,
} from "@/services/profile.service";
import type { ProfileBundle } from "@/types/profile";

export const dynamic = "force-dynamic";

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; emailVerified?: string }>;
}) {
  const params = await searchParams;
  const current = await getCurrentProfile();
  if (!current) redirect("/login?next=/profile");

  const [bundle, pendingDeletion] = await Promise.all([
    getProfileBundle(),
    getPendingDeletionRequest(),
  ]);

  const data = bundle as unknown as ProfileBundle;
  data.deletion_request = pendingDeletion
    ? { id: pendingDeletion.id, reason: pendingDeletion.reason ?? null }
    : null;

  const initialTab = PROFILE_TAB_VALUES.includes(
    params.tab as ProfileTabName,
  )
    ? (params.tab as ProfileTabName)
    : "resume";

  const justVerified = params.emailVerified === "1" ? "account" : undefined;

  return (
    <ProfileView
      bundle={data}
      initialTab={justVerified ?? initialTab}
      justVerified={justVerified !== undefined}
    />
  );
}

const PROFILE_TAB_VALUES = [
  "resume",
  "location",
  "availability",
  "work-preferences",
  "communications",
  "account",
] as const;

type ProfileTabName = (typeof PROFILE_TAB_VALUES)[number];
