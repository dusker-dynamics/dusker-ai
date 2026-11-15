import Link from "next/link";
import { notFound } from "next/navigation";
import { formatMoney, formatRelativeTime, formatShortDate } from "@repo/experts-shared/format";
import { getUserDetail } from "@/services/users.service";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BanControls } from "@/components/users/ban-controls";

export const dynamic = "force-dynamic";

const APP_TONES: Record<string, "neutral" | "success" | "warning" | "destructive" | "info"> = {
  in_progress: "warning",
  submitted: "info",
  in_review: "info",
  accepted: "success",
  rejected: "destructive",
  withdrawn: "neutral",
};

const formatBytes = (bytes: number) =>
  bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;

export default async function UserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const detail = await getUserDetail(id);
  if (!detail?.profile) notFound();

  const { profile, bans, applications, deletion_requests, earnings, referrals, resumes } = detail;

  const rows: Array<[string, string]> = [
    ["Email", profile.email || "—"],
    ["Phone", profile.phone ? `${profile.phone}${profile.phone_verified_at ? " (verified)" : " (unverified)"}` : "—"],
    ["Role", profile.role ?? "user"],
    ["Status", profile.status ?? "active"],
    ["LinkedIn", profile.linkedin_url || (profile.linkedin_no_account ? "No account" : "—")],
    ["Summary", profile.summary ? `${profile.summary.slice(0, 200)}${profile.summary.length > 200 ? "…" : ""}` : "—"],
    ["Country", (profile as { country?: string }).country || "—"],
    ["Joined", formatShortDate(profile.created_at)],
  ];

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-5 py-6 sm:px-8">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-medium tracking-[-0.02em]">
              {profile.full_name || "Unnamed user"}
            </h1>
            <Badge tone={profile.status === "banned" ? "destructive" : "success"}>
              {profile.status}
            </Badge>
          </div>
          <p className="text-[13px] text-muted-foreground">
            User ID {profile.id.slice(0, 8)}… · {formatRelativeTime(profile.created_at)}
          </p>
        </div>
        <BanControls userId={profile.id} status={profile.status ?? "active"} />
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2">
            {rows.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 border-b border-border py-1.5 last:border-0">
                <dt className="text-[13px] text-muted-foreground">{label}</dt>
                <dd className="text-right text-[13px] break-words">{value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Resumes</CardTitle>
          </CardHeader>
          <CardContent>
            {resumes.length === 0 ? (
              <p className="text-[13px] text-muted-foreground">No resumes uploaded.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {resumes.map((resume) => (
                  <li key={resume.id} className="flex items-center justify-between gap-2 text-[13px]">
                    <span className="min-w-0 truncate">
                      {resume.original_name}{" "}
                      <span className="text-subtle-foreground">({formatBytes(resume.size_bytes)})</span>
                      {resume.is_active ? <Badge tone="success">active</Badge> : null}
                    </span>
                    {resume.url ? (
                      <a
                        href={resume.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 underline-offset-2 hover:underline"
                      >
                        View
                      </a>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Deletion requests</CardTitle>
          </CardHeader>
          <CardContent>
            {deletion_requests.length === 0 ? (
              <p className="text-[13px] text-muted-foreground">None.</p>
            ) : (
              <ul className="flex flex-col gap-2 text-[13px]">
                {deletion_requests.map((request) => (
                  <li key={request.id} className="flex items-center justify-between gap-2">
                    <span>
                      {formatShortDate(request.requested_at as string)}
                      {request.reason ? ` — “${String(request.reason).slice(0, 80)}”` : ""}
                    </span>
                    <Badge tone={request.status === "pending" ? "warning" : "neutral"}>
                      {request.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/deletions" className="mt-2 text-[13px] underline-offset-2 hover:underline">
              Manage queue →
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Applications ({applications.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {applications.length === 0 ? (
            <p className="text-[13px] text-muted-foreground">No applications.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-border">
              {applications.map((application) => (
                <li key={application.id}>
                  <Link
                    href={`/applications/${application.id}`}
                    className="flex flex-wrap items-center justify-between gap-2 py-2 hover:bg-surface-hover"
                  >
                    <span className="text-sm font-medium">
                      {application.opportunity?.title ?? "Deleted opportunity"}
                    </span>
                    <span className="flex items-center gap-3 text-xs text-subtle-foreground">
                      {application.submitted_at
                        ? `Submitted ${formatShortDate(application.submitted_at as string)}`
                        : formatRelativeTime(application.updated_at as string)}
                      <Badge tone={APP_TONES[application.status as string] ?? "neutral"}>
                        {application.status}
                      </Badge>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Earnings records ({earnings.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {earnings.length === 0 ? (
              <p className="text-[13px] text-muted-foreground">None.</p>
            ) : (
              <ul className="flex flex-col gap-2 text-[13px]">
                {earnings.map((record) => (
                  <li key={record.id} className="flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate">{String(record.description)}</span>
                    <span className="flex shrink-0 items-center gap-2">
                      <span className="tabular-nums">
                        {formatMoney(Number(record.amount), record.currency as "USD" | "INR")}
                      </span>
                      <Badge tone={record.status === "paid" ? "success" : "warning"}>
                        {record.status}
                      </Badge>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/earnings" className="mt-2 text-[13px] underline-offset-2 hover:underline">
              Manage earnings →
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Referrals ({referrals.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {referrals.length === 0 ? (
              <p className="text-[13px] text-muted-foreground">None.</p>
            ) : (
              <ul className="flex flex-col gap-2 text-[13px]">
                {referrals.map((record) => (
                  <li key={record.id} className="flex items-center justify-between gap-2">
                    <span className="min-w-0 truncate">
                      {String(record.referred_name)} ({String(record.referred_email)})
                    </span>
                    <Badge tone="neutral">{String(record.status)}</Badge>
                  </li>
                ))}
              </ul>
            )}
            <Link href="/referrals" className="mt-2 text-[13px] underline-offset-2 hover:underline">
              Manage referrals →
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Ban history ({bans.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {bans.length === 0 ? (
            <p className="text-[13px] text-muted-foreground">Never banned.</p>
          ) : (
            <ul className="flex flex-col gap-2 text-[13px]">
              {bans.map((ban) => (
                <li key={ban.id} className="flex items-start justify-between gap-4">
                  <span>
                    <strong>{String(ban.reason)}</strong>
                    <span className="ml-2 text-subtle-foreground">
                      {formatShortDate(ban.banned_at as string)}
                    </span>
                    {ban.lifted_at ? (
                      <span className="ml-2 text-muted-foreground">
                        lifted {formatShortDate(ban.lifted_at as string)}
                      </span>
                    ) : (
                      <Badge tone="destructive">active ban</Badge>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
