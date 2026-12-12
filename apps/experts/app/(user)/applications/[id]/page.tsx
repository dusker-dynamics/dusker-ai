import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { formatPay, formatRelativeTime, formatShortDate } from "@repo/experts-shared/format";
import { getApplicationDetail } from "@/services/applications.service";
import { getCurrentProfile } from "@/services/auth.service";
import { Badge, Card } from "@/components/ui/primitives";
import { buttonClass } from "@/components/ui/button";
import { WithdrawButton } from "@/components/applications/withdraw-button";

export const dynamic = "force-dynamic";

const STATUS_TONES: Record<string, "neutral" | "success" | "warning" | "destructive" | "info"> = {
  in_progress: "warning",
  submitted: "info",
  in_review: "info",
  accepted: "success",
  rejected: "destructive",
  withdrawn: "neutral",
};

const STATUS_COPY: Record<string, string> = {
  in_progress: "Review your steps and submit when you’re ready.",
  submitted: "Your application is with the recruiting team for review.",
  in_review: "A recruiter is reviewing your application.",
  accepted: "Check your email for next steps from the recruiting team.",
  rejected: "You weren’t selected for this opportunity.",
  withdrawn: "You’ve withdrawn this application.",
};

export default async function ApplicationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await getCurrentProfile();
  if (!profile) redirect(`/login?next=/applications/${id}`);

  const detail = await getApplicationDetail(id);
  if (!detail) notFound();

  const application = detail.application as {
    id: string;
    status: string;
    started_at: string;
    submitted_at: string | null;
    updated_at: string;
    review_note: string;
    opportunity: Record<string, unknown> | null;
  };

  const opportunity = application.opportunity;

  return (
    <div className="page-container max-w-3xl wrap-anywhere">
      <header className="flex flex-col items-start gap-2">
        <Link href="/home" className={buttonClass("ghost", "sm")}>
          Back to dashboard
        </Link>
          <h1 className="page-heading">
            {String(opportunity?.title ?? "Application")}
          </h1>
        {opportunity ? (
          <p className="text-sm text-muted-foreground">
            {formatPay(
              Number(opportunity.pay_min),
              Number(opportunity.pay_max),
              String(opportunity.currency) as "USD" | "INR",
              String(opportunity.pay_unit) as "hour" | "task" | "year",
            )}
            {opportunity.location_label ? ` · ${opportunity.location_label}` : ""}
          </p>
        ) : null}
      </header>

      <Card>
        <section className="flex flex-col items-start gap-4 p-4 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold tracking-tight">Application status</h2>
            <Badge tone={STATUS_TONES[application.status] ?? "neutral"} className="capitalize">
              {application.status.replaceAll("_", " ")}
            </Badge>
          </div>
          {STATUS_COPY[application.status] && <p className="text-sm">{STATUS_COPY[application.status]}</p>}
          {application.review_note && (
            <div className="flex w-full flex-col gap-1 border-t pt-4">
              <h3 className="text-sm font-medium">Note from the recruiting team</h3>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{application.review_note}</p>
            </div>
          )}
          {application.status === "in_progress" && opportunity && (
            <Link href={`/apply/${String(opportunity.id)}`} className={buttonClass()}>Continue application</Link>
          )}
          {["rejected", "withdrawn"].includes(application.status) && (
            <Link href="/explore" className={buttonClass("secondary")}>Explore opportunities</Link>
          )}
        </section>
      </Card>

      <section aria-label="Your answers" className="flex flex-col gap-3">
        <h2 className="text-lg font-medium tracking-[-0.01em]">Your answers</h2>
        {detail.answers.length === 0 ? (
          <p className="text-sm text-muted-foreground">No screening answers are recorded for this application.</p>
        ) : (
          <Card>
          <ul className="divide-y divide-border">
            {detail.answers.map((entry, index) => (
              <li key={index} className="flex flex-col gap-1 p-4">
                <p className="text-sm font-medium">{entry.question?.prompt ?? "Question"}</p>
                <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                  {entry.answer || "No answer provided"}
                </p>
              </li>
            ))}
          </ul>
          </Card>
        )}
      </section>

      <section aria-label="Timeline" className="flex flex-col gap-2">
        <h2 className="text-lg font-medium tracking-[-0.01em]">Timeline</h2>
        <dl className="grid gap-4 border-y border-border py-4 text-sm sm:grid-cols-3">
          <div><dt className="text-muted-foreground">Started</dt><dd>{formatShortDate(application.started_at)}</dd></div>
          <div><dt className="text-muted-foreground">Submitted</dt><dd>{application.submitted_at ? formatShortDate(application.submitted_at) : "Not submitted"}</dd></div>
          <div><dt className="text-muted-foreground">Last update</dt><dd>{formatRelativeTime(application.updated_at)}</dd></div>
        </dl>
      </section>

      {["in_progress", "submitted"].includes(application.status) ? (
        <WithdrawButton applicationId={application.id} />
      ) : null}
    </div>
  );
}
