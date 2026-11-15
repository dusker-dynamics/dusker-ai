import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { formatPay, formatRelativeTime, formatShortDate } from "@repo/experts-shared/format";
import { getApplicationDetail } from "@/services/applications.service";
import { getCurrentProfile } from "@/services/auth.service";
import { Badge, EmptyState } from "@/components/ui/primitives";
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
  in_progress: "In progress — finish the remaining steps to submit.",
  submitted: "Submitted — the recruiting team will review it soon.",
  in_review: "In review — a recruiter is looking at your application.",
  accepted: "Accepted — congratulations! Check your email for next steps.",
  rejected: "Not selected this time — new projects open regularly, keep applying.",
  withdrawn: "Withdrawn.",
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
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-5 py-8 sm:px-8">
      <header className="flex flex-col gap-2">
        <Link href="/home" className="text-[13px] text-muted-foreground underline-offset-2 hover:underline">
          ← Dashboard
        </Link>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-medium tracking-[-0.02em]">
            {String(opportunity?.title ?? "Application")}
          </h1>
          <Badge tone={STATUS_TONES[application.status] ?? "neutral"}>
            {application.status.replace("_", " ")}
          </Badge>
        </div>
        {opportunity ? (
          <p className="text-[13px] text-muted-foreground">
            {formatPay(
              Number(opportunity.pay_min),
              Number(opportunity.pay_max),
              String(opportunity.currency) as "USD" | "INR",
              String(opportunity.pay_unit) as "hour" | "task" | "year",
            )}
            {" · "}
            {String(opportunity.location_label ?? "")}
            {" · "}
            {STATUS_COPY[application.status] ?? ""}
          </p>
        ) : null}
      </header>

      {application.status === "in_progress" && opportunity ? (
        <Link href={`/apply/${String(opportunity.id)}`} className={buttonClass("primary", "sm") + " self-start"}>
          Continue application →
        </Link>
      ) : null}

      {application.review_note ? (
        <div className="rounded-control border border-border bg-surface-raised px-4 py-3">
          <p className="text-[13px] font-medium">Note from the recruiting team</p>
          <p className="mt-1 text-[13px] text-muted-foreground">{application.review_note}</p>
        </div>
      ) : null}

      <section aria-label="Your answers" className="flex flex-col gap-3">
        <h2 className="text-lg font-medium tracking-[-0.01em]">Your answers</h2>
        {detail.answers.length === 0 ? (
          <EmptyState
            title="No screening answers"
            description="This application didn't include screening questions."
          />
        ) : (
          <ul className="flex flex-col gap-3">
            {detail.answers.map((entry, index) => (
              <li key={index} className="rounded-panel border border-border bg-surface-raised px-4 py-3">
                <p className="text-[13px] font-medium">{entry.question?.prompt ?? "Question"}</p>
                <p className="mt-1 text-[13px] whitespace-pre-wrap text-muted-foreground">
                  {entry.answer}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section aria-label="Timeline" className="flex flex-col gap-2">
        <h2 className="text-lg font-medium tracking-[-0.01em]">Timeline</h2>
        <ul className="flex flex-col gap-1.5 text-[13px] text-muted-foreground">
          <li>Started {formatShortDate(String(application.started_at ?? ""))}</li>
          <li>
            Submitted{" "}
            {application.submitted_at ? formatShortDate(application.submitted_at) : "— not yet"}
          </li>
          <li>Last update {formatRelativeTime(application.updated_at)}</li>
        </ul>
      </section>

      {["in_progress", "submitted"].includes(application.status) ? (
        <WithdrawButton applicationId={application.id} />
      ) : null}
    </div>
  );
}
