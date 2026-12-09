import { formatMoney, formatShortDate } from "@repo/experts-shared/format";
import { earningsTotals, listEarnings } from "@/services/earnings.service";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AddEarningsForm } from "@/components/earnings/add-earnings-form";
import { MarkPaidButton } from "@/components/earnings/mark-paid-button";
import { ListPagination, StatusFilters } from "@/components/ui/admin-list";
import Link from "next/link";
import { parsePage } from "@/lib/pagination";

export const dynamic = "force-dynamic";

export default async function EarningsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  const params = await searchParams;
  const status = params.status ?? "all";
  const page = parsePage(params.page);
  const [{ items, total }, totals] = await Promise.all([
    listEarnings({ status, page }),
    earningsTotals(),
  ]);

  return (
    <div className="admin-page">
      <header className="admin-page-header"><div>
        <h1 className="admin-page-title">Earnings ledger</h1>
        <p className="admin-page-description">
          Console-only records. Users never see these figures.
        </p>
      </div><AddEarningsForm /></header>

      <Card>
        <CardHeader>
          <CardTitle>Totals</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <p className="text-[13px] text-muted-foreground">Recorded USD</p>
            <p className="text-xl font-medium tabular-nums">{formatMoney(totals.recordedUsd, "USD")}</p>
          </div>
          <div>
            <p className="text-[13px] text-muted-foreground">Paid USD</p>
            <p className="text-xl font-medium tabular-nums">{formatMoney(totals.paidUsd, "USD")}</p>
          </div>
          <div>
            <p className="text-[13px] text-muted-foreground">Recorded INR</p>
            <p className="text-xl font-medium tabular-nums">{formatMoney(totals.recordedInr, "INR")}</p>
          </div>
          <div>
            <p className="text-[13px] text-muted-foreground">Paid INR</p>
            <p className="text-xl font-medium tabular-nums">{formatMoney(totals.paidInr, "INR")}</p>
          </div>
        </CardContent>
      </Card>

      <section aria-label="Records" className="flex flex-col gap-3">
        <StatusFilters path="/earnings" current={status} options={["all","recorded","paid"]} />

        {items.length === 0 ? (
          <p className="rounded-panel border border-border bg-surface-raised px-4 py-8 text-center text-sm text-muted-foreground">
            No earnings records yet.
          </p>
        ) : (
          <div className="admin-table-frame" role="region" aria-label="Earnings records" tabIndex={0}>
            <table className="admin-table">
              <thead>
                <tr className="border-b border-border text-xs tracking-wide text-muted-foreground uppercase">
                  <th className="px-4 py-2.5 font-medium">User</th>
                  <th className="px-4 py-2.5 font-medium">Amount</th>
                  <th className="px-4 py-2.5 font-medium">Kind</th>
                  <th className="px-4 py-2.5 font-medium">Description</th>
                  <th className="px-4 py-2.5 font-medium">Effective</th>
                  <th className="px-4 py-2.5 font-medium">Status</th>
                  <th className="px-4 py-2.5" aria-label="Actions" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((record) => (
                  <tr key={record.id} className="hover:bg-surface-hover">
                    <td className="px-4 py-3 font-medium"><Link href={`/users/${record.user_id}`} className="underline-offset-4 hover:underline">{record.user_name || record.user_id.slice(0, 8) + "…"}</Link></td>
                    <td className="px-4 py-3 tabular-nums">
                      {formatMoney(record.amount, record.currency as "USD" | "INR")}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{record.kind.replace("_", " ")}</td>
                    <td className="max-w-56 truncate px-4 py-3 text-muted-foreground">{record.description}</td>
                    <td className="px-4 py-3 text-muted-foreground">{formatShortDate(record.effective_date)}</td>
                    <td className="px-4 py-3">
                      <Badge tone={record.status === "paid" ? "success" : "warning"}>{record.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {record.status === "recorded" ? (
                        <MarkPaidButton recordId={record.id} />
                      ) : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
      <ListPagination path="/earnings" page={page} total={total} params={{status}} />
    </div>
  );
}
