import { formatShortDate } from "@repo/experts-shared/format";
import Link from "next/link";
import { listDeletionRequests } from "@/services/deletions.service";
import { Badge } from "@/components/ui/badge";
import { DeletionDecisionButtons } from "@/components/deletions/decision-buttons";
import { listDeletionJobs } from "@/services/user-deletion.service";
import { RetryDeletionButton } from "@/components/deletions/retry-button";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buttonClass } from "@/components/ui/button";

export const dynamic = "force-dynamic";

const TONES: Record<string, "neutral" | "success" | "warning" | "destructive"> =
  {
    pending: "warning",
    processed: "success",
    rejected: "destructive",
  };

export default async function DeletionsPage({
  searchParams,
}: {
  searchParams: Promise<{
    pendingPage?: string;
    processedPage?: string;
    jobsPage?: string;
  }>;
}) {
  const params = await searchParams;
  const pageNumber = (value?: string) =>
    Number.isFinite(Number(value))
      ? Math.max(1, Math.min(10000, Math.trunc(Number(value))))
      : 1;
  const pendingPage = pageNumber(params.pendingPage);
  const processedPage = pageNumber(params.processedPage);
  const jobsPage = pageNumber(params.jobsPage);
  const pageLink = (key: string, page: number) =>
    `?${new URLSearchParams({ pendingPage: String(pendingPage), processedPage: String(processedPage), jobsPage: String(jobsPage), [key]: String(page) })}`;
  const {
    items,
    pendingTotal = 0,
    processedTotal = 0,
  } = await listDeletionRequests(pendingPage, processedPage);
  const { items: jobs, pendingTotal: pendingJobs } =
    await listDeletionJobs(jobsPage);
  const pending = items.filter((item) => item.status === "pending");
  const processed = items.filter((item) => item.status !== "pending");

  function pagination(
    label: string,
    key: string,
    page: number,
    total: number,
    section: string,
  ) {
    if (page === 1 && total <= 25) return null;
    return (
      <nav
        aria-label={`${label} pages`}
        className="flex flex-wrap items-center gap-2 border-t border-border pt-3 text-sm"
      >
        <span className="mr-auto text-muted-foreground">Page {page}</span>
        {page > 1 && (
          <Link
            href={`${pageLink(key, page - 1)}#${section}`}
            className={buttonClass("secondary", "sm")}
          >
            Previous
          </Link>
        )}
        {page * 25 < total && (
          <Link
            href={`${pageLink(key, page + 1)}#${section}`}
            className={buttonClass("secondary", "sm")}
          >
            Next
          </Link>
        )}
      </nav>
    );
  }

  return (
    <div className="admin-page">
      <header>
        <h1 className="admin-page-title">Deletion requests</h1>
        <p className="admin-page-description">
          Review account deletion requests and retry incomplete operations.
          Deleting an account permanently removes its data.
        </p>
      </header>
      <section
        id="pending"
        aria-label="Pending requests"
        className="scroll-mt-20"
      >
        <Card>
          <CardHeader>
            <CardTitle>Pending requests ({pendingTotal})</CardTitle>
          </CardHeader>
          <CardContent>
            {pending.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No pending deletion requests on this page.
              </p>
            ) : (
              <ul className="grid gap-4">
                {pending.map((request) => (
                  <li
                    key={request.id}
                    className="flex min-w-0 flex-col items-start justify-between gap-3 border-b border-border pb-4 last:border-0 last:pb-0 lg:flex-row"
                  >
                    <div className="grid min-w-0 gap-1 text-sm">
                      <Link
                        href={`/users/${request.user_id}`}
                        className="w-fit max-w-full break-words font-medium underline-offset-4 hover:underline"
                      >
                        {request.user_name ||
                          request.user_email ||
                          request.user_id}
                      </Link>
                      {request.user_name && request.user_email && (
                        <span className="break-all text-muted-foreground">
                          {request.user_email}
                        </span>
                      )}
                      <p className="text-xs text-muted-foreground">
                        Requested {formatShortDate(request.requested_at)}
                      </p>
                      <p className="break-words whitespace-pre-wrap">
                        {request.reason || "No reason provided."}
                      </p>
                    </div>
                    <DeletionDecisionButtons
                      requestId={request.id}
                      account={[
                        request.user_name.trim(),
                        request.user_email.trim() || request.user_id,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    />
                  </li>
                ))}
              </ul>
            )}
            {pagination(
              "Pending requests",
              "pendingPage",
              pendingPage,
              pendingTotal,
              "pending",
            )}
          </CardContent>
        </Card>
      </section>
      <div className="grid min-w-0 items-start gap-6 xl:grid-cols-2">
        <section
          id="operations"
          aria-label="Deletion operations"
          className="min-w-0 scroll-mt-20"
        >
          <Card>
            <CardHeader>
              <CardTitle>Deletion operations</CardTitle>
              <p className="admin-page-description">
                Incomplete operations and the latest 25 completions.
              </p>
            </CardHeader>
            <CardContent>
              {jobs.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No operations on this page.
                </p>
              ) : (
                <ul className="grid gap-3">
                  {jobs.map((job) => (
                    <li
                      key={job.id}
                      className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-3 last:border-0 last:pb-0"
                    >
                      <div className="grid min-w-0 gap-1">
                        <p className="break-words text-sm font-medium">
                          {(job.failure_stage ?? job.status).replaceAll(
                            "_",
                            " ",
                          )}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Started {formatShortDate(job.created_at)}
                        </p>
                        <p className="break-all text-xs text-muted-foreground">
                          Operation {job.id}
                        </p>
                      </div>
                      {job.status === "completed" ? (
                        <Badge tone="success">Completed</Badge>
                      ) : (
                        <RetryDeletionButton id={job.id} />
                      )}
                    </li>
                  ))}
                </ul>
              )}
              {pagination(
                "Incomplete operations",
                "jobsPage",
                jobsPage,
                pendingJobs,
                "operations",
              )}
            </CardContent>
          </Card>
        </section>
        <section
          id="processed"
          aria-label="Processed requests"
          className="min-w-0 scroll-mt-20"
        >
          <Card>
            <CardHeader>
              <CardTitle>Processed requests ({processedTotal})</CardTitle>
            </CardHeader>
            <CardContent>
              {processed.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No processed requests on this page.
                </p>
              ) : (
                <ul className="grid gap-3">
                  {processed.map((request) => (
                    <li
                      key={request.id}
                      className="flex flex-wrap items-start justify-between gap-2 border-b border-border pb-3 last:border-0 last:pb-0"
                    >
                      <div className="grid min-w-0 gap-1 text-sm">
                        <p className="break-words font-medium">
                          {request.user_name ||
                            request.user_email ||
                            request.user_id}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Requested {formatShortDate(request.requested_at)}
                          {request.processed_at &&
                            ` · Processed ${formatShortDate(request.processed_at)}`}
                        </p>
                        {request.note && (
                          <p className="break-words whitespace-pre-wrap">
                            Note: {request.note}
                          </p>
                        )}
                      </div>
                      <Badge tone={TONES[request.status] ?? "neutral"}>
                        {request.status}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
              {pagination(
                "Processed requests",
                "processedPage",
                processedPage,
                processedTotal,
                "processed",
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
