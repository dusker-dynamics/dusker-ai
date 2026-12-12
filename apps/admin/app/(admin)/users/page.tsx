import { AdminListGrid } from "@/components/lists/admin-list-grid";
import Link from "next/link";
import { formatShortDate } from "@repo/experts-shared/format";
import { listUsers } from "@/services/users.service";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/inputs";
import { ListPagination } from "@/components/ui/admin-list";
import { EmptyState } from "@/components/ui/primitives";
import { RecordLink } from "@/components/ui/record-link";
import { parsePage } from "@/lib/pagination";

export const dynamic = "force-dynamic";

const TONES: Record<string, "neutral" | "success" | "destructive"> = {
  active: "success",
  banned: "destructive",
};

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const params = await searchParams;
  const status = params.status ?? "all";
  const page = parsePage(params.page);
  const search = params.q?.trim() ?? "";

  const { items, total } = await listUsers({ search, status, page });

  return (
    <div className="admin-page">
      <header className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Users</h1>
          <p className="admin-page-description">
            Find expert profiles, review activity, and manage account access.{" "}
            {total} accounts.
          </p>
        </div>
      </header>

      <form method="get" className="admin-toolbar">
        <div className="w-full max-w-xs">
          <label htmlFor="q" className="mb-2 block text-sm font-medium">
            Search
          </label>
          <Input
            id="q"
            name="q"
            defaultValue={search}
            placeholder="Name, email or phone"
            className="max-w-none"
          />
        </div>
        <div>
          <label htmlFor="status" className="mb-2 block text-sm font-medium">
            Status
          </label>
          <Select id="status" name="status" defaultValue={status}>
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="banned">Banned</option>
          </Select>
        </div>
        <button type="submit" className={buttonClass("secondary", "sm")}>
          Search
        </button>
        {search || status !== "all" ? (
          <Link href="/users" className={buttonClass("ghost", "sm")}>
            Clear filters
          </Link>
        ) : null}
      </form>

      {items.length === 0 ? (
        <EmptyState
          title="No users match"
          description="Try a different name, email, phone number, or account status."
          action={
            <Link href="/users" className={buttonClass("secondary", "sm")}>
              Clear filters
            </Link>
          }
        />
      ) : (
        <AdminListGrid
          label="Users table"
          total={total}
          rows={items.map((user) => ({
            id: user.id,
            cells: {
              Name: (
                <div className="font-medium">
                  <RecordLink href={`/users/${user.id}`}>
                    {user.full_name || "Unnamed user"}
                  </RecordLink>
                  {user.role === "admin" ? (
                    <Badge tone="info">admin</Badge>
                  ) : null}
                </div>
              ),
              Email: (
                <div className="text-muted-foreground">{user.email || "—"}</div>
              ),
              Phone: (
                <div className="text-muted-foreground">
                  {user.phone || "—"}
                  {user.phone_verified_at ? " ✓" : ""}
                </div>
              ),
              Applications: (
                <div className="tabular-nums">{user.applications_count}</div>
              ),
              Status: (
                <Badge tone={TONES[user.status] ?? "neutral"}>
                  {user.status}
                </Badge>
              ),
              Joined: (
                <div className="text-muted-foreground">
                  {formatShortDate(user.created_at)}
                </div>
              ),
              Actions: (
                <RecordLink
                  href={`/users/${user.id}`}
                  className="text-sm underline-offset-2 hover:underline"
                >
                  View user
                </RecordLink>
              ),
            },
          }))}
        />
      )}

      <ListPagination
        path="/users"
        page={page}
        total={total}
        params={{ q: search, status }}
      />
    </div>
  );
}
