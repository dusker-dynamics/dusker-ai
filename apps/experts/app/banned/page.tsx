import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { SignOutButton } from "@/components/auth/sign-out-button";

export const metadata: Metadata = { title: "Account banned" };

export default async function BannedPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-4 px-5 text-center">
      <h1 className="text-[22px] font-medium tracking-[-0.02em]">Your account is banned</h1>
      <p className="max-w-md text-sm text-muted-foreground">
        This account no longer has access to {siteConfig.name}. If you believe
        this is a mistake, contact{" "}
        <a
          href={`mailto:${siteConfig.supportEmail}`}
          className="underline underline-offset-2 hover:text-foreground"
        >
          {siteConfig.supportEmail}
        </a>
        .
      </p>
      <SignOutButton />
      {params.reason ? (
        <p className="max-w-md text-[13px] text-subtle-foreground">
          Reason noted by an administrator: {String(params.reason)}
        </p>
      ) : null}
    </div>
  );
}
