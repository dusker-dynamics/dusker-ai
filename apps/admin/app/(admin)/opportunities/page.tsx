import { EmptyState } from "@/components/ui/primitives";
import { AdminListGrid } from "@/components/lists/admin-list-grid";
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
  const status = STATUS_FILTERS.includes(
    params.status as (typeof STATUS_FILTERS)[number],
  )
    ? (params.status ?? "all")
    : "all";
  const page = parsePage(params.page);
  const { items, total } = await listOpportunities({ status, page });

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Opportunities</h1>
          <p className="admin-page-description">
            Manage listings, eligibility, and application steps. {total}{" "}
            {status === "all" ? "total" : status}.
          </p>
        </div>
        <Link
          href="/opportunities/new"
          className={buttonClass("primary", "sm")}
        >
          New opportunity
        </Link>
      </header>

      <StatusFilters
        path="/opportunities"
        current={status}
        options={STATUS_FILTERS}
      />

      {items.length === 0 ? (
        <EmptyState
          title="No opportunities with this status"
          action={
            <Link
              href={
                status === "all" && page === 1
                  ? "/opportunities/new"
                  : "/opportunities"
              }
              className={buttonClass("secondary", "sm")}
            >
              {status === "all" && page === 1
                ? "New opportunity"
                : "View all opportunities"}
            </Link>
          }
        />
      ) : (
        <AdminListGrid
          label="Opportunities table"
          total={total}
          rows={items.map((row) => ({
            id: row.id,
            cells: {
              Title: (
                <div className="min-w-48 max-w-80 font-medium">
                  <RecordLink href={`/opportunities/${row.id}`}>
                    {row.title}
                  </RecordLink>
                </div>
              ),
              Type: (
                <div className="text-muted-foreground">
                  {row.type.replace("_", " ")}
                </div>
              ),
              Pay: (
                <div className="tabular-nums">
                  {formatPay(
                    row.pay_min,
                    row.pay_max,
                    row.currency as "USD" | "INR",
                    row.pay_unit as "hour" | "task" | "year",
                  )}
                </div>
              ),
              Status: (
                <Badge tone={TONES[row.status] ?? "neutral"}>
                  {row.status}
                </Badge>
              ),
              Steps: <div className="tabular-nums">{row.steps_count}</div>,
              Applications: (
                <div className="tabular-nums">{row.applications_count}</div>
              ),
              Created: (
                <div className="text-muted-foreground">
                  {formatShortDate(row.created_at)}
                </div>
              ),
              Actions: (
                <RecordLink
                  href={`/opportunities/${row.id}`}
                  className="text-sm underline-offset-2 hover:underline"
                >
                  Manage
                </RecordLink>
              ),
            },
          }))}
        />
      )}

      <ListPagination
        path="/opportunities"
        page={page}
        total={total}
        params={{ status }}
      />
    </div>
  );
}
