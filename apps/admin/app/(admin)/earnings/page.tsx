import { formatMoney, formatShortDate } from "@repo/experts-shared/format";
import { earningsTotals, listEarnings } from "@/services/earnings.service";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AddEarningsForm } from "@/components/earnings/add-earnings-form";
import { MarkPaidButton } from "@/components/earnings/mark-paid-button";

export const dynamic = "force-dynamic";

export default async function EarningsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const params = await searchParams;
  const status = params.status ?? "all";
  const [{ items }, totals] = await Promise.all([
    listEarnings({ status, page: 1 }),
    earningsTotals(),
  ]);

  return (
    <div className="flex flex-col gap-6 px-5 py-6 sm:px-8">
      <header>
        <h1 className="text-2xl font-medium tracking-[-0.02em]">Earnings ledger</h1>
        <p className="text-sm text-muted-foreground">
          Console-only records. Users never see these figures.
        </p>
      </header>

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

      <AddEarningsForm />

      <section aria-label="Records" className="flex flex-col gap-3">
        <nav aria-label="Status filter" className="flex gap-1">
          {["all", "recorded", "paid"].map((filter) => (
            <a
              key={filter}
              href={`/earnings?status=${filter}`}
              className={
                filter === status
                  ? "rounded-full border border-border-strong bg-surface-hover px-3 py-1.5 text-[13px] font-medium"
                  : "rounded-full border border-border px-3 py-1.5 text-[13px] text-muted-foreground hover:bg-surface-hover"
              }
            >
              {filter}
            </a>
          ))}
        </nav>

        {items.length === 0 ? (
          <p className="rounded-panel border border-border bg-surface-raised px-4 py-8 text-center text-sm text-muted-foreground">
            No earnings records yet.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-panel border border-border bg-surface-raised">
            <table className="w-full text-left text-sm">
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
                    <td className="px-4 py-3 font-medium">{record.user_name || record.user_id.slice(0, 8) + "…"}</td>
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
    </div>
  );
}
