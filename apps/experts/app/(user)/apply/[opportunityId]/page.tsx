import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ApplyWizard } from "@/components/apply/apply-wizard";
import { getCurrentProfile } from "@/services/auth.service";
import {
  getOpportunitySteps,
  getApplicationForOpportunity,
} from "@/services/applications.service";
import { getOpportunityById } from "@/services/explore.service";
import { getProfileBundle } from "@/services/profile.service";
import { Badge, Card } from "@/components/ui/primitives";
import { buttonClass } from "@/components/ui/button";
import { StartApplication } from "@/components/apply/start-application";

export const dynamic = "force-dynamic";

export default async function ApplyPage({
  params,
}: {
  params: Promise<{ opportunityId: string }>;
}) {
  const { opportunityId } = await params;
  const profile = await getCurrentProfile();
  if (!profile) redirect(`/login?next=/apply/${opportunityId}`);

  const opportunity = await getOpportunityById(opportunityId);
  if (!opportunity) notFound();

  const application = await getApplicationForOpportunity(opportunityId);
  if (application && application.status !== "in_progress") redirect(`/applications/${application.id}`);
  if (!application) {
    const open = opportunity.status === "published";
    return (
      <div className="page-container max-w-2xl">
        <Link href={`/jobs/${opportunity.slug}`} className={buttonClass("ghost", "sm", "self-start")}>Back to opportunity</Link>
        <Card>
          <div className="flex flex-col items-start gap-4 p-5 sm:p-6">
            {!open && <Badge>Closed</Badge>}
            <h1 className="page-heading wrap-anywhere">{String(opportunity.title)}</h1>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {open ? "Start a draft and confirm each step to save your progress. You can come back to submit when you’re ready." : "This opportunity is no longer accepting applications."}
            </p>
            {open ? <StartApplication opportunityId={opportunityId} /> : <Link href="/explore" className={buttonClass()}>Explore opportunities</Link>}
          </div>
        </Card>
      </div>
    );
  }

  const [{ steps, completions }, bundle] = await Promise.all([
    getOpportunitySteps(opportunityId),
    getProfileBundle(),
  ]);

  const resume = (bundle.resumes as Array<Record<string, unknown>>).find(
    (row) => row.is_active === true,
  );
  const location = (bundle.location_details ?? null) as Record<string, unknown> | null;
  const locationSummary = location
    ? [
        `${location.city ?? ""}${location.state ? `, ${location.state}` : ""}${
          location.country ? `, ${location.country}` : ""
        }`,
        location.physical_same
          ? "physically located in the same country"
          : `physically in ${location.physical_country ?? "another country"}`,
      ].join(" · ")
    : "No location details on file — add them in your profile.";

  const availability = (bundle.availability ?? null) as Record<string, unknown> | null;

  return (
    <ApplyWizard
      opportunity={{
        id: String(opportunity.id),
        title: String(opportunity.title),
        slug: String(opportunity.slug),
        currency: String(opportunity.currency),
        pay_min: Number(opportunity.pay_min),
        pay_max: Number(opportunity.pay_max),
        pay_unit: String(opportunity.pay_unit),
        location_label: String(opportunity.location_label ?? ""),
      }}
      applicationId={application.id}
      steps={steps.map((step) => ({
        rowId: String(step.id),
        sort: Number(step.sort),
        step: (step.step as Record<string, unknown> | null)
          ? {
              id: String((step.step as Record<string, unknown>).id ?? ""),
              name: String((step.step as Record<string, unknown>).name ?? "Step"),
              kind: String((step.step as Record<string, unknown>).kind ?? "custom"),
              description: String((step.step as Record<string, unknown>).description ?? ""),
              instructionsMd: String(
                (step.step as Record<string, unknown>).instructions_md ?? "",
              ),
              linkUrl: String((step.step as Record<string, unknown>).link_url ?? ""),
            }
          : null,
        questions: (step.questions as Array<Record<string, unknown>>).map((question) => ({
          id: String(question.id),
          type: String(question.type),
          prompt: String(question.prompt),
          helperText: String(question.helper_text ?? ""),
          options: (question.options as string[]) ?? [],
          maxLength: (question.max_length as number | null) ?? null,
          required: Boolean(question.required),
        })),
      }))}
      completions={Object.fromEntries(
        completions.map((row) => [
          String(row.step_id),
          (row.payload as Record<string, unknown>) ?? {},
        ]),
      )}
      activeResume={
        resume
          ? {
              id: String(resume.id),
              original_name: String(resume.original_name ?? "Resume"),
            }
          : null
      }
      locationSummary={locationSummary}
      timezone={(availability?.timezone as string) ?? null}
      availabilityHours={(availability?.hours_per_week as number) ?? null}
      phoneVerified={Boolean(profile.phone_verified_at)}
      onboardingComplete={Boolean(profile.onboarding_completed_at)}
    />
  );
}
