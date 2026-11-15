import { formatRelativeTime } from "@repo/experts-shared/format";
import { listAuditEntries } from "@/services/audit.service";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? "1") || 1);
  const { items, total } = await listAuditEntries(page);

  return (
    <div className="flex flex-col gap-6 px-5 py-6 sm:px-8">
      <header>
        <h1 className="text-2xl font-medium tracking-[-0.02em]">Audit log</h1>
        <p className="text-sm text-muted-foreground">{total} recorded actions</p>
      </header>

      {items.length === 0 ? (
        <p className="rounded-panel border border-border bg-surface-raised px-4 py-8 text-center text-sm text-muted-foreground">
          No admin actions recorded yet.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-panel border border-border bg-surface-raised">
          <table className="w-full text-left text-sm">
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
                    {entry.target_type}
                    {entry.target_id ? (
                      <span className="block text-xs text-subtle-foreground">
                        {entry.target_id.slice(0, 8)}…
                      </span>
                    ) : null}
                  </td>
                  <td className="max-w-72 px-4 py-3 text-xs break-words text-subtle-foreground">
                    {Object.keys(entry.details ?? {}).length > 0
                      ? JSON.stringify(entry.details)
                      : "—"}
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
              <a
                href={`/audit?page=${page - 1}`}
                className="rounded-control border border-border px-3 py-1.5 hover:bg-surface-hover"
              >
                Previous
              </a>
            ) : null}
            {page * 24 < total ? (
              <a
                href={`/audit?page=${page + 1}`}
                className="rounded-control border border-border px-3 py-1.5 hover:bg-surface-hover"
              >
                Next
              </a>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
