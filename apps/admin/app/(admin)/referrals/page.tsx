import { formatMoney, formatShortDate } from "@repo/experts-shared/format";
import { listReferrals } from "@/services/referrals.service";
import { Badge } from "@/components/ui/badge";
import { AddReferralForm } from "@/components/referrals/add-referral-form";
import { ReferralStatusButtons } from "@/components/referrals/status-buttons";
import { ListPagination, StatusFilters } from "@/components/ui/admin-list";
import Link from "next/link";
import { parsePage } from "@/lib/pagination";

export const dynamic = "force-dynamic";

const TONES: Record<string, "neutral" | "success" | "warning" | "destructive"> = {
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
        <AddReferralForm />
      </header>

      <StatusFilters path="/referrals" current={status} options={["all","pending","completed","rejected"]} />

      {items.length === 0 ? (
        <p className="rounded-panel border border-border bg-surface-raised px-4 py-8 text-center text-sm text-muted-foreground">
          No referral records.
        </p>
      ) : (
        <div className="admin-table-frame" role="region" aria-label="Referrals table" tabIndex={0}>
          <table className="admin-table">
            <thead>
              <tr className="border-b border-border text-xs tracking-wide text-muted-foreground uppercase">
                <th className="px-4 py-2.5 font-medium">Referrer</th>
                <th className="px-4 py-2.5 font-medium">Referred</th>
                <th className="px-4 py-2.5 font-medium">Bonus</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 font-medium">Added</th>
                <th className="px-4 py-2.5" aria-label="Actions" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((record) => (
                <tr key={record.id} className="hover:bg-surface-hover">
                  <td className="px-4 py-3 font-medium"><Link href={`/users/${record.referrer_id}`} className="underline-offset-4 hover:underline">{record.referrer_name || record.referrer_id.slice(0, 8) + "…"}</Link></td>
                  <td className="px-4 py-3">
                    {record.referred_name}
                    <span className="block text-xs text-subtle-foreground">{record.referred_email}</span>
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    {record.bonus_amount > 0
                      ? formatMoney(record.bonus_amount, record.currency as "USD" | "INR")
                      : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone={TONES[record.status] ?? "neutral"}>{record.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{formatShortDate(record.created_at)}</td>
                  <td className="px-4 py-3 text-right">
                    <ReferralStatusButtons recordId={record.id} status={record.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ListPagination path="/referrals" page={page} total={total} params={{status}} />
    </div>
  );
}
