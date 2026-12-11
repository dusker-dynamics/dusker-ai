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
  const page = parsePage(params.page);

  const { items, total } = await listApplications({
    status,
    opportunityId: opportunityId || undefined,
    page,
  });

  return (
    <div className="admin-page">
      <header><h1 className="admin-page-title">Applications</h1>
        <p className="admin-page-description">Review candidates and manage hiring decisions. {total} matching applications.</p>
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
        <button
          type="submit"
          className="inline-flex h-11 items-center rounded-control border border-border-strong px-4 text-sm font-medium hover:bg-surface-hover"
        >
          Apply
        </button>
        {status !== "all" || opportunityId ? <Link href="/applications" className={buttonClass("ghost","sm")}>Clear filters</Link> : null}
        {opportunityId ? <Link href={`/opportunities/${opportunityId}`} className="self-center text-sm underline underline-offset-4">View filtered opportunity</Link> : null}
      </form>

      {items.length === 0 ? (
        <p className="rounded-panel border border-border bg-surface-raised px-4 py-8 text-center text-sm text-muted-foreground">
          No applications match.
        </p>
      ) : (
        <>
        <ul aria-label="Applications" className="divide-y divide-border rounded-panel border border-border md:hidden">
          {items.map(application => (
            <li key={application.id} className="grid gap-2 p-4 text-sm">
              <RecordLink href={`/applications/${application.id}`} className="break-words font-medium">{application.user?.full_name || "Unknown candidate"}</RecordLink>
              {application.user?.email && <span className="break-all text-muted-foreground">{application.user.email}</span>}
              <p className="break-words">{application.opportunity?.title ?? "Opportunity unavailable"}</p>
              <div><Badge tone={TONES[application.status] ?? "neutral"}>{labelFor(application.status)}</Badge></div>
              <p className="text-xs text-muted-foreground">Submitted: {application.submitted_at ? formatShortDate(application.submitted_at) : "Not yet"} · Updated: {formatShortDate(application.updated_at)}</p>
            </li>
          ))}
        </ul>
        <div className="admin-table-frame hidden md:block" role="region" aria-label="Applications table" tabIndex={0}>
          <table className="admin-table">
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
                    <RecordLink href={`/applications/${application.id}`} className="font-medium">{application.user?.full_name || "Unknown candidate"}</RecordLink>
                    <span className="block text-xs text-subtle-foreground">
                      {application.user?.email}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {application.opportunity?.title ?? "—"}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={TONES[application.status] ?? "neutral"}>{labelFor(application.status)}</Badge>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {application.submitted_at ? formatShortDate(application.submitted_at) : "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {formatShortDate(application.updated_at)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <RecordLink
                      href={`/applications/${application.id}`}
                      className="text-[13px] underline-offset-2 hover:underline"
                    >
                      Review
                    </RecordLink>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}

      <ListPagination path="/applications" page={page} total={total} params={{status,opportunity:opportunityId}} />
    </div>
  );
}
