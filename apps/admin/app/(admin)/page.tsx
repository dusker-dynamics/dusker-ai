import Link from "next/link";
import { formatMoney } from "@repo/experts-shared/format";
import { getOverviewStats, listRecentAudit } from "@/services/overview.service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatRelativeTime } from "@repo/experts-shared/format";
import { earningsTotals } from "@/services/earnings.service";
import { buttonClass } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [stats, recent, totals] = await Promise.all([getOverviewStats(), listRecentAudit(6), earningsTotals()]);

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
    <div className="admin-page">
      <header className="admin-page-header"><div>
        <h1 className="admin-page-title">Overview</h1>
        <p className="admin-page-description">Your recruiting pipeline and operational priorities at a glance.</p></div><Link href="/opportunities/new" className={buttonClass("primary","sm")}>New opportunity</Link>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <Link
            key={kpi.label}
            href={kpi.href}
            className="flex flex-col gap-1 rounded-panel border border-border bg-surface-raised px-4 py-4 transition-colors hover:border-border-strong"
          >
            <p className="text-[13px] text-muted-foreground">{kpi.label}</p>
            <p className="my-1 text-2xl font-medium tabular-nums tracking-tight">{kpi.value}</p>
            <p className="text-xs text-subtle-foreground">{kpi.hint}</p>
          </Link>
        ))}
      </div>

      <section aria-labelledby="attention-heading" className="rounded-panel border border-border bg-surface-raised">
        <h2 id="attention-heading" className="border-b border-border px-4 py-3 text-sm font-medium">Needs attention</h2>
        <div className="divide-y divide-border">
          {[{href:"/applications?status=submitted",label:"Applications awaiting review",count:stats.applicationsSubmitted,action:"Review candidates"},{href:"/deletions",label:"Pending deletion requests",count:stats.deletionRequestsPending,action:"Review requests"},{href:"/opportunities?status=draft",label:"Draft opportunities",count:stats.opportunitiesDraft,action:"Manage drafts"}].map(item => <Link key={item.href} href={item.href} className="flex flex-wrap items-center justify-between gap-4 px-4 py-3 hover:bg-muted/50"><span className="flex items-center gap-3 text-sm"><span className="min-w-8 rounded-control bg-muted px-2 py-1 text-center font-medium tabular-nums">{item.count}</span>{item.label}</span><span className="text-xs text-muted-foreground">{item.action} →</span></Link>)}
        </div>
      </section>
      <div className="grid min-w-0 items-start gap-6 xl:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Earnings ledger</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-[13px] text-muted-foreground">Recorded (USD)</p>
            <p className="text-lg font-medium tabular-nums">{formatMoney(totals.recordedUsd, "USD")}</p>
          </div>
          <div>
            <p className="text-[13px] text-muted-foreground">Paid (USD)</p>
            <p className="text-lg font-medium tabular-nums">{formatMoney(totals.paidUsd, "USD")}</p>
          </div>
          <div>
            <p className="text-[13px] text-muted-foreground">Recorded (INR)</p>
            <p className="text-lg font-medium tabular-nums">{formatMoney(totals.recordedInr, "INR")}</p>
          </div>
          <div>
            <p className="text-[13px] text-muted-foreground">Paid (INR)</p>
            <p className="text-lg font-medium tabular-nums">{formatMoney(totals.paidInr, "INR")}</p>
          </div>
          <p className="col-span-2 text-xs text-subtle-foreground">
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
    </div>
  );
}
