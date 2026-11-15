import Link from "next/link";
import { formatMoney } from "@repo/experts-shared/format";
import { getOverviewStats, listRecentAudit } from "@/services/overview.service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatRelativeTime } from "@repo/experts-shared/format";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [stats, recent] = await Promise.all([getOverviewStats(), listRecentAudit(6)]);

  const kpis = [
    { label: "Users", value: String(stats.usersTotal), hint: `${stats.usersBanned} banned`, href: "/users" },
    {
      label: "Live opportunities",
      value: String(stats.opportunitiesPublished),
      hint: `${stats.opportunitiesDraft} draft · ${stats.opportunitiesClosed} closed`,
      href: "/opportunities",
    },
    {
      label: "Applications",
      value: String(stats.applicationsSubmitted + stats.applicationsInReview),
      hint: `${stats.applicationsInProgress} in progress · ${stats.applicationsAccepted} accepted · ${stats.applicationsRejected} rejected`,
      href: "/applications",
    },
    {
      label: "Deletion requests",
      value: String(stats.deletionRequestsPending),
      hint: "pending review",
      href: "/deletions",
    },
  ];

  return (
    <div className="flex flex-col gap-6 px-5 py-6 sm:px-8">
      <header>
        <h1 className="text-2xl font-medium tracking-[-0.02em]">Overview</h1>
        <p className="text-sm text-muted-foreground">Everything happening across Dusker Experts.</p>
      </header>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <Link
            key={kpi.label}
            href={kpi.href}
            className="flex flex-col gap-1 rounded-panel border border-border bg-surface-raised px-4 py-4 transition-colors hover:border-border-strong"
          >
            <p className="text-[13px] text-muted-foreground">{kpi.label}</p>
            <p className="text-3xl font-medium tabular-nums tracking-[-0.02em]">{kpi.value}</p>
            <p className="text-xs text-subtle-foreground">{kpi.hint}</p>
          </Link>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Earnings ledger</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <p className="text-[13px] text-muted-foreground">Recorded (USD)</p>
            <p className="text-xl font-medium tabular-nums">{formatMoney(stats.earningsRecorded, "USD")}</p>
          </div>
          <div>
            <p className="text-[13px] text-muted-foreground">Paid (USD)</p>
            <p className="text-xl font-medium tabular-nums">{formatMoney(stats.earningsPaid, "USD")}</p>
          </div>
          <div>
            <p className="text-[13px] text-muted-foreground">Recorded (INR)</p>
            <p className="text-xl font-medium tabular-nums">{formatMoney(stats.earningsRecorded, "INR")}</p>
          </div>
          <div>
            <p className="text-[13px] text-muted-foreground">Paid (INR)</p>
            <p className="text-xl font-medium tabular-nums">{formatMoney(stats.earningsPaid, "INR")}</p>
          </div>
          <p className="col-span-2 text-xs text-subtle-foreground sm:col-span-4">
            Users never see earnings figures; the ledger is console-only.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent admin activity</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          {recent.length === 0 ? (
            <p className="text-[13px] text-muted-foreground">No activity yet.</p>
          ) : (
            recent.map((entry) => (
              <div key={entry.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2 last:border-0 last:pb-0">
                <div className="flex items-center gap-2">
                  <Badge tone="neutral">{entry.action}</Badge>
                  <span className="text-[13px] text-muted-foreground">
                    {entry.target_type}
                    {entry.target_id ? ` · ${entry.target_id.slice(0, 8)}…` : ""}
                  </span>
                </div>
                <span className="text-xs text-subtle-foreground">
                  {formatRelativeTime(entry.created_at)}
                </span>
              </div>
            ))
          )}
          <Link href="/audit" className="mt-1 text-[13px] underline-offset-2 hover:underline">
            View full audit log →
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
