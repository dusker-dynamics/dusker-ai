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
    params.eligible === "1" ||
    params.remaining === "1" ||
    (params.tab && params.tab !== "all"),
  );

  return (
    <div className="page-container">
      <header className="flex flex-col gap-2">
        <h1 className="page-heading">Explore opportunities</h1>
        <p className="text-sm leading-6 text-muted-foreground">
          Project-based and one-time work, matched to your reusable profile.
        </p>
      </header>

      <FilterBar current={params} />
      <p aria-live="polite" className="text-sm text-muted-foreground">
        {total} {total === 1 ? "opportunity" : "opportunities"}
        {hasFilters ? " matching your filters" : " available"}
      </p>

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
            <Link href={hasFilters ? "/explore" : "/home"} className={buttonClass("secondary", "sm")}>
              {hasFilters ? "Clear filters" : "Back to workspace"}
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {items.map((item) => {
            const badges = computeBadges(item);
            const done =
              item.steps_total > 0 && item.steps_completed >= item.steps_total;
            return (
              <article
                key={item.id}
                className="flex min-w-0 flex-col gap-4 rounded-panel border border-border bg-surface-raised p-6"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      href={`/jobs/${item.slug}?from=${from}`}
                      className="text-base font-medium leading-6 underline-offset-4 hover:underline"
                    >
                      {item.title}
                    </Link>
                    <p className="mt-2 text-sm font-medium">
                      {formatPay(
                        item.pay_min,
                        item.pay_max,
                        item.currency as "USD" | "INR",
                        item.pay_unit as "hour" | "task" | "year",
                      )}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {item.contract_label} · {item.location_label}
                    </p>
                  </div>
                  <SaveButton
                    opportunityId={item.id}
                    slug={item.slug}
                    initialSaved={item.is_saved}
                    signedIn={Boolean(profile)}
                  />
                </div>

                <div className="flex flex-wrap gap-2">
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
                    <Badge tone="warning">region-restricted</Badge>
                  ) : null}
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
                  <span className="text-xs text-subtle-foreground">
                    {item.published_at
                      ? `Opened ${formatRelativeTime(item.published_at)}`
                      : "Just opened"}
                  </span>
                  <Link
                    href={done ? `/apply/${item.id}` : `/jobs/${item.slug}?from=${from}`}
                    className={
                      done
                        ? buttonClass("primary", "sm")
                        : buttonClass("secondary", "sm")
                    }
                  >
                    {done ? "Continue to application" : "View opportunity"}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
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
