import { EmptyState } from "@/components/ui/primitives";
import { buttonClass } from "@/components/ui/button";
import { AdminListGrid } from "@/components/lists/admin-list-grid";
import { formatMoney, formatShortDate } from "@repo/experts-shared/format";
import { listReferrals } from "@/services/referrals.service";
import { Badge } from "@/components/ui/badge";
import { AddReferralForm } from "@/components/referrals/add-referral-form";
import { ReferralStatusButtons } from "@/components/referrals/status-buttons";
import { ListPagination, StatusFilters } from "@/components/ui/admin-list";
import Link from "next/link";
import { parsePage } from "@/lib/pagination";

export const dynamic = "force-dynamic";

const TONES: Record<string, "neutral" | "success" | "warning" | "destructive"> =
  {
    pending: "warning",
    completed: "success",
    rejected: "destructive",
  };

export default async function ReferralsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  const params = await searchParams;
  const status = params.status ?? "all";
  const page = parsePage(params.page);
  const { items, total } = await listReferrals({ status, page });

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Referrals</h1>
          <p className="admin-page-description">
            Manual ledger — admins record and settle referral bonuses.
          </p>
        </div>
        {items.length > 0 || status !== "all" || page > 1 ? (
          <AddReferralForm />
        ) : null}
      </header>

      <StatusFilters
        path="/referrals"
        current={status}
        options={["all", "pending", "completed", "rejected"]}
      />

      {items.length === 0 ? (
        <EmptyState
          title="No referral records"
          action={
            status === "all" && page === 1 ? (
              <AddReferralForm />
            ) : (
              <Link
                href="/referrals"
                className={buttonClass("secondary", "sm")}
              >
                View all referrals
              </Link>
            )
          }
        />
      ) : (
        <AdminListGrid
          label="Referrals table"
          total={total}
          rows={items.map((record) => ({
            id: record.id,
            cells: {
              Referrer: (
                <div className="font-medium">
                  <Link
                    href={`/users/${record.referrer_id}`}
                    className="underline-offset-4 hover:underline"
                  >
                    {record.referrer_name ||
                      record.referrer_id.slice(0, 8) + "…"}
                  </Link>
                </div>
              ),
              Referred: (
                <>
                  {record.referred_name}
                  <span className="block text-xs text-subtle-foreground">
                    {record.referred_email}
                  </span>
                </>
              ),
              Bonus: (
                <div className="tabular-nums">
                  {record.bonus_amount > 0
                    ? formatMoney(
                        record.bonus_amount,
                        record.currency as "USD" | "INR",
                      )
                    : "—"}
                </div>
              ),
              Status: (
                <Badge tone={TONES[record.status] ?? "neutral"}>
                  {record.status}
                </Badge>
              ),
              Added: (
                <div className="text-muted-foreground">
                  {formatShortDate(record.created_at)}
                </div>
              ),
              Actions: (
                <ReferralStatusButtons
                  recordId={record.id}
                  status={record.status}
                />
              ),
            },
          }))}
        />
      )}
      <ListPagination
        path="/referrals"
        page={page}
        total={total}
        params={{ status }}
      />
    </div>
  );
}
