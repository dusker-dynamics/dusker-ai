import { formatRelativeTime } from "@repo/experts-shared/format";
import { listAuditEntries } from "@/services/audit.service";
import { Badge } from "@/components/ui/badge";
import { ListPagination, labelFor } from "@/components/ui/admin-list";
import { parsePage } from "@/lib/pagination";

export const dynamic = "force-dynamic";

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const params = await searchParams;
  const page = parsePage(params.page);
  const { items, total } = await listAuditEntries(page);

  return (
    <div className="admin-page">
      <header>
        <h1 className="admin-page-title">Audit log</h1>
        <p className="admin-page-description">An accountable history of admin changes. {total} recorded actions.</p>
      </header>

      {items.length === 0 ? (
        <p className="rounded-panel border border-border bg-surface-raised px-4 py-8 text-center text-sm text-muted-foreground">
          No admin actions recorded yet.
        </p>
      ) : (
        <div className="admin-table-frame" role="region" aria-label="Audit entries" tabIndex={0}>
          <table className="admin-table">
            <thead>
              <tr className="border-b border-border text-xs tracking-wide text-muted-foreground uppercase">
                <th className="px-4 py-2.5 font-medium">When</th>
                <th className="px-4 py-2.5 font-medium">Admin</th>
                <th className="px-4 py-2.5 font-medium">Action</th>
                <th className="px-4 py-2.5 font-medium">Target</th>
                <th className="px-4 py-2.5 font-medium">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((entry) => (
                <tr key={entry.id} className="hover:bg-surface-hover align-top">
                  <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">
                    {formatRelativeTime(entry.created_at)}
                  </td>
                  <td className="px-4 py-3 font-medium">
                    {"adminName" in entry ? String(entry.adminName) : "System"}
                  </td>
                  <td className="px-4 py-3">
                    <Badge tone="neutral">{entry.action}</Badge>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {labelFor(entry.target_type)}
                    {entry.target_id ? (
                      <span className="block text-xs text-subtle-foreground">
                        {entry.target_id.slice(0, 8)}…
                      </span>
                    ) : null}
                  </td>
                  <td className="max-w-72 px-4 py-3 text-xs break-words text-subtle-foreground">
                    {Object.keys(entry.details ?? {}).length > 0 ? <details><summary className="cursor-pointer text-sm text-foreground">View details</summary><pre className="mt-2 max-w-72 overflow-x-auto rounded-control bg-surface p-3 text-xs leading-5">{JSON.stringify(entry.details,null,2)}</pre></details> : "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ListPagination path="/audit" page={page} total={total} />
    </div>
  );
}
