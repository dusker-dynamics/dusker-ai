import Link from "next/link";
import { notFound } from "next/navigation";
import {
  formatMoney,
  formatRelativeTime,
  formatShortDate,
} from "@repo/experts-shared/format";
import { getUserDetail } from "@/services/users.service";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BanControls } from "@/components/users/ban-controls";
import { DetailTabs } from "@/components/ui/detail-tabs";
import { BackLink } from "@/components/ui/back-link";

export const dynamic = "force-dynamic";

const APP_TONES: Record<
  string,
  "neutral" | "success" | "warning" | "destructive" | "info"
> = {
  in_progress: "warning",
  submitted: "info",
  in_review: "info",
  accepted: "success",
  rejected: "destructive",
  withdrawn: "neutral",
};

const AUDIT_LABELS: Record<string, string> = {
  user_banned: "Banned user",
  user_unbanned: "Lifted ban",
  user_deleted: "Deleted account",
  application_in_review: "Moved application to review",
  application_accepted: "Accepted application",
  application_rejected: "Rejected application",
};

const formatBytes = (bytes: number) =>
  bytes > 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;

const years = (start: number | null, end: number | null) =>
  `${start ?? "—"}–${end ?? "present"}`;

export default async function UserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const detail = await getUserDetail(id);
  if (!detail?.profile) notFound();

  const {
    profile,
    bans,
    applications,
    deletion_requests,
    earnings,
    referrals,
    resumes,
    education,
    experience,
    skills,
    links,
    coding,
    location,
    availability,
    preferences,
    communications,
    emails,
    notifications,
    audit,
  } = detail;

  const emailVerified = Boolean(profile.email_verified_at);
  const phoneVerified = Boolean(profile.phone_verified_at);
  const onboardingDone = Boolean(profile.onboarding_completed_at);

  const locationLabel =
    [location?.city, location?.state, location?.country]
      .map((part) => (typeof part === "string" ? part.trim() : ""))
      .filter(Boolean)
      .join(", ") || "—";

  const rows: Array<[string, string]> = [
    ["Email", profile.email || "—"],
    ["Phone", profile.phone || "—"],
    ["Role", profile.role ?? "user"],
    ["Location", locationLabel],
    [
      "Onboarding",
      onboardingDone ? "Complete" : `Step ${profile.onboarding_step ?? 1}`,
    ],
    [
      "LinkedIn",
      profile.linkedin_url ||
        (profile.linkedin_no_account ? "No account" : "—"),
    ],
    ["Joined", formatShortDate(profile.created_at)],
    ["Last updated", formatRelativeTime(profile.updated_at)],
  ];

  const codingEntries = coding
    ? (
        [
          ["GitHub", coding.github],
          ["HackerRank", coding.hackerrank],
          ["CodeChef", coding.codechef],
          ["Codeforces", coding.codeforces],
        ] as Array<[string, string]>
      ).filter(([, value]) => Boolean(value))
    : [];

  const channels = communications
    ? [
        communications.channel_email ? "Email" : null,
        communications.channel_sms ? "SMS" : null,
      ].filter(Boolean)
    : [];
  const interestTypes = communications
    ? [
        communications.type_full_time ? "Full time" : null,
        communications.type_part_time ? "Part time" : null,
        communications.type_referral ? "Referrals" : null,
      ].filter(Boolean)
    : [];

  return (
    <div className="admin-page">
      <BackLink fallback="/users" label="Back to users" />
      <header className="admin-page-header">
        <div className="min-w-0 break-words">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="admin-page-title">
              {profile.full_name || "Unnamed user"}
            </h1>
            <Badge
              tone={profile.status === "banned" ? "destructive" : "success"}
            >
              {profile.status}
            </Badge>
            {profile.role === "admin" ? <Badge tone="info">admin</Badge> : null}
          </div>
          <p className="admin-page-description">
            Joined {formatShortDate(profile.created_at)} · User ID {profile.id}
          </p>
        </div>
        <BanControls userId={profile.id} status={profile.status ?? "active"} />
      </header>

      <DetailTabs
        label="User record sections"
        sections={[
          {
            value: "profile",
            label: "Profile",
            content: (
              <div className="grid min-w-0 items-start gap-6 break-words xl:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Account details</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <dl className="grid grid-cols-1 gap-x-8 gap-y-2">
                      {rows.map(([label, value]) => (
                        <div
                          key={label}
                          className="flex justify-between gap-4 border-b border-border py-1.5 last:border-0"
                        >
                          <dt className="text-sm text-muted-foreground">
                            {label}
                          </dt>
                          <dd className="min-w-0 break-all text-right text-sm">
                            {value}
                          </dd>
                        </div>
                      ))}
                    </dl>
                    <div className="flex flex-wrap gap-2">
                      {emailVerified ? (
                        <Badge tone="success">email verified</Badge>
                      ) : (
                        <Badge tone="warning">email unverified</Badge>
                      )}
                      {phoneVerified ? (
                        <Badge tone="success">phone verified</Badge>
                      ) : (
                        <Badge tone="warning">phone unverified</Badge>
                      )}
                    </div>
                    {profile.summary ? (
                      <div>
                        <p className="mb-1 text-xs font-medium">Summary</p>
                        <p className="rounded-control bg-surface px-3 py-2 text-sm whitespace-pre-wrap text-muted-foreground">
                          {profile.summary}
                        </p>
                      </div>
                    ) : null}
                    {links.length > 0 ? (
                      <div className="flex flex-wrap gap-3 text-sm">
                        {links.map((link) => (
                          <a
                            key={link.id}
                            href={link.url as string}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline-offset-2 hover:underline"
                          >
                            {String(link.label || link.kind)}
                          </a>
                        ))}
                      </div>
                    ) : null}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Availability &amp; preferences</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <dl className="grid grid-cols-1 gap-x-8 gap-y-2">
                      <div className="flex justify-between gap-4 border-b border-border py-1.5">
                        <dt className="text-sm text-muted-foreground">
                          Available
                        </dt>
                        <dd className="text-right text-sm">
                          {availability
                            ? `${availability.start_availability} · ${availability.hours_per_week} h/week`
                            : "—"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-border py-1.5">
                        <dt className="text-sm text-muted-foreground">
                          Timezone
                        </dt>
                        <dd className="text-right text-sm">
                          {availability?.timezone ?? "—"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-border py-1.5">
                        <dt className="text-sm text-muted-foreground">
                          Open to work
                        </dt>
                        <dd className="text-right text-sm">
                          {communications
                            ? communications.looking_for_work
                              ? "Yes"
                              : "No"
                            : "—"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-border py-1.5">
                        <dt className="text-sm text-muted-foreground">
                          Channels
                        </dt>
                        <dd className="text-right text-sm">
                          {channels.length ? channels.join(", ") : "—"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-border py-1.5">
                        <dt className="text-sm text-muted-foreground">
                          Interest types
                        </dt>
                        <dd className="text-right text-sm">
                          {interestTypes.length
                            ? interestTypes.join(", ")
                            : "—"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-border py-1.5">
                        <dt className="text-sm text-muted-foreground">
                          Notification emails
                        </dt>
                        <dd className="text-right text-sm">
                          {communications
                            ? communications.unsubscribe_all
                              ? "Unsubscribed"
                              : communications.notify_jobs ||
                                  communications.notify_updates
                                ? "Subscribed"
                                : "Off"
                            : "—"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-border py-1.5">
                        <dt className="text-sm text-muted-foreground">
                          Domains
                        </dt>
                        <dd className="text-right text-sm">
                          {Array.isArray(preferences?.domains) &&
                          preferences.domains.length
                            ? (preferences.domains as string[]).join(", ")
                            : "—"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-border py-1.5">
                        <dt className="text-sm text-muted-foreground">
                          Min. full-time comp.
                        </dt>
                        <dd className="text-right text-sm tabular-nums">
                          {preferences?.min_comp_full_time
                            ? Number(
                                preferences.min_comp_full_time,
                              ).toLocaleString()
                            : "—"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-border py-1.5">
                        <dt className="text-sm text-muted-foreground">
                          Work authorization
                        </dt>
                        <dd className="text-right text-sm">
                          {location
                            ? location.attested_authorized
                              ? `Attested${location.work_auth_verified_at ? " · verified" : ""}`
                              : "Not attested"
                            : "—"}
                        </dd>
                      </div>
                    </dl>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Experience ({experience.length})</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {experience.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        Nothing added.
                      </p>
                    ) : (
                      <ul className="flex flex-col gap-3 text-sm">
                        {experience.map((entry) => (
                          <li key={entry.id}>
                            <p className="font-medium">
                              {entry.role} · {entry.company}
                            </p>
                            <p className="text-subtle-foreground">
                              {years(entry.start_year, entry.end_year)}
                              {[entry.city, entry.country].filter(Boolean)
                                .length
                                ? ` · ${[entry.city, entry.country].filter(Boolean).join(", ")}`
                                : ""}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Education ({education.length})</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {education.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        Nothing added.
                      </p>
                    ) : (
                      <ul className="flex flex-col gap-3 text-sm">
                        {education.map((entry) => (
                          <li key={entry.id}>
                            <p className="font-medium">
                              {entry.degree}
                              {entry.major ? `, ${entry.major}` : ""}
                            </p>
                            <p className="text-subtle-foreground">
                              {entry.school} ·{" "}
                              {years(entry.start_year, entry.end_year)}
                              {entry.gpa ? ` · GPA ${entry.gpa}` : ""}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Skills &amp; coding</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {skills.length === 0 && codingEntries.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        Nothing added.
                      </p>
                    ) : (
                      <>
                        {skills.length > 0 ? (
                          <div className="flex flex-wrap gap-1.5">
                            {skills.map((skill) => (
                              <Badge key={skill} tone="neutral">
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        ) : null}
                        {codingEntries.length > 0 ? (
                          <dl className="grid grid-cols-1 gap-x-8 gap-y-1 text-sm sm:grid-cols-2">
                            {codingEntries.map(([label, value]) => (
                              <div
                                key={label}
                                className="flex justify-between gap-4"
                              >
                                <dt className="text-muted-foreground">
                                  {label}
                                </dt>
                                <dd className="min-w-0 break-all text-right">
                                  {value}
                                </dd>
                              </div>
                            ))}
                          </dl>
                        ) : null}
                      </>
                    )}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Resumes ({resumes.length})</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {resumes.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        No resumes uploaded.
                      </p>
                    ) : (
                      <ul className="flex flex-col gap-2">
                        {resumes.map((resume) => (
                          <li
                            key={resume.id}
                            className="flex items-center justify-between gap-2 text-sm"
                          >
                            <span className="min-w-0 break-words">
                              {resume.original_name}{" "}
                              <span className="text-subtle-foreground">
                                ({formatBytes(resume.size_bytes)})
                              </span>
                              {resume.is_active ? (
                                <Badge tone="success">active</Badge>
                              ) : null}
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
              </div>
            ),
          },
          {
            value: "recruiting",
            label: "Applications & earnings",
            content: (
              <div className="grid min-w-0 items-start gap-6 break-words xl:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Applications ({applications.length})</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {applications.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        No applications.
                      </p>
                    ) : (
                      <ul className="flex flex-col divide-y divide-border">
                        {applications.map((application) => (
                          <li key={application.id}>
                            <Link
                              href={`/applications/${application.id}`}
                              className="flex flex-wrap items-center justify-between gap-2 py-2 hover:bg-surface-hover"
                            >
                              <span className="text-sm font-medium">
                                {application.opportunity?.title ??
                                  "Deleted opportunity"}
                              </span>
                              <span className="flex items-center gap-3 text-xs text-subtle-foreground">
                                {application.submitted_at
                                  ? `Submitted ${formatShortDate(application.submitted_at as string)}`
                                  : formatRelativeTime(
                                      application.updated_at as string,
                                    )}
                                <Badge
                                  tone={
                                    APP_TONES[application.status as string] ??
                                    "neutral"
                                  }
                                >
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
                <Card>
                  <CardHeader>
                    <CardTitle>Earnings records ({earnings.length})</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {earnings.length === 0 ? (
                      <p className="text-sm text-muted-foreground">None.</p>
                    ) : (
                      <ul className="flex flex-col gap-2 text-sm">
                        {earnings.map((record) => (
                          <li
                            key={record.id}
                            className="flex items-center justify-between gap-2"
                          >
                            <span className="min-w-0 break-words">
                              {String(record.description)}
                            </span>
                            <span className="flex shrink-0 items-center gap-2">
                              <span className="tabular-nums">
                                {formatMoney(
                                  Number(record.amount),
                                  record.currency as "USD" | "INR",
                                )}
                              </span>
                              <Badge
                                tone={
                                  record.status === "paid"
                                    ? "success"
                                    : "warning"
                                }
                              >
                                {record.status}
                              </Badge>
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                    <Link
                      href="/earnings"
                      className="text-sm underline-offset-2 hover:underline"
                    >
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
                      <p className="text-sm text-muted-foreground">None.</p>
                    ) : (
                      <ul className="flex flex-col gap-2 text-sm">
                        {referrals.map((record) => (
                          <li
                            key={record.id}
                            className="flex items-center justify-between gap-2"
                          >
                            <span className="min-w-0 break-words">
                              {String(record.referred_name)} (
                              {String(record.referred_email)})
                            </span>
                            <Badge tone="neutral">
                              {String(record.status)}
                            </Badge>
                          </li>
                        ))}
                      </ul>
                    )}
                    <Link
                      href="/referrals"
                      className="text-sm underline-offset-2 hover:underline"
                    >
                      Manage referrals →
                    </Link>
                  </CardContent>
                </Card>
              </div>
            ),
          },
          {
            value: "communications",
            label: "Communications",
            content: (
              <div className="grid min-w-0 items-start gap-6 break-words xl:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Email delivery</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {emails.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        No emails sent yet.
                      </p>
                    ) : (
                      <ul className="flex flex-col gap-2 text-sm">
                        {emails.map((email) => (
                          <li
                            key={email.id}
                            className="flex items-start justify-between gap-3"
                          >
                            <span className="min-w-0">
                              <span className="block font-medium">
                                {String(email.kind).replaceAll("_", " ")}
                              </span>
                              <span className="block break-all text-subtle-foreground">
                                {formatShortDate(email.sent_at as string)} ·{" "}
                                {String(email.to_email)}
                              </span>
                              {email.error ? (
                                <span className="block break-words text-destructive">
                                  {String(email.error)}
                                </span>
                              ) : null}
                            </span>
                            <Badge
                              tone={email.error ? "destructive" : "success"}
                            >
                              {email.error ? "failed" : "sent"}
                            </Badge>
                          </li>
                        ))}
                      </ul>
                    )}
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>
                      Notifications ({notifications.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {notifications.length === 0 ? (
                      <p className="text-sm text-muted-foreground">None.</p>
                    ) : (
                      <ul className="flex flex-col gap-2 text-sm">
                        {notifications.map((notification) => (
                          <li
                            key={notification.id}
                            className="flex items-start justify-between gap-3"
                          >
                            <span className="min-w-0">
                              <span className="block font-medium">
                                {String(notification.title)}
                              </span>
                              <span className="block text-subtle-foreground">
                                {String(notification.kind).replaceAll("_", " ")}{" "}
                                ·{" "}
                                {formatRelativeTime(
                                  notification.created_at as string,
                                )}
                              </span>
                            </span>
                            <Badge
                              tone={notification.read_at ? "neutral" : "info"}
                            >
                              {notification.read_at ? "read" : "unread"}
                            </Badge>
                          </li>
                        ))}
                      </ul>
                    )}
                  </CardContent>
                </Card>
              </div>
            ),
          },
          {
            value: "account",
            label: "Account history",
            content: (
              <div className="grid min-w-0 items-start gap-6 break-words xl:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle>
                      Deletion requests ({deletion_requests.length})
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {deletion_requests.length === 0 ? (
                      <p className="text-sm text-muted-foreground">None.</p>
                    ) : (
                      <ul className="flex flex-col gap-2 text-sm">
                        {deletion_requests.map((request) => (
                          <li
                            key={request.id}
                            className="flex items-center justify-between gap-2"
                          >
                            <span>
                              {formatShortDate(request.requested_at as string)}
                              {request.reason
                                ? ` — “${String(request.reason).slice(0, 80)}”`
                                : ""}
                            </span>
                            <Badge
                              tone={
                                request.status === "pending"
                                  ? "warning"
                                  : "neutral"
                              }
                            >
                              {request.status}
                            </Badge>
                          </li>
                        ))}
                      </ul>
                    )}
                    <Link
                      href="/deletions"
                      className="text-sm underline-offset-2 hover:underline"
                    >
                      Manage queue →
                    </Link>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader>
                    <CardTitle>Ban history ({bans.length})</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {bans.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        Never banned.
                      </p>
                    ) : (
                      <ul className="flex flex-col gap-2 text-sm">
                        {bans.map((ban) => (
                          <li
                            key={ban.id}
                            className="flex items-start justify-between gap-4"
                          >
                            <span>
                              <strong>{String(ban.reason)}</strong>
                              <span className="ml-2 text-subtle-foreground">
                                {formatShortDate(ban.banned_at as string)}
                              </span>
                              {ban.lifted_at ? (
                                <span className="ml-2 text-muted-foreground">
                                  lifted{" "}
                                  {formatShortDate(ban.lifted_at as string)}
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
                <Card>
                  <CardHeader>
                    <CardTitle>Admin activity ({audit.length})</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {audit.length === 0 ? (
                      <p className="text-sm text-muted-foreground">
                        No admin actions recorded.
                      </p>
                    ) : (
                      <ul className="flex flex-col gap-2 text-sm">
                        {audit.map((entry) => {
                          const details = (entry.details ?? {}) as Record<
                            string,
                            unknown
                          >;
                          const note =
                            details.note ??
                            details.reason ??
                            details.previousStatus;
                          return (
                            <li
                              key={entry.id as string}
                              className="flex items-start justify-between gap-3"
                            >
                              <span className="min-w-0">
                                <span className="block font-medium">
                                  {AUDIT_LABELS[entry.action as string] ??
                                    String(entry.action).replaceAll("_", " ")}
                                </span>
                                <span className="block text-subtle-foreground">
                                  {formatRelativeTime(
                                    entry.created_at as string,
                                  )}
                                  {note
                                    ? ` · ${String(note).slice(0, 100)}`
                                    : ""}
                                </span>
                              </span>
                              <Badge tone="neutral">
                                {String(entry.target_type)}
                              </Badge>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                    <Link
                      href="/audit"
                      className="text-sm underline-offset-2 hover:underline"
                    >
                      Full audit trail →
                    </Link>
                  </CardContent>
                </Card>
              </div>
            ),
          },
        ]}
      />
    </div>
  );
}
