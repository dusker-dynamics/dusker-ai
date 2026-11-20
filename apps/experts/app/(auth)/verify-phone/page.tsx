import { redirect } from "next/navigation";
import { safeReturnPath } from "@/lib/navigation";

/** Compatibility redirect: onboarding owns the only phone-verification page. */
export default async function VerifyPhonePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  redirect(
    `/onboarding/phone?${new URLSearchParams({ next: safeReturnPath(next) })}`,
  );
}
