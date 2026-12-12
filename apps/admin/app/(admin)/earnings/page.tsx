import { EmptyState } from "@/components/ui/primitives";
import { buttonClass } from "@/components/ui/button";
import { AdminListGrid } from "@/components/lists/admin-list-grid";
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
      <header className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Earnings ledger</h1>
          <p className="admin-page-description">
            Console-only records. Users never see these figures.
          </p>
        </div>
        {items.length > 0 || status !== "all" || page > 1 ? (
          <AddEarningsForm />
        ) : null}
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Totals</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <p className="text-sm text-muted-foreground">Recorded USD</p>
            <p className="text-xl font-medium tabular-nums">
              {formatMoney(totals.recordedUsd, "USD")}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Paid USD</p>
            <p className="text-xl font-medium tabular-nums">
              {formatMoney(totals.paidUsd, "USD")}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Recorded INR</p>
            <p className="text-xl font-medium tabular-nums">
              {formatMoney(totals.recordedInr, "INR")}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Paid INR</p>
            <p className="text-xl font-medium tabular-nums">
              {formatMoney(totals.paidInr, "INR")}
            </p>
          </div>
        </CardContent>
      </Card>

      <section aria-label="Records" className="flex flex-col gap-3">
        <StatusFilters
          path="/earnings"
          current={status}
          options={["all", "recorded", "paid"]}
        />

        {items.length === 0 ? (
          <EmptyState
            title="No earnings records"
            action={
              status === "all" && page === 1 ? (
                <AddEarningsForm />
              ) : (
                <Link
                  href="/earnings"
                  className={buttonClass("secondary", "sm")}
                >
                  View all earnings
                </Link>
              )
            }
          />
        ) : (
          <AdminListGrid
            label="Earnings records"
            total={total}
            rows={items.map((record) => ({
              id: record.id,
              cells: {
                User: (
                  <div className="font-medium">
                    <Link
                      href={`/users/${record.user_id}`}
                      className="underline-offset-4 hover:underline"
                    >
                      {record.user_name || record.user_id.slice(0, 8) + "…"}
                    </Link>
                  </div>
                ),
                Amount: (
                  <div className="tabular-nums">
                    {formatMoney(
                      record.amount,
                      record.currency as "USD" | "INR",
                    )}
                  </div>
                ),
                Kind: (
                  <div className="text-muted-foreground">
                    {record.kind.replace("_", " ")}
                  </div>
                ),
                Description: (
                  <div className="max-w-56 text-muted-foreground">
                    {record.description}
                  </div>
                ),
                Effective: (
                  <div className="text-muted-foreground">
                    {formatShortDate(record.effective_date)}
                  </div>
                ),
                Status: (
                  <Badge
                    tone={record.status === "paid" ? "success" : "warning"}
                  >
                    {record.status}
                  </Badge>
                ),
                Actions: (
                  <>
                    {record.status === "recorded" ? (
                      <MarkPaidButton recordId={record.id} />
                    ) : null}
                  </>
                ),
              },
            }))}
          />
        )}
      </section>
      <ListPagination
        path="/earnings"
        page={page}
        total={total}
        params={{ status }}
      />
    </div>
  );
}
