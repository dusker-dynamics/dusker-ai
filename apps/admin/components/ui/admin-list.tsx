import Link from "next/link";
import { buttonClass } from "./button";

export function labelFor(value: string) {
  return value
    .replace(/[_.]/g, " ")
    .replace(/^./, (letter) => letter.toUpperCase());
}

export function StatusFilters({
  path,
  current,
  options,
}: {
  path: string;
  current: string;
  options: readonly string[];
}) {
  return (
    <nav
      aria-label="Filter by status"
      className="flex flex-wrap items-center gap-2 border-b border-border pb-3"
    >
      {options.map((value) => (
        <Link
          key={value}
          href={
            value === "all"
              ? path
              : `${path}?${new URLSearchParams({ status: value })}`
          }
          aria-current={current === value ? "page" : undefined}
          className={buttonClass(
            current === value ? "secondary" : "ghost",
            "sm",
          )}
        >
          {value === "all" ? "All records" : labelFor(value)}
        </Link>
      ))}
    </nav>
  );
}

export function ListPagination({
  path,
  page,
  total,
  pageSize = 24,
  params = {},
}: {
  path: string;
  page: number;
  total: number;
  pageSize?: number;
  params?: Record<string, string | undefined>;
}) {
  if (total <= pageSize && page === 1) return null;
  const url = (next: number) => {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(params))
      if (value && key !== "page") query.set(key, value);
    query.set("page", String(next));
    return `${path}?${query}`;
  };
  return (
    <nav
      aria-label="Pagination"
      className="flex flex-wrap items-center justify-between gap-4 text-sm"
    >
      <p className="text-muted-foreground">
        {total === 0
          ? "No records"
          : `${Math.min((page - 1) * pageSize + 1, total)}–${Math.min(page * pageSize, total)} of ${total} records`}
      </p>
      <div className="flex items-center gap-2">
        {page > 1 ? (
          <Link href={url(page - 1)} className={buttonClass("secondary", "sm")}>
            Previous
          </Link>
        ) : null}
        <span aria-current="page" className="px-2 text-muted-foreground">
          Page {page}
        </span>
        {page * pageSize < total ? (
          <Link href={url(page + 1)} className={buttonClass("secondary", "sm")}>
            Next
          </Link>
        ) : null}
      </div>
    </nav>
  );
}
