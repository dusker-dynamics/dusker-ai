import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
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
    opportunity.description_md.replace(/[#*`>\-]/g, " ").slice(0, 160).trim() ||
    "Apply on Dusker Experts with your reusable profile.";

  return {
    title: opportunity.title,
    description,
    openGraph: {
      title: `${opportunity.title} — Dusker Experts`,
      description,
      type: "website",
    },
    twitter: { card: "summary_large_image", title: opportunity.title, description },
  };
}

const SIMILAR_TONES: Record<string, "neutral" | "success" | "info" | "warning"> = {
  new: "info",
  one_click: "success",
};

export default async function JobPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const profile = await getCurrentProfile();

  // Signed-in users get progress/apply state; anonymous get the public view.
  const opportunity = profile
    ? await getOpportunityBySlug(slug)
    : await getPublicOpportunity(slug);
  if (!opportunity) notFound();

  const similar = await listSimilarOpportunities(String(opportunity.id), String(opportunity.type));
  const steps = ("steps" in opportunity ? opportunity.steps : []) as Array<{
    id: number | string;
    step: { id: string; name: string; kind: string; description: string } | null;
    questions: unknown[];
  }>;
  const stepsCompleted = ("steps_completed" in opportunity
    ? Number(opportunity.steps_completed)
    : 0) as number;
  const application = ("application" in opportunity ? opportunity.application : null) as
    | { id: string; status: string }
    | null;
  const isSaved = ("is_saved" in opportunity ? Boolean(opportunity.is_saved) : false) as boolean;

  const badges: string[] = [];
  if (
    opportunity.published_at &&
    Date.now() - new Date(opportunity.published_at).getTime() <= 7 * 24 * 60 * 60 * 1000
  ) {
    badges.push("new");
  }
  if (
    profile &&
    steps.length > 0 &&
    stepsCompleted >= steps.length
  ) {
    badges.push("one_click");
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-5 py-8 sm:px-8">
      <header className="flex flex-col gap-3">
        <Link
          href="/explore"
          className="text-[13px] text-muted-foreground underline-offset-2 hover:underline"
        >
          ← All opportunities
        </Link>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-3xl font-medium tracking-[-0.02em]">{opportunity.title}</h1>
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
              {opportunity.published_at ? ` · opened ${formatShortDate(opportunity.published_at)}` : ""}
            </p>
          </div>
          {profile ? (
            <SaveButton
              opportunityId={String(opportunity.id)}
              initialSaved={isSaved}
              signedIn
            />
          ) : null}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {badges.map((badge) => (
            <Badge key={badge} tone={SIMILAR_TONES[badge] ?? "neutral"}>
              {badge === "new" ? "New" : "1-click apply"}
            </Badge>
          ))}
          <Badge tone="neutral">
            {String(opportunity.type ?? "").replace("_", " ")}
          </Badge>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        {profile ? (
          application ? (
            application.status === "in_progress" ? (
              <Link href={`/apply/${String(opportunity.id)}`} className={buttonClass("primary", "md")}>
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
            <Link href={`/apply/${String(opportunity.id)}`} className={buttonClass("primary", "md")}>
              Apply in 1 click
            </Link>
          ) : (
            <Link href={`/apply/${String(opportunity.id)}`} className={buttonClass("primary", "md")}>
              Start application
            </Link>
          )
        ) : (
          <Link
            href={`/login?next=/jobs/${String(opportunity.slug)}`}
            className={buttonClass("primary", "md")}
          >
            Sign in to apply
          </Link>
        )}
        <p className="text-xs text-subtle-foreground">
          One reusable profile — no re-typing your resume for every application.
        </p>
      </div>

      <section aria-label="Application steps" className="rounded-panel border border-border bg-surface-raised px-5 py-4">
        <h2 className="mb-2 text-sm font-medium">Application steps</h2>
        {steps.length === 0 ? (
          <p className="text-[13px] text-muted-foreground">
            Steps are being finalized — you can start and they'll appear here.
          </p>
        ) : (
          <ol className="flex flex-col gap-1.5">
            {steps.map((row, index) => {
              const template = row.step;
              const done = profile
                ? Boolean(template) &&
                  stepsCompleted >= index + 1
                : false;
              return (
                <li key={String(row.id)} className="flex items-center gap-2 text-[13px]">
                  <span
                    className={
                      done
                        ? "flex size-6 items-center justify-center rounded-full bg-success/15 text-xs text-success"
                        : "flex size-6 items-center justify-center rounded-full bg-surface-hover text-xs text-muted-foreground"
                    }
                    aria-hidden="true"
                  >
                    {done ? "✓" : index + 1}
                  </span>
                  <span className="font-medium">{template?.name ?? "Step"}</span>
                  {template?.description ? (
                    <span className="text-muted-foreground">— {template.description}</span>
                  ) : null}
                </li>
              );
            })}
          </ol>
        )}
      </section>

      <article className="prose-dense flex flex-col gap-4">
        <h2 className="text-lg font-medium tracking-[-0.01em]">About the project</h2>
        <div className="[&_h2]:text-base [&_h2]:font-medium [&_li]:marker:text-muted-foreground">
          <ReactMarkdown remarkPlugins={[remarkGfm]}>
            {String(opportunity.description_md ?? "")}
          </ReactMarkdown>
        </div>
        {opportunity.requirements_md ? (
          <>
            <h2 className="mt-2 text-lg font-medium tracking-[-0.01em]">Requirements</h2>
            <div className="[&_h2]:text-base [&_h2]:font-medium [&_li]:marker:text-muted-foreground">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {String(opportunity.requirements_md)}
              </ReactMarkdown>
            </div>
          </>
        ) : null}
      </article>

      {similar.length > 0 ? (
        <section aria-label="Similar opportunities" className="flex flex-col gap-3">
          <h2 className="text-lg font-medium tracking-[-0.01em]">Similar opportunities</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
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
