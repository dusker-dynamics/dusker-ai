import Link from "next/link";
import { formatPay, formatRelativeTime } from "@repo/experts-shared/format";
import { computeBadges, listOpportunities } from "@/services/explore.service";
import { getCurrentProfile } from "@/services/auth.service";
import { Badge, EmptyState } from "@/components/ui/primitives";
import { buttonClass } from "@/components/ui/button";
import { FilterBar } from "@/components/explore/filter-bar";
import { SaveButton } from "@/components/explore/save-button";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 24;

export default async function ExplorePage({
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
    domain: params.domain ?? null,
    workArrangement: params.location ?? null,
    eligibleOnly: params.eligible === "1",
    stepsRemaining: params.remaining === "1",
    sort: (params.sort as "recent" | "pay_desc") ?? "recent",
    page: Math.max(1, Number(params.page ?? "1") || 1),
  };

  const { items, total, page } = await listOpportunities(filters);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-5 py-8 sm:px-8">
      <header className="flex flex-col gap-1">
        <h1 className="text-2xl font-medium tracking-[-0.02em]">Explore opportunities</h1>
        <p className="text-sm text-muted-foreground">
          Project-based and one-time work, matched to your reusable profile.
        </p>
      </header>

      <FilterBar current={params} />

      {items.length === 0 ? (
        <EmptyState
          title={total === 0 ? "No open opportunities" : "No matches for these filters"}
          description={
            total === 0
              ? "New projects are added regularly — check back soon."
              : "Try clearing a filter or two."
          }
          action={
            <Link href="/explore" className={buttonClass("secondary", "sm")}>
              Clear filters
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => {
            const badges = computeBadges(item);
            const done = item.steps_total > 0 && item.steps_completed >= item.steps_total;
            return (
              <article
                key={item.id}
                className="flex flex-col gap-3 rounded-panel border border-border bg-surface-raised px-4 py-4 transition-colors hover:border-border-strong"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      href={`/jobs/${item.slug}`}
                      className="line-clamp-2 text-sm font-medium underline-offset-2 hover:underline"
                    >
                      {item.title}
                    </Link>
                    <p className="mt-1 text-[13px] text-muted-foreground">
                      {formatPay(
                        item.pay_min,
                        item.pay_max,
                        item.currency as "USD" | "INR",
                        item.pay_unit as "hour" | "task" | "year",
                      )}
                    </p>
                    <p className="text-xs text-subtle-foreground">
                      {item.contract_label} · {item.location_label}
                    </p>
                  </div>
                  <SaveButton opportunityId={item.id} initialSaved={item.is_saved} signedIn={Boolean(profile)} />
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {badges.includes("new") ? <Badge tone="info">New</Badge> : null}
                  {done ? <Badge tone="success">1-click apply</Badge> : null}
                  {item.steps_total > 0 ? (
                    <Badge tone="neutral">
                      {item.steps_completed}/{item.steps_total} steps
                    </Badge>
                  ) : null}
                  {item.country_gating.length > 0 ? (
                    <Badge tone="warning">region-restricted</Badge>
                  ) : null}
                </div>

                <div className="mt-auto flex items-center justify-between pt-1">
                  <span className="text-xs text-subtle-foreground">
                    {item.published_at
                      ? `Opened ${formatRelativeTime(item.published_at)}`
                      : "Just opened"}
                  </span>
                  <Link
                    href={done ? `/apply/${item.id}` : `/jobs/${item.slug}`}
                    className={done ? buttonClass("primary", "sm") : buttonClass("secondary", "sm")}
                  >
                    {done ? "Apply in 1 click" : "View"}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {total > PAGE_SIZE ? (
        <div className="flex items-center justify-between text-[13px] text-muted-foreground">
          <span>
            Page {page} — {items.length} of {total} shown
          </span>
          <div className="flex gap-2">
            {page > 1 ? (
              <Link
                href={`/explore?${buildQuery(params, page - 1)}`}
                className="rounded-control border border-border px-3 py-1.5 hover:bg-surface-hover"
              >
                Previous
              </Link>
            ) : null}
            {page * PAGE_SIZE < total ? (
              <Link
                href={`/explore?${buildQuery(params, page + 1)}`}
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

function buildQuery(params: Record<string, string | undefined>, page: number): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value && key !== "page") query.set(key, value);
  }
  query.set("page", String(page));
  return query.toString();
}
