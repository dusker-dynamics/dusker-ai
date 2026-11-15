import Link from "next/link";
import { formatPay, formatShortDate } from "@repo/experts-shared/format";
import { listOpportunities } from "@/services/opportunities.service";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";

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
  const page = Math.max(1, Number(params.page ?? "1") || 1);
  const { items, total } = await listOpportunities({ status, page });

  return (
    <div className="flex flex-col gap-6 px-5 py-6 sm:px-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-medium tracking-[-0.02em]">Opportunities</h1>
          <p className="text-sm text-muted-foreground">{total} total</p>
        </div>
        <Link href="/opportunities/new" className={buttonClass("primary", "sm")}>
          New opportunity
        </Link>
      </header>

      <nav aria-label="Status filter" className="flex gap-1">
        {STATUS_FILTERS.map((filter) => (
          <Link
            key={filter}
            href={`/opportunities?status=${filter}`}
            className={
              filter === status
                ? "rounded-full border border-border-strong bg-surface-hover px-3 py-1.5 text-[13px] font-medium"
                : "rounded-full border border-border px-3 py-1.5 text-[13px] text-muted-foreground hover:bg-surface-hover"
            }
          >
            {filter}
          </Link>
        ))}
      </nav>

      {items.length === 0 ? (
        <p className="rounded-panel border border-border bg-surface-raised px-4 py-8 text-center text-sm text-muted-foreground">
          No opportunities with this status yet.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-panel border border-border bg-surface-raised">
          <table className="w-full text-left text-sm">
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
                  <td className="max-w-64 truncate px-4 py-3 font-medium">{row.title}</td>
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
                    <Link
                      href={`/opportunities/${row.id}`}
                      className="text-[13px] underline-offset-2 hover:underline"
                    >
                      Open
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
                href={`/opportunities?status=${status}&page=${page - 1}`}
                className="rounded-control border border-border px-3 py-1.5 hover:bg-surface-hover"
              >
                Previous
              </Link>
            ) : null}
            {page * 24 < total ? (
              <Link
                href={`/opportunities?status=${status}&page=${page + 1}`}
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
