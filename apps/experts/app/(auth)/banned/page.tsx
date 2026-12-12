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
    <div className="flex min-w-0 flex-col items-start gap-4">
      <h1 className="text-2xl font-medium tracking-tight">Your account is banned</h1>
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
        <p className="max-w-full wrap-anywhere text-sm text-subtle-foreground">
          Reason noted by an administrator: {String(params.reason)}
        </p>
      ) : null}
    </div>
  );
}
