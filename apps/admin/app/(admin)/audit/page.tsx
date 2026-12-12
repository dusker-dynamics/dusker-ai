import { EmptyState } from "@/components/ui/primitives";
import { buttonClass } from "@/components/ui/button";
import Link from "next/link";
import { AdminListGrid } from "@/components/lists/admin-list-grid";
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
        <p className="admin-page-description">
          An accountable history of admin changes. {total} recorded actions.
        </p>
      </header>

      {items.length === 0 ? (
        <EmptyState
          title="No admin actions on this page"
          action={
            <Link
              href={page > 1 ? "/audit" : "/"}
              className={buttonClass("secondary", "sm")}
            >
              {page > 1 ? "First page" : "Back to overview"}
            </Link>
          }
        />
      ) : (
        <AdminListGrid
          label="Audit entries"
          total={total}
          rows={items.map((entry) => ({
            id: entry.id,
            cells: {
              When: (
                <div className="whitespace-nowrap text-muted-foreground">
                  {formatRelativeTime(entry.created_at)}
                </div>
              ),
              Admin: (
                <div className="font-medium">
                  {"adminName" in entry ? String(entry.adminName) : "System"}
                </div>
              ),
              Action: <Badge tone="neutral">{entry.action}</Badge>,
              Target: (
                <div className="text-muted-foreground">
                  {labelFor(entry.target_type)}
                  {entry.target_id ? (
                    <span className="block text-xs text-subtle-foreground">
                      {entry.target_id.slice(0, 8)}…
                    </span>
                  ) : null}
                </div>
              ),
              Details: (
                <div className="max-w-72 text-xs break-words text-subtle-foreground">
                  {Object.keys(entry.details ?? {}).length > 0 ? (
                    <details>
                      <summary className="cursor-pointer text-sm text-foreground">
                        View details
                      </summary>
                      <pre className="mt-2 max-w-72 overflow-x-auto rounded-control bg-surface p-3 text-xs leading-5">
                        {JSON.stringify(entry.details, null, 2)}
                      </pre>
                    </details>
                  ) : (
                    "—"
                  )}
                </div>
              ),
            },
          }))}
        />
      )}

      <ListPagination path="/audit" page={page} total={total} />
    </div>
  );
}
