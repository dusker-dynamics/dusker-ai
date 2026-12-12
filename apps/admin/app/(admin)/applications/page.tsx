import { EmptyState } from "@/components/ui/primitives";
import { AdminListGrid } from "@/components/lists/admin-list-grid";
import Link from "next/link";
import { formatShortDate } from "@repo/experts-shared/format";
import { listApplications } from "@/services/applications.service";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/inputs";
import { ListPagination, labelFor } from "@/components/ui/admin-list";
import { RecordLink } from "@/components/ui/record-link";
import { buttonClass } from "@/components/ui/button";
import { parsePage } from "@/lib/pagination";

export const dynamic = "force-dynamic";

const TONES: Record<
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

const FILTERS = [
  "all",
  "submitted",
  "in_review",
  "accepted",
  "rejected",
  "in_progress",
  "withdrawn",
];

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{
    status?: string;
    opportunity?: string;
    page?: string;
  }>;
}) {
  const params = await searchParams;
  const status = params.status ?? "all";
  const opportunityId = params.opportunity ?? "";
  const page = parsePage(params.page);

  const { items, total } = await listApplications({
    status,
    opportunityId: opportunityId || undefined,
    page,
  });

  return (
    <div className="admin-page">
      <header>
        <h1 className="admin-page-title">Applications</h1>
        <p className="admin-page-description">
          Review candidates and manage hiring decisions. {total} matching
          applications.
        </p>
      </header>

      <form method="get" className="admin-toolbar">
        <div>
          <label htmlFor="status" className="mb-2 block text-sm font-medium">
            Status
          </label>
          <Select id="status" name="status" defaultValue={status}>
            {FILTERS.map((filter) => (
              <option key={filter} value={filter}>
                {filter === "all" ? "All statuses" : labelFor(filter)}
              </option>
            ))}
          </Select>
        </div>
        {opportunityId ? (
          <input type="hidden" name="opportunity" value={opportunityId} />
        ) : null}
        <button type="submit" className={buttonClass("secondary", "sm")}>
          Apply
        </button>
        {status !== "all" || opportunityId ? (
          <Link href="/applications" className={buttonClass("ghost", "sm")}>
            Clear filters
          </Link>
        ) : null}
        {opportunityId ? (
          <Link
            href={`/opportunities/${opportunityId}`}
            className="self-center text-sm underline underline-offset-4"
          >
            View filtered opportunity
          </Link>
        ) : null}
      </form>

      {items.length === 0 ? (
        <EmptyState
          title="No applications match"
          action={
            <Link
              href={
                status !== "all" || opportunityId || page > 1
                  ? "/applications"
                  : "/opportunities"
              }
              className={buttonClass("secondary", "sm")}
            >
              {status !== "all" || opportunityId || page > 1
                ? "View all applications"
                : "View opportunities"}
            </Link>
          }
        />
      ) : (
        <>
          <ul
            aria-label="Applications"
            className="divide-y divide-border rounded-panel border border-border md:hidden"
          >
            {items.map((application) => (
              <li key={application.id} className="grid gap-2 p-4 text-sm">
                <RecordLink
                  href={`/applications/${application.id}`}
                  className="break-words font-medium"
                >
                  {application.user?.full_name || "Unknown candidate"}
                </RecordLink>
                {application.user?.email && (
                  <span className="break-all text-muted-foreground">
                    {application.user.email}
                  </span>
                )}
                <p className="break-words">
                  {application.opportunity?.title ?? "Opportunity unavailable"}
                </p>
                <div>
                  <Badge tone={TONES[application.status] ?? "neutral"}>
                    {labelFor(application.status)}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  Submitted:{" "}
                  {application.submitted_at
                    ? formatShortDate(application.submitted_at)
                    : "Not yet"}{" "}
                  · Updated: {formatShortDate(application.updated_at)}
                </p>
              </li>
            ))}
          </ul>
          <div className="hidden min-w-0 md:block">
            <AdminListGrid
              label="Applications table"
              total={total}
              rows={items.map((application) => ({
                id: application.id,
                cells: {
                  Candidate: (
                    <>
                      <RecordLink
                        href={`/applications/${application.id}`}
                        className="font-medium"
                      >
                        {application.user?.full_name || "Unknown candidate"}
                      </RecordLink>
                      <span className="block text-xs text-subtle-foreground">
                        {application.user?.email}
                      </span>
                    </>
                  ),
                  Opportunity: (
                    <div className="text-muted-foreground">
                      {application.opportunity?.title ?? "—"}
                    </div>
                  ),
                  Status: (
                    <Badge tone={TONES[application.status] ?? "neutral"}>
                      {labelFor(application.status)}
                    </Badge>
                  ),
                  Submitted: (
                    <div className="text-muted-foreground">
                      {application.submitted_at
                        ? formatShortDate(application.submitted_at)
                        : "—"}
                    </div>
                  ),
                  Updated: (
                    <div className="text-muted-foreground">
                      {formatShortDate(application.updated_at)}
                    </div>
                  ),
                  Actions: (
                    <RecordLink
                      href={`/applications/${application.id}`}
                      className="text-sm underline-offset-2 hover:underline"
                    >
                      Review
                    </RecordLink>
                  ),
                },
              }))}
            />
          </div>
        </>
      )}

      <ListPagination
        path="/applications"
        page={page}
        total={total}
        params={{ status, opportunity: opportunityId }}
      />
    </div>
  );
}
