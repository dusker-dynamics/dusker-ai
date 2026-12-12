import Link from "next/link";
import { formatPay, formatRelativeTime } from "@repo/experts-shared/format";
import { computeBadges, listOpportunities } from "@/services/explore.service";
import { getCurrentProfile } from "@/services/auth.service";
import { Badge, EmptyState } from "@/components/ui/primitives";
import { buttonClass } from "@/components/ui/button";
import { FilterBar } from "@/components/explore/filter-bar";
import { SaveButton } from "@/components/explore/save-button";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/shadcn/pagination";

const PAGE_SIZE = 24;

export default async function MemberExplore({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const params = await searchParams;
  const profile = await getCurrentProfile();

  const filters = {
    tab: (params.tab as "all" | "project_based" | "one_time") ?? "all",
    query: params.q ?? "",
    payMin: params.pay ? Number(params.pay) : null,
    currency: params.currency ?? "USD",
    payUnit: params.unit ?? "hour",
    domain: params.domain ?? null,
    workArrangement: params.location ?? null,
    eligibleOnly: params.eligible === "1",
    stepsRemaining: params.remaining === "1",
    sort: (params.sort as "recent" | "pay_desc") ?? "recent",
    page: Math.max(1, Number(params.page ?? "1") || 1),
  };

  const { items, total, page } = await listOpportunities(filters);
  const from = encodeURIComponent(`/explore?${buildQuery(params, page)}`);
  const hasFilters = Boolean(
    params.q ||
    params.pay ||
    params.domain ||
    params.location ||
    params.sort === "pay_desc" ||
    params.eligible === "1" ||
    params.remaining === "1" ||
    (params.tab && params.tab !== "all"),
  );

  return (
    <div className="page-container gap-4">
      <header className="flex flex-col gap-2">
        <h1 className="page-heading">Explore opportunities</h1>
        <p className="text-sm leading-6 text-muted-foreground">
          Project-based and one-time work, matched to your reusable profile.
        </p>
      </header>

      <div className="flex min-w-0 flex-col gap-2">
        <FilterBar current={params} />
        <p
          aria-live="polite"
          className="text-xs tabular-nums text-muted-foreground"
        >
          {total} {total === 1 ? "opportunity" : "opportunities"}
          {hasFilters ? " matching your filters" : " available"}
        </p>
      </div>

      {items.length === 0 ? (
        <EmptyState
          title={
            hasFilters
              ? "No matches for these filters"
              : "No open opportunities"
          }
          description={
            hasFilters
              ? "Try a different search or clear your filters."
              : "New projects are added regularly — check back soon."
          }
          action={
            <Link
              href={hasFilters ? "/explore" : "/home"}
              className={buttonClass("secondary", "sm")}
            >
              {hasFilters ? "Clear filters" : "Back to workspace"}
            </Link>
          }
        />
      ) : (
        <ul
          aria-label="Available opportunities"
          className="@container divide-y divide-border rounded-panel border border-border bg-surface-raised"
        >
          {items.map((item) => {
            const badges = computeBadges(item);
            const done =
              item.steps_total > 0 && item.steps_completed >= item.steps_total;
            return (
              <li
                key={item.id}
                className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 px-3 py-2.5 sm:px-4 @3xl:grid-cols-[minmax(0,1fr)_fit-content(46%)_auto]"
              >
                <div className="min-w-0">
                  <Link
                    href={`/jobs/${item.slug}?from=${from}`}
                    className="wrap-anywhere text-sm font-semibold leading-5 underline-offset-4 hover:underline"
                  >
                    {item.title}
                  </Link>
                  <p className="mt-0.5 flex flex-wrap items-baseline gap-x-2 text-xs leading-5 text-muted-foreground">
                    <span className="font-medium tabular-nums text-foreground">
                      {formatPay(
                        item.pay_min,
                        item.pay_max,
                        item.currency as "USD" | "INR",
                        item.pay_unit as "hour" | "task" | "year",
                      )}
                    </span>
                    <span className="wrap-anywhere">
                      {item.contract_label} · {item.location_label}
                    </span>
                  </p>
                </div>
                <div className="col-span-full row-start-2 flex flex-wrap items-center gap-x-2 gap-y-1 @3xl:col-span-1 @3xl:row-start-auto">
                  {badges.includes("new") ? (
                    <Badge tone="info">New</Badge>
                  ) : null}
                  {done ? <Badge tone="success">Ready to apply</Badge> : null}
                  {item.steps_total > 0 ? (
                    <Badge tone="neutral">
                      {item.steps_completed}/{item.steps_total} steps
                    </Badge>
                  ) : null}
                  {item.country_gating.length > 0 ? (
                    <Badge tone="warning">Region-restricted</Badge>
                  ) : null}
                  <span className="text-xs text-subtle-foreground">
                    {item.published_at
                      ? `Opened ${formatRelativeTime(item.published_at)}`
                      : "Just opened"}
                  </span>
                  {done && (
                    <Link
                      href={`/apply/${item.id}`}
                      className="text-xs font-medium underline underline-offset-4"
                    >
                      Continue to application
                    </Link>
                  )}
                </div>
                <div className="col-start-2 row-start-1 @3xl:col-start-3">
                  <SaveButton
                    opportunityId={item.id}
                    slug={item.slug}
                    initialSaved={item.is_saved}
                    signedIn={Boolean(profile)}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {total > PAGE_SIZE ? (
        <div className="flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
          <span>
            Showing {(page - 1) * PAGE_SIZE + 1}–
            {Math.min(page * PAGE_SIZE, total)} of {total}
          </span>
          <Pagination className="mx-0 w-auto">
            <PaginationContent>
              {page > 1 ? (
                <PaginationItem>
                  <PaginationPrevious
                    className="min-h-11 px-3 text-sm"
                    href={`/explore?${buildQuery(params, page - 1)}`}
                  />
                </PaginationItem>
              ) : null}
              <PaginationItem>
                <span aria-current="page" className="px-3">
                  Page {page}
                </span>
              </PaginationItem>
              {page * PAGE_SIZE < total ? (
                <PaginationItem>
                  <PaginationNext
                    className="min-h-11 px-3 text-sm"
                    href={`/explore?${buildQuery(params, page + 1)}`}
                  />
                </PaginationItem>
              ) : null}
            </PaginationContent>
          </Pagination>
        </div>
      ) : null}
    </div>
  );
}

function buildQuery(
  params: Record<string, string | undefined>,
  page: number,
): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value && key !== "page") query.set(key, value);
  }
  query.set("page", String(page));
  return query.toString();
}
