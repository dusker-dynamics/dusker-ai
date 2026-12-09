import Link from "next/link";
import { formatPay, formatShortDate } from "@repo/experts-shared/format";
import { listOpportunities } from "@/services/opportunities.service";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { ListPagination, StatusFilters } from "@/components/ui/admin-list";
import { RecordLink } from "@/components/ui/record-link";
import { parsePage } from "@/lib/pagination";

export const dynamic = "force-dynamic";

const STATUS_FILTERS = ["all", "draft", "published", "closed"] as const;

const TONES: Record<string, "neutral" | "success" | "warning" | "info"> = {
  draft: "warning",
  published: "success",
  closed: "neutral",
};

export default async function OpportunitiesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  const params = await searchParams;
  const status = STATUS_FILTERS.includes(params.status as (typeof STATUS_FILTERS)[number])
    ? (params.status ?? "all")
    : "all";
  const page = parsePage(params.page);
  const { items, total } = await listOpportunities({ status, page });

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Opportunities</h1>
          <p className="admin-page-description">Manage listings, eligibility, and application steps. {total} {status === "all" ? "total" : status}.</p>
        </div>
        <Link href="/opportunities/new" className={buttonClass("primary", "sm")}>
          New opportunity
        </Link>
      </header>

      <StatusFilters path="/opportunities" current={status} options={STATUS_FILTERS} />

      {items.length === 0 ? (
        <p className="rounded-panel border border-border bg-surface-raised px-4 py-8 text-center text-sm text-muted-foreground">
          No opportunities with this status yet.
        </p>
      ) : (
        <div className="admin-table-frame" role="region" aria-label="Opportunities table" tabIndex={0}>
          <table className="admin-table">
            <thead>
              <tr className="border-b border-border text-xs tracking-wide text-muted-foreground uppercase">
                <th className="px-4 py-2.5 font-medium">Title</th>
                <th className="px-4 py-2.5 font-medium">Type</th>
                <th className="px-4 py-2.5 font-medium">Pay</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 font-medium">Steps</th>
                <th className="px-4 py-2.5 font-medium">Applications</th>
                <th className="px-4 py-2.5 font-medium">Created</th>
                <th className="px-4 py-2.5" aria-label="Open" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((row) => (
                <tr key={row.id} className="hover:bg-surface-hover">
                  <td className="min-w-48 max-w-80 px-4 py-3 font-medium"><RecordLink href={`/opportunities/${row.id}`}>{row.title}</RecordLink></td>
                  <td className="px-4 py-3 text-muted-foreground">{row.type.replace("_", " ")}</td>
                  <td className="px-4 py-3 tabular-nums">
                    {formatPay(
                      row.pay_min,
                      row.pay_max,
                      row.currency as "USD" | "INR",
                      row.pay_unit as "hour" | "task" | "year",
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={TONES[row.status] ?? "neutral"}>{row.status}</Badge>
                  </td>
                  <td className="px-4 py-3 tabular-nums">{row.steps_count}</td>
                  <td className="px-4 py-3 tabular-nums">{row.applications_count}</td>
                  <td className="px-4 py-3 text-muted-foreground">{formatShortDate(row.created_at)}</td>
                  <td className="px-4 py-3 text-right">
                    <RecordLink
                      href={`/opportunities/${row.id}`}
                      className="text-[13px] underline-offset-2 hover:underline"
                    >
                      Manage
                    </RecordLink>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ListPagination path="/opportunities" page={page} total={total} params={{status}} />
    </div>
  );
}
