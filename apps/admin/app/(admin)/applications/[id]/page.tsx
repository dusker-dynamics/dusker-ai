import Link from "next/link";
import { notFound } from "next/navigation";
import { formatMoney, formatPay, formatShortDate } from "@repo/experts-shared/format";
import { getApplicationDetail } from "@/services/applications.service";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ReviewActions } from "@/components/applications/review-actions";

export const dynamic = "force-dynamic";

const TONES: Record<string, "neutral" | "success" | "warning" | "destructive" | "info"> = {
  in_progress: "warning",
  submitted: "info",
  in_review: "info",
  accepted: "success",
  rejected: "destructive",
  withdrawn: "neutral",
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

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-5 py-6 sm:px-8">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-medium tracking-[-0.02em]">
            {detail.user.full_name || "Candidate"}
          </h1>
          <p className="text-[13px] text-muted-foreground">
            Applied to{" "}
            {opportunity ? (
              <Link href={`/opportunities/${opportunity.id}`} className="underline-offset-2 hover:underline">
                {opportunity.title}
              </Link>
            ) : (
              "a deleted opportunity"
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
        <Badge tone={TONES[detail.status] ?? "neutral"}>{detail.status}</Badge>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Candidate</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2">
            <div className="flex justify-between gap-4 border-b border-border py-1.5">
              <dt className="text-[13px] text-muted-foreground">Email</dt>
              <dd className="text-right text-[13px]">{detail.user.email || "—"}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-border py-1.5">
              <dt className="text-[13px] text-muted-foreground">Phone</dt>
              <dd className="text-right text-[13px]">{detail.user.phone || "—"}</dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-border py-1.5">
              <dt className="text-[13px] text-muted-foreground">LinkedIn</dt>
              <dd className="text-right text-[13px] break-all">
                {detail.user.linkedin_url ? (
                  <a href={detail.user.linkedin_url} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
                    {detail.user.linkedin_url}
                  </a>
                ) : (
                  "—"
                )}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-b border-border py-1.5">
              <dt className="text-[13px] text-muted-foreground">Resume</dt>
              <dd className="text-right text-[13px]">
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
          {detail.user.summary ? (
            <p className="mt-3 rounded-control bg-surface px-3 py-2 text-[13px] text-muted-foreground">
              “{detail.user.summary}”
            </p>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Review decision</CardTitle>
        </CardHeader>
        <CardContent>
          <ReviewActions applicationId={detail.id} status={detail.status} currentNote={detail.review_note} />
          {detail.review_note ? (
            <p className="text-[13px] text-muted-foreground">Current note: “{detail.review_note}”</p>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Answers ({detail.answers.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {detail.answers.length === 0 ? (
            <p className="text-[13px] text-muted-foreground">
              No quiz answers — this listing may not have screening questions.
            </p>
          ) : (
            <ul className="flex flex-col gap-3">
              {detail.answers.map((entry, index) => (
                <li key={index} className="rounded-control border border-border px-3 py-2.5">
                  <p className="text-[13px] font-medium">{entry.question?.prompt ?? "Question"}</p>
                  <p className="mt-1 text-[13px] whitespace-pre-wrap text-muted-foreground">
                    {entry.answer || "—"}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="flex flex-col gap-1.5 text-[13px] text-muted-foreground">
            <li>Started {formatShortDate(detail.started_at)}</li>
            <li>
              Submitted {detail.submitted_at ? formatShortDate(detail.submitted_at) : "— not yet"}
            </li>
            <li>Last update {formatShortDate(detail.updated_at)}</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
