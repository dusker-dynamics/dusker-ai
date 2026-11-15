import Link from "next/link";
import { formatShortDate } from "@repo/experts-shared/format";
import { listUsers } from "@/services/users.service";
import { Badge } from "@/components/ui/badge";
import { buttonClass } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/inputs";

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
  const page = Math.max(1, Number(params.page ?? "1") || 1);
  const search = params.q?.trim() ?? "";

  const { items, total } = await listUsers({ search, status, page });

  return (
    <div className="flex flex-col gap-6 px-5 py-6 sm:px-8">
      <header>
        <h1 className="text-2xl font-medium tracking-[-0.02em]">Users</h1>
        <p className="text-sm text-muted-foreground">{total} accounts</p>
      </header>

      <form method="get" className="flex flex-wrap items-end gap-3">
        <div className="w-full max-w-xs">
          <label htmlFor="q" className="mb-1 block text-[13px] font-medium">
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
          <label htmlFor="status" className="mb-1 block text-[13px] font-medium">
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
      </form>

      {items.length === 0 ? (
        <p className="rounded-panel border border-border bg-surface-raised px-4 py-8 text-center text-sm text-muted-foreground">
          No users match.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-panel border border-border bg-surface-raised">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs tracking-wide text-muted-foreground uppercase">
                <th className="px-4 py-2.5 font-medium">Name</th>
                <th className="px-4 py-2.5 font-medium">Email</th>
                <th className="px-4 py-2.5 font-medium">Phone</th>
                <th className="px-4 py-2.5 font-medium">Applications</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="px-4 py-2.5 font-medium">Joined</th>
                <th className="px-4 py-2.5" aria-label="Open" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((user) => (
                <tr key={user.id} className="hover:bg-surface-hover">
                  <td className="px-4 py-3 font-medium">
                    {user.full_name || "—"}
                    {user.role === "admin" ? <Badge tone="info">admin</Badge> : null}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{user.email || "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {user.phone || "—"}
                    {user.phone_verified_at ? " ✓" : ""}
                  </td>
                  <td className="px-4 py-3 tabular-nums">{user.applications_count}</td>
                  <td className="px-4 py-3">
                    <Badge tone={TONES[user.status] ?? "neutral"}>{user.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{formatShortDate(user.created_at)}</td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/users/${user.id}`}
                      className="text-[13px] underline-offset-2 hover:underline"
                    >
                      Open
                    </Link>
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
              <Link
                href={`/users?q=${encodeURIComponent(search)}&status=${status}&page=${page - 1}`}
                className="rounded-control border border-border px-3 py-1.5 hover:bg-surface-hover"
              >
                Previous
              </Link>
            ) : null}
            {page * 24 < total ? (
              <Link
                href={`/users?q=${encodeURIComponent(search)}&status=${status}&page=${page + 1}`}
                className="rounded-control border border-border px-3 py-1.5 hover:bg-surface-hover"
              >
                Next
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
