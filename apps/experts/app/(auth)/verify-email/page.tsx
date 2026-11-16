import type { Metadata } from "next";
import { getCurrentProfile } from "@/services/auth.service";
import { VerifyEmailView } from "./verify-email-view";

export const metadata: Metadata = { title: "Confirm your email" };

type Props = {
  searchParams: Promise<{ email?: string }>;
};

export default async function VerifyEmailPage({ searchParams }: Props) {
  const [{ email: emailParam }, profile] = await Promise.all([
    searchParams,
    getCurrentProfile(),
  ]);

  return (
    <VerifyEmailView
      email={profile?.email ?? emailParam ?? ""}
      sessionActive={Boolean(profile)}
      verified={Boolean(profile?.email_verified_at)}
    />
  );
}
