import { formatMoney, formatShortDate } from "@repo/experts-shared/format";
import { listReferrals } from "@/services/referrals.service";
import { Badge } from "@/components/ui/badge";
import { AddReferralForm } from "@/components/referrals/add-referral-form";
import { ReferralStatusButtons } from "@/components/referrals/status-buttons";

export const dynamic = "force-dynamic";

const TONES: Record<string, "neutral" | "success" | "warning" | "destructive"> = {
  pending: "warning",
  completed: "success",
  rejected: "destructive",
};

export default async function ReferralsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const params = await searchParams;
  const status = params.status ?? "all";
  const { items } = await listReferrals({ status, page: 1 });

  return (
    <div className="flex flex-col gap-6 px-5 py-6 sm:px-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-medium tracking-[-0.02em]">Referrals</h1>
          <p className="text-sm text-muted-foreground">
            Manual ledger — admins record and settle referral bonuses.
          </p>
        </div>
        <AddReferralForm />
      </header>

      <nav aria-label="Status filter" className="flex gap-1">
        {["all", "pending", "completed", "rejected"].map((filter) => (
          <a
            key={filter}
            href={`/referrals?status=${filter}`}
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
          No referral records.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-panel border border-border bg-surface-raised">
          <table className="w-full text-left text-sm">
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
                  <td className="px-4 py-3 font-medium">{record.referrer_name || record.referrer_id.slice(0, 8) + "…"}</td>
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
    </div>
  );
}
