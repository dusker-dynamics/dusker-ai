import { formatShortDate } from "@repo/experts-shared/format";
import Link from "next/link";
import { listDeletionRequests } from "@/services/deletions.service";
import { Badge } from "@/components/ui/badge";
import { DeletionDecisionButtons } from "@/components/deletions/decision-buttons";
import { listDeletionJobs } from "@/services/user-deletion.service";
import { RetryDeletionButton } from "@/components/deletions/retry-button";

export const dynamic = "force-dynamic";

const TONES: Record<string, "neutral" | "success" | "warning" | "destructive"> = {
  pending: "warning",
  processed: "success",
  rejected: "destructive",
};

export default async function DeletionsPage({ searchParams }: { searchParams: Promise<{ pendingPage?: string; processedPage?: string; jobsPage?: string }> }) {
  const params = await searchParams;
  const pageNumber = (value?: string) => Number.isFinite(Number(value)) ? Math.max(1, Math.min(10000, Math.trunc(Number(value)))) : 1;
  const pendingPage = pageNumber(params.pendingPage);
  const processedPage = pageNumber(params.processedPage);
  const jobsPage = pageNumber(params.jobsPage);
  const pageLink = (key: string, page: number) => `?${new URLSearchParams({ pendingPage: String(pendingPage), processedPage: String(processedPage), jobsPage: String(jobsPage), [key]: String(page) })}`;
  const { items, pendingTotal = 0, processedTotal = 0 } = await listDeletionRequests(pendingPage, processedPage);
  const { items: jobs, pendingTotal: pendingJobs } = await listDeletionJobs(jobsPage);
  const pending = items.filter((item) => item.status === "pending");
  const processed = items.filter((item) => item.status !== "pending");

  return (
    <div className="admin-page">
      <header>
        <h1 className="admin-page-title">Deletion requests</h1>
        <p className="admin-page-description">
          Processing hard-deletes the account and all of its data via cascades.
        </p>
      </header>
      {jobs.length ? <section aria-label="Deletion operations" className="flex flex-col gap-3"><h2 className="text-lg font-medium">Deletion operations</h2><p className="text-sm text-muted-foreground">Incomplete operations and the latest 25 completions. Completed records retain no profile or contact details.</p>{jobs.map((job) => <div key={job.id} className="flex flex-wrap items-center justify-between gap-4 rounded-panel border border-border p-4"><div className="min-w-0"><p className="break-all text-sm">Operation {job.id}</p><p className="text-xs text-muted-foreground">{job.failure_stage ?? job.status} · Started {formatShortDate(job.created_at)}</p></div>{job.status === "completed" ? <Badge tone="success">Completed</Badge> : <RetryDeletionButton id={job.id} />}</div>)}</section> : null}
      <nav aria-label="Incomplete operation pages" className="flex gap-4 text-sm">
        {jobsPage > 1 ? <Link className="inline-flex min-h-11 items-center underline" href={pageLink("jobsPage", jobsPage - 1)}>Previous operations</Link> : null}
        {jobsPage * 25 < pendingJobs ? <Link className="inline-flex min-h-11 items-center underline" href={pageLink("jobsPage", jobsPage + 1)}>Next operations</Link> : null}
      </nav>

      <section aria-label="Pending" className="flex flex-col gap-3">
        <h2 className="text-lg font-medium tracking-[-0.01em]">Pending ({pendingTotal})</h2>
        {pending.length === 0 ? (
          <p className="rounded-panel border border-border bg-surface-raised px-4 py-6 text-center text-sm text-muted-foreground">
            No pending deletion requests.
          </p>
        ) : (
          <ul className="flex flex-col gap-4">
            {pending.map((request) => (
              <li key={request.id} className="rounded-panel border border-border bg-surface-raised px-4 py-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">
                      {request.user_name || "Unknown"}{" "}
                      <span className="text-xs font-normal text-subtle-foreground">
                        {request.user_email}
                      </span>
                    </p>
                    <p className="mt-1 text-[13px] text-muted-foreground">
                      Requested {formatShortDate(request.requested_at)}
                      {request.reason ? ` — “${request.reason}”` : " (no reason given)"}
                    </p>
                  </div>
                  <DeletionDecisionButtons requestId={request.id} account={[request.user_name.trim(), request.user_email.trim() || request.user_id].filter(Boolean).join(" · ")} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      <nav aria-label="Pending requests pages" className="flex gap-4 text-sm">{pendingPage > 1 ? <Link className="min-h-11 underline" href={pageLink("pendingPage", pendingPage - 1)}>Previous pending</Link> : null}{pendingPage * 25 < pendingTotal ? <Link className="min-h-11 underline" href={pageLink("pendingPage", pendingPage + 1)}>Next pending</Link> : null}</nav>

      {processed.length > 0 ? (
        <section aria-label="Processed" className="flex flex-col gap-3">
          <h2 className="text-lg font-medium tracking-[-0.01em]">Processed ({processedTotal})</h2>
          <div className="flex flex-col divide-y divide-border rounded-panel border border-border bg-surface-raised">
            {processed.map((request) => (
              <div key={request.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                <div className="min-w-0">
                  <p className="text-[13px]">
                    {request.user_name || request.user_email || request.user_id.slice(0, 8) + "…"}
                    <span className="ml-2 text-subtle-foreground">
                      {formatShortDate(request.requested_at)}
                      {request.processed_at ? ` → ${formatShortDate(request.processed_at)}` : ""}
                    </span>
                  </p>
                  {request.note ? (
                    <p className="text-xs text-subtle-foreground">Note: {request.note}</p>
                  ) : null}
                </div>
                <Badge tone={TONES[request.status] ?? "neutral"}>{request.status}</Badge>
              </div>
            ))}
          </div>
        </section>
      ) : null}
      <nav aria-label="Processed requests pages" className="flex gap-4 text-sm">{processedPage > 1 ? <Link className="min-h-11 underline" href={pageLink("processedPage", processedPage - 1)}>Previous processed</Link> : null}{processedPage * 25 < processedTotal ? <Link className="min-h-11 underline" href={pageLink("processedPage", processedPage + 1)}>Next processed</Link> : null}</nav>
    </div>
  );
}
