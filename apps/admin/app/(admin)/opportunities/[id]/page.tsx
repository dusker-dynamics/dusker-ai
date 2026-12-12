import Link from "next/link";
import { notFound } from "next/navigation";
import { formatShortDate } from "@repo/experts-shared/format";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { getOpportunity } from "@/services/opportunities.service";
import { listApplications } from "@/services/applications.service";
import { OpportunityForm } from "@/components/opportunities/opportunity-form";
import { OpportunityStatusControls } from "@/components/opportunities/status-controls";
import { StepsBuilder } from "@/components/opportunities/steps-builder";
import { BackLink } from "@/components/ui/back-link";
import { DetailTabs } from "@/components/ui/detail-tabs";

export const dynamic = "force-dynamic";

const TONES: Record<string, "neutral" | "success" | "warning"> = {
  draft: "warning",
  published: "success",
  closed: "neutral",
};

export default async function OpportunityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getOpportunity(id);
  if (!data) notFound();

  const { opportunity, steps, templates } = data;
  const applications = await listApplications({ opportunityId: id, page: 1 });

  return (
    <div className="admin-page">
      <BackLink fallback="/opportunities" label="Back to opportunities" />
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 break-words">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="admin-page-title">{opportunity.title}</h1>
            <Badge tone={TONES[opportunity.status] ?? "neutral"}>
              {opportunity.status}
            </Badge>
          </div>
          <p className="admin-page-description">
            /jobs/{opportunity.slug} · created{" "}
            {formatShortDate(opportunity.created_at)}
          </p>
        </div>
        <OpportunityStatusControls
          id={opportunity.id}
          status={opportunity.status}
        />
      </header>

      <DetailTabs
        sections={[
          {
            value: "details",
            label: "Listing details",
            content: (
              <OpportunityForm
                defaults={{
                  id: opportunity.id,
                  title: opportunity.title,
                  slug: opportunity.slug,
                  type: opportunity.type,
                  currency: opportunity.currency,
                  payMin: opportunity.pay_min,
                  payMax: opportunity.pay_max,
                  payUnit: opportunity.pay_unit,
                  contractLabel: opportunity.contract_label,
                  locationLabel: opportunity.location_label,
                  countryGating: opportunity.country_gating,
                  descriptionMd: opportunity.description_md,
                  requirementsMd: opportunity.requirements_md,
                }}
              />
            ),
          },
          {
            value: "steps",
            label: `Application steps (${steps.length})`,
            content: (
              <StepsBuilder
                opportunityId={opportunity.id}
                status={opportunity.status}
                steps={steps}
                templates={templates}
              />
            ),
          },
          {
            value: "applications",
            label: `Applications (${applications.total})`,
            content: (
              <section
                aria-label="Applications"
                className="flex flex-col gap-3"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-medium tracking-[-0.01em]">
                    Applications ({applications.total})
                  </h2>
                  <Link
                    href={`/applications?opportunity=${opportunity.id}`}
                    className={buttonClass("secondary", "sm")}
                  >
                    Review all
                  </Link>
                </div>
                {applications.items.length === 0 ? (
                  <p className="rounded-panel border border-border bg-surface-raised px-4 py-6 text-center text-sm text-muted-foreground">
                    No applications yet.
                  </p>
                ) : (
                  <div className="flex flex-col divide-y divide-border rounded-panel border border-border bg-surface-raised">
                    {applications.items.slice(0, 5).map((application) => (
                      <Link
                        key={application.id}
                        href={`/applications/${application.id}`}
                        className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 hover:bg-surface-hover"
                      >
                        <span className="text-sm font-medium">
                          {application.user?.full_name || "Unknown"}
                        </span>
                        <span className="flex items-center gap-3 text-xs text-subtle-foreground">
                          {application.submitted_at
                            ? `Submitted ${formatShortDate(application.submitted_at)}`
                            : "In progress"}
                          <Badge tone="neutral">{application.status}</Badge>
                        </span>
                      </Link>
                    ))}
                  </div>
                )}
              </section>
            ),
          },
        ]}
      />
    </div>
  );
}
