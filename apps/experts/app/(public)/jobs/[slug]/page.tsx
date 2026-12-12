import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Markdown } from "@/components/ui/markdown";
import { formatPay, formatShortDate } from "@repo/experts-shared/format";
import {
  getOpportunityBySlug,
  getPublicOpportunity,
  listSimilarOpportunities,
} from "@/services/explore.service";
import { getCurrentProfile } from "@/services/auth.service";
import { Badge, EmptyState } from "@/components/ui/primitives";
import { buttonClass } from "@/components/ui/button";
import { SaveButton } from "@/components/explore/save-button";
import { safeReturnPath } from "@/lib/navigation";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const opportunity = await getPublicOpportunity(slug);
  if (!opportunity) return { title: "Opportunity not found" };

  const description =
    opportunity.description_md
      .replace(/[#*`>\-]/g, " ")
      .slice(0, 160)
      .trim() || "Apply on Dusker Experts with your reusable profile.";

  return {
    title: opportunity.title,
    description,
    openGraph: {
      title: `${opportunity.title} — Dusker Experts`,
      description,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: opportunity.title,
      description,
    },
  };
}

const SIMILAR_TONES: Record<
  string,
  "neutral" | "success" | "info" | "warning"
> = {
  new: "info",
  one_click: "success",
};

export default async function JobPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ from?: string }>;
}) {
  const { slug } = await params;
  const profile = await getCurrentProfile();
  const defaultBrowse = profile?.status === "active" && profile.onboarding_completed_at ? "/explore" : "/#opportunities";
  const from = safeReturnPath((await searchParams).from, defaultBrowse);
  const browsePath = from.split(/[?#]/, 1)[0];
  const backHref = browsePath === "/" || browsePath === "/explore" ? from : defaultBrowse;

  // Signed-in users get progress/apply state; anonymous get the public view.
  const opportunity = profile
    ? await getOpportunityBySlug(slug)
    : await getPublicOpportunity(slug);
  if (!opportunity) notFound();

  const similar = await listSimilarOpportunities(
    String(opportunity.id),
    String(opportunity.type),
  );
  const steps = ("steps" in opportunity ? opportunity.steps : []) as Array<{
    id: number | string;
    step: {
      id: string;
      name: string;
      kind: string;
      description: string;
    } | null;
    questions: unknown[];
    completed?: boolean;
  }>;
  const stepsCompleted = (
    "steps_completed" in opportunity ? Number(opportunity.steps_completed) : 0
  ) as number;
  const application = (
    "application" in opportunity ? opportunity.application : null
  ) as { id: string; status: string } | null;
  const isSaved = (
    "is_saved" in opportunity ? Boolean(opportunity.is_saved) : false
  ) as boolean;

  const badges: string[] = [];
  // Server-rendered freshness uses the request time, even on anonymous detail pages.
  if (
    opportunity.published_at &&
    Date.now() - new Date(opportunity.published_at).getTime() <=
      7 * 24 * 60 * 60 * 1000
  ) {
    badges.push("new");
  }
  if (profile && steps.length > 0 && stepsCompleted >= steps.length) {
    badges.push("one_click");
  }

  return (
    <div className="page-container">
      <header className="flex flex-col gap-4 border-b border-border pb-8">
        <a
          href={backHref}
          className="text-[13px] text-muted-foreground underline-offset-2 hover:underline"
        >
          ← All opportunities
        </a>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="max-w-3xl text-2xl font-medium leading-tight tracking-tight sm:text-3xl">
              {opportunity.title}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {formatPay(
                Number(opportunity.pay_min),
                Number(opportunity.pay_max),
                String(opportunity.currency) as "USD" | "INR",
                String(opportunity.pay_unit) as "hour" | "task" | "year",
              )}
              {" · "}
              {String(opportunity.contract_label ?? "")}
              {" · "}
              {String(opportunity.location_label ?? "")}
              {opportunity.country_gating.length > 0
                ? ` · ${opportunity.country_gating.join(", ")} only`
                : ""}
              {opportunity.published_at
                ? ` · opened ${formatShortDate(opportunity.published_at)}`
                : ""}
            </p>
          </div>
          {profile ? (
            <SaveButton
              opportunityId={String(opportunity.id)}
              initialSaved={isSaved}
              slug={String(opportunity.slug)}
              signedIn
            />
          ) : null}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {badges.map((badge) => (
            <Badge key={badge} tone={SIMILAR_TONES[badge] ?? "neutral"}>
              {badge === "new" ? "New" : "Ready to apply"}
            </Badge>
          ))}
          <Badge tone="neutral">
            {String(opportunity.type ?? "").replace("_", " ")}
          </Badge>
        </div>
        <Link prefetch={false} href={application && application.status !== "in_progress" ? `/applications/${application.id}` : `/apply/${String(opportunity.id)}`}
          className={buttonClass("primary", "md", "self-start lg:hidden")}>
          {application ? "View your application" : "Apply for this opportunity"}
        </Link>
      </header>

      <div className="grid min-w-0 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_304px] lg:gap-12">
        <article className="min-w-0">
          <section aria-labelledby="about-project">
            <h2 id="about-project" className="mb-6 text-lg font-medium">
              About the project
            </h2>
            <Markdown>{String(opportunity.description_md ?? "")}</Markdown>
          </section>
          {opportunity.requirements_md ? (
            <section
              aria-labelledby="project-requirements"
              className="mt-8 border-t border-border pt-8"
            >
              <h2
                id="project-requirements"
                className="mb-6 text-lg font-medium"
              >
                Requirements
              </h2>
              <Markdown>{String(opportunity.requirements_md)}</Markdown>
            </section>
          ) : null}
        </article>
        <aside
          aria-label="Apply to this opportunity"
          className="flex min-w-0 flex-col gap-6 rounded-panel border border-border bg-surface-raised p-6 lg:sticky lg:top-24"
        >
          <div>
            <h2 className="text-base font-medium">Your application</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Complete the required steps, then submit your profile for review.
            </p>
          </div>
          <div className="flex flex-col gap-4 [&>a]:w-full">
            {profile ? (
              application ? (
                application.status === "in_progress" ? (
                  <Link
                    href={`/apply/${String(opportunity.id)}`}
                    className={buttonClass("primary", "md")}
                  >
                    Continue application
                  </Link>
                ) : (
                  <Link
                    href={`/applications/${application.id}`}
                    className={buttonClass("secondary", "md")}
                  >
                    View application ({application.status.replace("_", " ")})
                  </Link>
                )
              ) : steps.length > 0 && stepsCompleted >= steps.length ? (
                <Link
                  href={`/apply/${String(opportunity.id)}`}
                  className={buttonClass("primary", "md")}
                >
                  Continue to application
                </Link>
              ) : (
                <Link
                  href={`/apply/${String(opportunity.id)}`}
                  className={buttonClass("primary", "md")}
                >
                  Start application
                </Link>
              )
            ) : (
              <Link
                href={`/login?next=${encodeURIComponent(`/apply/${String(opportunity.id)}`)}`}
                className={buttonClass("primary", "md")}
              >
                Sign in to apply
              </Link>
            )}
            <p className="text-xs text-subtle-foreground">
              One reusable profile — no re-typing your resume for every
              application.
            </p>
          </div>

          <section
            aria-label="Application steps"
            className="border-t border-border pt-6"
          >
            <h2 className="mb-4 text-sm font-medium">Application steps</h2>
            {steps.length === 0 ? (
              <p className="text-[13px] text-muted-foreground">
                Application requirements are not available for this role yet.
              </p>
            ) : (
              <ol className="flex flex-col gap-4">
                {steps.map((row, index) => {
                  const template = row.step;
                  const done = Boolean(profile && row.completed);
                  return (
                    <li
                      key={String(row.id)}
                      className="flex items-start gap-3 text-sm"
                    >
                      <span
                        className={
                          done
                            ? "flex size-6 shrink-0 items-center justify-center rounded-control bg-success/10 text-xs text-success"
                            : "flex size-6 shrink-0 items-center justify-center rounded-control bg-muted text-xs text-muted-foreground"
                        }
                        aria-hidden="true"
                      >
                        {done ? "✓" : index + 1}
                      </span>
                      <div>
                        <span className="font-medium">
                          {template?.name ?? "Step"}
                          {done ? (
                            <span className="sr-only"> — completed</span>
                          ) : null}
                        </span>
                        {template?.description ? (
                          <p className="mt-1 text-xs leading-5 text-muted-foreground">
                            {template.description}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        </aside>
      </div>

      {similar.length > 0 ? (
        <section
          aria-label="Similar opportunities"
          className="flex flex-col gap-3"
        >
          <h2 className="text-lg font-medium tracking-[-0.01em]">
            Similar opportunities
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {similar.map((item) => (
              <Link
                key={item.id}
                href={`/jobs/${item.slug}`}
                className="flex flex-col gap-1 rounded-panel border border-border bg-surface-raised px-4 py-3 hover:border-border-strong"
              >
                <p className="line-clamp-2 text-sm font-medium">{item.title}</p>
                <p className="text-[13px] text-muted-foreground">
                  {formatPay(
                    item.pay_min,
                    item.pay_max,
                    item.currency as "USD" | "INR",
                    item.pay_unit as "hour" | "task" | "year",
                  )}
                </p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {!profile ? (
        <EmptyState
          title="Ready to apply?"
          description="Create your reusable profile once, then apply anywhere in a click."
          action={
            <Link href="/signup" className={buttonClass("primary", "sm")}>
              Create account
            </Link>
          }
        />
      ) : null}
    </div>
  );
}
