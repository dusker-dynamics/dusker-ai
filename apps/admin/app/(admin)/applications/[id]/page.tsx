import Link from "next/link";
import { notFound } from "next/navigation";
import { formatPay, formatShortDate } from "@repo/experts-shared/format";
import { getApplicationDetail } from "@/services/applications.service";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonClass } from "@/components/ui/button";
import { ReviewActions } from "@/components/applications/review-actions";
import { BackLink } from "@/components/ui/back-link";

export const dynamic = "force-dynamic";

const TONES: Record<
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

const STATUS_LABELS: Record<string, string> = {
  in_progress: "In progress",
  submitted: "Submitted",
  in_review: "In review",
  accepted: "Accepted",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
};

export default async function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const detail = await getApplicationDetail(id);
  if (!detail) notFound();

  const opportunity = detail.opportunity;
  const userHref = `/users/${detail.user.id}`;

  return (
    <div className="admin-page">
      <BackLink fallback="/applications" label="Back to applications" />
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="admin-page-title break-words">
              <Link
                href={userHref}
                className="underline-offset-4 hover:underline"
              >
                {detail.user.full_name || "Candidate"}
              </Link>
            </h1>
            <Badge tone={TONES[detail.status] ?? "neutral"}>
              {STATUS_LABELS[detail.status] ?? detail.status}
            </Badge>
            {detail.user.status === "banned" ? (
              <Badge tone="destructive">banned</Badge>
            ) : null}
          </div>
          <p className="admin-page-description break-words">
            Applied to{" "}
            {opportunity ? (
              <Link
                href={`/opportunities/${opportunity.id}`}
                className="underline-offset-2 hover:underline"
              >
                {opportunity.title}
              </Link>
            ) : (
              "an unavailable opportunity"
            )}
            {opportunity
              ? ` · ${formatPay(
                  Number(opportunity.pay_min),
                  Number(opportunity.pay_max),
                  opportunity.currency as "USD" | "INR",
                  opportunity.pay_unit as "hour" | "task" | "year",
                )}`
              : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={userHref} className={buttonClass("secondary", "sm")}>
            View profile
          </Link>
          {(detail.status === "submitted" || detail.status === "in_review") && (
            <a
              href="#review-decision"
              className={buttonClass("secondary", "sm", "xl:hidden")}
            >
              Review decision
            </a>
          )}
        </div>
      </header>

      <div className="grid min-w-0 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(19rem,0.5fr)]">
        <div className="flex min-w-0 flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Candidate</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2">
                <div className="flex justify-between gap-4 border-b border-border py-1.5">
                  <dt className="text-sm text-muted-foreground">Email</dt>
                  <dd className="min-w-0 break-all text-right text-sm">
                    {detail.user.email || "—"}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-border py-1.5">
                  <dt className="text-sm text-muted-foreground">Phone</dt>
                  <dd className="min-w-0 break-words text-right text-sm">
                    {detail.user.phone || "—"}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-border py-1.5">
                  <dt className="text-sm text-muted-foreground">LinkedIn</dt>
                  <dd className="text-right text-sm break-all">
                    {detail.user.linkedin_url ? (
                      <a
                        href={detail.user.linkedin_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline-offset-2 hover:underline"
                      >
                        {detail.user.linkedin_url}
                      </a>
                    ) : (
                      "—"
                    )}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-border py-1.5">
                  <dt className="text-sm text-muted-foreground">Resume</dt>
                  <dd className="min-w-0 break-words text-right text-sm">
                    {detail.resume ? (
                      <a
                        href={`/api/resume/${detail.resume.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline-offset-2 hover:underline"
                      >
                        {detail.resume.original_name}
                      </a>
                    ) : (
                      "No active resume"
                    )}
                  </dd>
                </div>
              </dl>
              <div className="flex flex-wrap gap-2">
                {detail.user.email_verified_at ? (
                  <Badge tone="success">email verified</Badge>
                ) : (
                  <Badge tone="warning">
                    {detail.user.status === "unknown"
                      ? "Email verification unknown"
                      : "email unverified"}
                  </Badge>
                )}
                {detail.user.phone_verified_at ? (
                  <Badge tone="success">phone verified</Badge>
                ) : (
                  <Badge tone="warning">
                    {detail.user.status === "unknown"
                      ? "Phone verification unknown"
                      : "phone unverified"}
                  </Badge>
                )}
              </div>
              {detail.user.summary ? (
                <p className="rounded-control bg-surface px-3 py-2 text-sm text-muted-foreground">
                  “{detail.user.summary}”
                </p>
              ) : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Screening answers ({detail.answers.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {detail.answers.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No quiz answers — this listing may not have screening
                  questions.
                </p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {detail.answers.map((entry, index) => (
                    <li
                      key={index}
                      className="min-w-0 break-words border-b border-border pb-3 last:border-0 last:pb-0"
                    >
                      <p className="text-sm font-medium">
                        {entry.question?.prompt ?? "Question"}
                      </p>
                      <p className="mt-1 text-sm whitespace-pre-wrap text-muted-foreground">
                        {entry.answer || "—"}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <aside
          id="review-decision"
          aria-label="Review and application history"
          className="flex min-w-0 scroll-mt-20 flex-col gap-6"
        >
          <Card>
            <CardHeader>
              <CardTitle>Review decision</CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">
                Changing the status notifies the candidate in-app and by email.
              </p>
            </CardHeader>
            <CardContent className="gap-3">
              <ReviewActions
                applicationId={detail.id}
                status={detail.status}
                currentNote={detail.review_note}
              />
            </CardContent>
          </Card>
          {detail.review_note ? (
            <Card>
              <CardHeader>
                <CardTitle>Current candidate message</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="whitespace-pre-wrap break-words text-sm text-muted-foreground">
                  {detail.review_note}
                </p>
              </CardContent>
            </Card>
          ) : null}
          <Card>
            <CardHeader>
              <CardTitle>Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="flex flex-col gap-1.5 text-sm text-muted-foreground">
                <li>Started {formatShortDate(detail.started_at)}</li>
                <li>
                  Submitted{" "}
                  {detail.submitted_at
                    ? formatShortDate(detail.submitted_at)
                    : "— not yet"}
                </li>
                <li>Last update {formatShortDate(detail.updated_at)}</li>
                <li>
                  {detail.application_count == null
                    ? "Application count unavailable"
                    : `${detail.application_count} application${detail.application_count === 1 ? "" : "s"} from this candidate`}
                </li>
              </ul>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
