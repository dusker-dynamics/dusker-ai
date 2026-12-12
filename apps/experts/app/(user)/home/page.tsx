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

export default async function HomePage({ searchParams }: {
  searchParams: Promise<{ activePage?: string; pastPage?: string; savedPage?: string }>;
}) {
  const params = await searchParams;
  const pageNumber = (value?: string) => Number.isFinite(Number(value)) ? Math.min(100000, Math.max(1, Math.trunc(Number(value)))) : 1;
  const activePage = pageNumber(params.activePage);
  const pastPage = pageNumber(params.pastPage);
  const savedPage = pageNumber(params.savedPage);
  const pageLink = (key: string, page: number) => `/home?${new URLSearchParams({ activePage: String(activePage), pastPage: String(pastPage), savedPage: String(savedPage), [key]: String(page) })}`;
  const pages = (label: string, key: string, page: number, total: number, size: number) => total <= size && page === 1 ? null : (
    <nav aria-label={`${label} pages`} className="flex flex-wrap items-center gap-4 text-sm">
      {page > 1 ? <Link className="inline-flex min-h-11 items-center underline" href={pageLink(key, page - 1)}>Previous {label.toLowerCase()}</Link> : null}
      <span className="text-muted-foreground">Page {page} · {total} total</span>
      {page * size < total ? <Link className="inline-flex min-h-11 items-center underline" href={pageLink(key, page + 1)}>Next {label.toLowerCase()}</Link> : null}
    </nav>
  );
  const profile = await getCurrentProfile();
  if (!profile) redirect("/login?next=/home");

  const [bundle, activeResult, pastResult, savedResult] = await Promise.all([
    getProfileBundle(),
    listUserApplications("active", activePage),
    listUserApplications("past", pastPage),
    listSavedOpportunities(savedPage),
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
  const activeApplications = activeResult.items;
  const pastApplications = pastResult.items;
  const saved = savedResult.items;

  const firstName = (profile.full_name || "there").split(/\s+/)[0];

  return (
    <div className="page-container max-w-5xl">
      <header className="flex flex-col gap-4 border-b border-border pb-6">
        <h1 className="page-heading">
          Welcome{firstName ? `, ${firstName}` : ""}
        </h1>
        <p className="text-sm text-muted-foreground">
          Track your applications, saved opportunities, and profile setup.
        </p>
        <nav aria-label="Workspace sections" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
          <a href="#active-applications" className="underline underline-offset-4">Active applications ({activeResult.total})</a>
          {pastResult.total > 0 && <a href="#past-applications" className="underline underline-offset-4">Past applications ({pastResult.total})</a>}
          {savedResult.total > 0 && <a href="#saved-opportunities" className="underline underline-offset-4">Saved opportunities ({savedResult.total})</a>}
        </nav>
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

      <section id="active-applications" aria-label="Active applications" className="flex scroll-mt-20 flex-col gap-3">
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
                      : application.status === "in_review"
                        ? "In review"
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

      {pages("Active applications", "activePage", activePage, activeResult.total, 24)}
      {pastResult.total > 0 || pastPage > 1 ? (
        <section id="past-applications" aria-label="Past applications" className="flex scroll-mt-20 flex-col gap-3">
          <h2 className="text-lg font-medium tracking-[-0.01em]">
            Past applications
          </h2>
          <details className="rounded-panel border border-border bg-surface-raised">
            <summary className="cursor-pointer px-4 py-3 text-sm font-medium">
              {pastResult.total} processed application
              {pastResult.total === 1 ? "" : "s"}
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
          {pages("Past applications", "pastPage", pastPage, pastResult.total, 24)}
        </section>
      ) : null}

      {savedResult.total > 0 || savedPage > 1 ? (
        <section
          id="saved-opportunities"
          aria-label="Saved opportunities"
          className="flex scroll-mt-20 flex-col gap-3"
        >
          <h2 className="text-lg font-medium tracking-[-0.01em]">
            Saved opportunities
          </h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {saved.map((opportunity) => (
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
          {pages("Saved opportunities", "savedPage", savedPage, savedResult.total, 6)}
        </section>
      ) : null}
    </div>
  );
}
