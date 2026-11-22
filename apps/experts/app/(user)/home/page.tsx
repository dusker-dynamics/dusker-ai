import Link from "next/link";
import { redirect } from "next/navigation";
import { formatPay, formatRelativeTime } from "@repo/experts-shared/format";
import { getCurrentProfile } from "@/services/auth.service";
import { getProfileBundle } from "@/services/profile.service";
import { listUserApplications } from "@/services/applications.service";
import { listSavedOpportunities } from "@/services/explore.service";
import { Badge, EmptyState, Progress } from "@/components/ui/primitives";
import { buttonClass } from "@/components/ui/button";
import {
  Item,
  ItemContent,
  ItemTitle,
  ItemDescription,
  ItemActions,
  ItemGroup,
} from "@/components/ui/shadcn/item";

export const dynamic = "force-dynamic";

type Task = {
  id: string;
  title: string;
  description: string;
  href: string;
  done: boolean;
  cta: string;
};

const STATUS_TONES: Record<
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

export default async function HomePage() {
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?next=/home");

  const [bundle, applications, saved] = await Promise.all([
    getProfileBundle(),
    listUserApplications(),
    listSavedOpportunities(),
  ]);

  const hasActiveResume = bundle.resumes.some((resume) => resume.is_active);
  const location = (bundle.location_details ?? null) as {
    attested_authorized?: boolean;
    work_auth_verified_at?: string | null;
  } | null;
  const hasAvailability = bundle.availability != null;

  const tasks: Task[] = [
    {
      id: "phone",
      title: "Verify your phone",
      description: "Required before you can submit applications.",
      href: "/onboarding/phone",
      done: Boolean(profile.phone_verified_at),
      cta: "Verify",
    },
    {
      id: "linkedin",
      title: "Add your LinkedIn",
      description: "Or tell us you don't have an account.",
      href: "/profile?tab=resume",
      done: Boolean(profile.linkedin_url || profile.linkedin_no_account),
      cta: "Add",
    },
    {
      id: "resume",
      title: "Upload your resume",
      description: "One reusable resume for every application.",
      href: "/profile?tab=resume",
      done: hasActiveResume,
      cta: "Upload",
    },
    {
      id: "authorization",
      title: "Confirm work authorization",
      description: "Your location and legal attestation.",
      href: "/profile?tab=location",
      done: Boolean(location?.attested_authorized),
      cta: "Confirm",
    },
    {
      id: "availability",
      title: "Set your availability",
      description: "Hours per week and weekly schedule.",
      href: "/profile?tab=availability",
      done: hasAvailability,
      cta: "Set",
    },
  ];

  const remainingTasks = tasks.filter((task) => !task.done);
  const activeApplications = applications.filter(
    (application) =>
      application.status === "in_progress" ||
      application.status === "submitted" || application.status === "in_review",
  );
  const pastApplications = applications.filter(
    (application) =>
      application.status !== "in_progress" &&
      application.status !== "submitted" && application.status !== "in_review",
  );

  const firstName = (profile.full_name || "there").split(/\s+/)[0];

  return (
    <div className="page-container max-w-5xl">
      <header className="flex flex-col gap-2">
        <h1 className="page-heading">
          Welcome{firstName ? `, ${firstName}` : ""}
        </h1>
        <p className="text-sm text-muted-foreground">
          Here's where you stand with Dusker Experts.
        </p>
      </header>

      {remainingTasks.length > 0 ? (
        <section aria-label="Tasks" className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-lg font-medium">
              Finish setting up your profile
            </h2>
            <span className="text-sm text-muted-foreground">
              {tasks.length - remainingTasks.length} of {tasks.length} complete
            </span>
          </div>
          <Progress
            value={
              ((tasks.length - remainingTasks.length) / tasks.length) * 100
            }
          />
          <ItemGroup className="divide-y divide-border overflow-hidden rounded-panel border border-border bg-surface-raised">
            {remainingTasks.map((task) => (
              <Item
                render={<Link href={task.href} />}
                key={task.id}
                className="gap-4 p-4 hover:bg-muted/50 sm:px-6"
              >
                <ItemContent>
                  <ItemTitle className="text-sm font-medium">
                    {task.title}
                  </ItemTitle>
                  <ItemDescription className="text-sm">
                    {task.description}
                  </ItemDescription>
                </ItemContent>
                <ItemActions>
                  <span className="text-sm font-medium">{task.cta} →</span>
                </ItemActions>
              </Item>
            ))}
          </ItemGroup>
        </section>
      ) : (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Badge tone="success">All set</Badge> Your profile is complete — you
          can apply anywhere.
        </p>
      )}

      <section aria-label="Active applications" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-medium tracking-[-0.01em]">
            Active applications
          </h2>
          <Link
            href="/explore"
            className="text-[13px] text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
          >
            Explore opportunities →
          </Link>
        </div>
        {activeApplications.length === 0 ? (
          <EmptyState
            title="No applications in progress"
            description="Find a project that fits and start an application."
            action={
              <Link href="/explore" className={buttonClass("primary", "sm")}>
                Explore opportunities
              </Link>
            }
          />
        ) : (
          <div className="flex flex-col gap-4">
            {activeApplications.map((application) => (
              <Link
                key={application.id}
                href={`/applications/${application.id}`}
                className="flex flex-col gap-4 rounded-panel border border-border bg-surface-raised p-6 transition-colors hover:border-border-strong"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">
                      {application.opportunity?.title ?? "Opportunity"}
                    </p>
                    <p className="text-[13px] text-muted-foreground">
                      {application.opportunity
                        ? formatPay(
                            application.opportunity.pay_min,
                            application.opportunity.pay_max,
                            application.opportunity.currency as "USD" | "INR",
                            application.opportunity.pay_unit as
                              "hour" | "task" | "year",
                          )
                        : ""}
                      {" · "}
                      {application.opportunity?.location_label}
                    </p>
                  </div>
                  <Badge tone={STATUS_TONES[application.status] ?? "neutral"}>
                    {application.status === "in_progress"
                      ? "In progress"
                      : "Submitted"}
                  </Badge>
                </div>
                {application.steps_total > 0 ? (
                  <div className="flex items-center gap-3">
                    <Progress
                      value={
                        (application.steps_completed /
                          application.steps_total) *
                        100
                      }
                      className="max-w-48"
                    />
                    <span className="text-[13px] text-muted-foreground">
                      {application.steps_completed} of {application.steps_total}{" "}
                      steps complete
                    </span>
                  </div>
                ) : null}
                <p className="text-xs text-subtle-foreground">
                  Updated {formatRelativeTime(application.updated_at)}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {pastApplications.length > 0 ? (
        <section aria-label="Past applications" className="flex flex-col gap-3">
          <h2 className="text-lg font-medium tracking-[-0.01em]">
            Past applications
          </h2>
          <details className="rounded-panel border border-border bg-surface-raised">
            <summary className="cursor-pointer px-4 py-3 text-sm font-medium">
              {pastApplications.length} processed application
              {pastApplications.length === 1 ? "" : "s"}
            </summary>
            <div className="flex flex-col divide-y divide-border border-t border-border">
              {pastApplications.map((application) => (
                <Link
                  key={application.id}
                  href={`/applications/${application.id}`}
                  className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 hover:bg-surface-hover"
                >
                  <div>
                    <p className="text-sm">
                      {application.opportunity?.title ?? "Opportunity"}
                    </p>
                    <p className="text-xs text-subtle-foreground">
                      {application.submitted_at
                        ? `Submitted ${formatRelativeTime(application.submitted_at)}`
                        : formatRelativeTime(application.updated_at)}
                    </p>
                  </div>
                  <Badge tone={STATUS_TONES[application.status] ?? "neutral"}>
                    {application.status.replace("_", " ")}
                  </Badge>
                </Link>
              ))}
            </div>
          </details>
        </section>
      ) : null}

      {saved.length > 0 ? (
        <section
          aria-label="Saved opportunities"
          className="flex flex-col gap-3"
        >
          <h2 className="text-lg font-medium tracking-[-0.01em]">
            Saved opportunities
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {saved.slice(0, 6).map((opportunity) => (
              <Link
                key={opportunity.id}
                href={`/jobs/${opportunity.slug}`}
                className="flex flex-col gap-1.5 rounded-panel border border-border bg-surface-raised px-4 py-4 hover:border-border-strong"
              >
                <p className="text-sm font-medium">{opportunity.title}</p>
                <p className="text-[13px] text-muted-foreground">
                  {formatPay(
                    opportunity.pay_min,
                    opportunity.pay_max,
                    opportunity.currency as "USD" | "INR",
                    opportunity.pay_unit as "hour" | "task" | "year",
                  )}
                </p>
                <span className="mt-auto pt-2 text-xs text-subtle-foreground">
                  {opportunity.location_label}
                </span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
