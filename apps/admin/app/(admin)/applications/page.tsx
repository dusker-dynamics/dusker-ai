import Link from "next/link";
import { formatShortDate } from "@repo/experts-shared/format";
import { listApplications } from "@/services/applications.service";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/inputs";

export const dynamic = "force-dynamic";

const TONES: Record<string, "neutral" | "success" | "warning" | "destructive" | "info"> = {
  in_progress: "warning",
  submitted: "info",
  in_review: "info",
  accepted: "success",
  rejected: "destructive",
  withdrawn: "neutral",
};

const FILTERS = ["all", "submitted", "in_review", "accepted", "rejected", "in_progress", "withdrawn"];

export default async function ApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; opportunity?: string; page?: string }>;
}) {
  const params = await searchParams;
  const status = params.status ?? "all";
  const opportunityId = params.opportunity ?? "";
  const page = Math.max(1, Number(params.page ?? "1") || 1);

  const { items, total } = await listApplications({
    status,
    opportunityId: opportunityId || undefined,
    page,
  });

  const baseQuery = (nextPage: number) =>
    `/applications?status=${status}&opportunity=${opportunityId}&page=${nextPage}`;

  return (
    <div className="flex flex-col gap-6 px-5 py-6 sm:px-8">
      <header>
        <h1 className="text-2xl font-medium tracking-[-0.02em]">Applications</h1>
        <p className="text-sm text-muted-foreground">{total} in the pipeline</p>
      </header>

      <form method="get" className="flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="status" className="mb-1 block text-[13px] font-medium">
            Status
          </label>
          <Select id="status" name="status" defaultValue={status}>
            {FILTERS.map((filter) => (
              <option key={filter} value={filter}>
                {filter.replace("_", " ")}
              </option>
            ))}
          </Select>
        </div>
        {opportunityId ? (
          <input type="hidden" name="opportunity" value={opportunityId} />
        ) : null}
        <button
          type="submit"
          className="inline-flex h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium hover:bg-surface-hover"
        >
          Apply
        </button>
      </form>

      {items.length === 0 ? (
        <p className="rounded-panel border border-border bg-surface-raised px-4 py-8 text-center text-sm text-muted-foreground">
          No applications match.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-panel border border-border bg-surface-raised">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs tracking-wide text-muted-foreground uppercase">
                <th className="px-4 py-2.5 font-medium">Candidate</th>
                <th className="px-4 py-2.5 font-medium">Opportunity</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 font-medium">Submitted</th>
                <th className="px-4 py-2.5 font-medium">Updated</th>
                <th className="px-4 py-2.5" aria-label="Open" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((application) => (
                <tr key={application.id} className="hover:bg-surface-hover">
                  <td className="px-4 py-3">
                    <span className="font-medium">{application.user?.full_name || "Unknown"}</span>
                    <span className="block text-xs text-subtle-foreground">
                      {application.user?.email}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {application.opportunity?.title ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={TONES[application.status] ?? "neutral"}>{application.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {application.submitted_at ? formatShortDate(application.submitted_at) : "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatShortDate(application.updated_at)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/applications/${application.id}`}
                      className="text-[13px] underline-offset-2 hover:underline"
                    >
                      Review
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {total > items.length ? (
        <div className="flex items-center justify-between text-[13px] text-muted-foreground">
          <span>
            Page {page} — showing {items.length} of {total}
          </span>
          <div className="flex gap-2">
            {page > 1 ? (
              <Link
                href={baseQuery(page - 1)}
                className="rounded-control border border-border px-3 py-1.5 hover:bg-surface-hover"
              >
                Previous
              </Link>
            ) : null}
            {page * 24 < total ? (
              <Link
                href={baseQuery(page + 1)}
                className="rounded-control border border-border px-3 py-1.5 hover:bg-surface-hover"
              >
                Next
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
