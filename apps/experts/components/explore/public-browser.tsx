import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon, ArrowUpRight01Icon, Location01Icon } from "@hugeicons/core-free-icons";
import { formatPay } from "@repo/experts-shared/format";
import { parsePublicFilters, publicBrowseHref, type PublicSearchParams } from "@/lib/opportunity-filters";
import { listPublicOpportunities, PUBLIC_PAGE_SIZE } from "@/services/public-opportunities.service";
import { Input } from "@/components/ui/shadcn/input";
import { NativeSelect } from "@/components/ui/shadcn/native-select";
import { buttonClass } from "@/components/ui/button";
import { Pagination, PaginationContent, PaginationItem, PaginationPrevious, PaginationNext } from "@/components/ui/shadcn/pagination";

export async function PublicBrowser({ params }: { params: PublicSearchParams }) {
  const filters = parsePublicFilters(params);
  const { configured, items, total, page } = await listPublicOpportunities(filters);
  const filtered = Boolean(filters.query || filters.type || filters.currency);
  return (
    <div>
      <div className="mx-auto flex w-full max-w-[1320px] flex-col px-5 pb-16 sm:px-8 lg:px-10">
        <header className="grid gap-8 py-16 sm:py-20 lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:gap-16 lg:py-24">
          <div><p className="font-mono text-xs text-muted-foreground">Dusker expert network</p>
          <h1 className="mt-5 max-w-[680px] text-balance text-[42px] font-medium leading-[1.08] tracking-[-0.045em] sm:text-[56px]">Work with Dusker.</h1></div>
          <div className="max-w-lg lg:pb-1"><p className="text-base leading-7 text-muted-foreground">Project-based and one-time opportunities.<br />Find a role that fits your expertise.</p><Link href="/signup" className="experts-action mt-8 inline-flex min-h-11 items-center gap-2 rounded-control bg-primary px-5 font-mono text-xs font-medium text-primary-foreground hover:bg-primary-hover">Create a profile <HugeiconsIcon icon={ArrowUpRight01Icon} size={15} aria-hidden="true" /></Link></div>
        </header>

        <section id="opportunities" aria-labelledby="opportunities-heading" className="scroll-mt-24">
          <form action="/#opportunities" method="get" role="search" aria-label="Search opportunities"
            className="mb-10 grid grid-cols-1 items-end gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_190px_150px_auto]">
            <div className="min-w-0">
              <label htmlFor="role-query" className="mb-2 block text-sm font-medium">Role or location</label>
              <div className="relative">
                <HugeiconsIcon icon={Search01Icon} size={18} aria-hidden="true" className="absolute left-3 top-3.5 text-muted-foreground" />
                <Input id="role-query" name="q" type="search" defaultValue={filters.query} placeholder="Search opportunities" maxLength={100} className="h-11 rounded-control pl-10 text-base shadow-none md:text-sm" />
              </div>
            </div>
            <div>
              <label htmlFor="role-type" className="mb-2 block text-sm font-medium">Opportunity type</label>
              <NativeSelect id="role-type" name="tab" defaultValue={filters.type} className="h-11 w-full rounded-control text-sm">
                <option value="">All types</option><option value="project_based">Project-based</option><option value="one_time">One-time</option>
              </NativeSelect>
            </div>
            <div>
              <label htmlFor="role-currency" className="mb-2 block text-sm font-medium">Currency</label>
              <NativeSelect id="role-currency" name="currency" defaultValue={filters.currency} className="h-11 w-full rounded-control text-sm">
                <option value="">All currencies</option><option value="USD">USD</option><option value="INR">INR</option>
              </NativeSelect>
            </div>
            <button type="submit" className={buttonClass("primary", "md", "experts-action h-11 font-mono text-xs")}>Search</button>
          </form>

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 id="opportunities-heading" className="text-sm font-medium">{filtered ? "Search results" : "All opportunities"}
              {configured ? <span className="ml-2 tabular-nums text-muted-foreground">({total})</span> : null}
            </h2>
            {filtered ? <Link href="/#opportunities" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">Clear filters</Link> : <p className="text-xs text-muted-foreground">Latest roles</p>}
          </div>

          {!items.length ? (
            <div className="rounded-panel border border-dashed border-border-strong bg-surface-raised px-5 py-14 text-center">
              <h3 className="text-lg font-medium">{!configured ? "Opportunities are not available yet" : filtered ? "No matching opportunities" : "No open opportunities right now"}</h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">{!configured ? "The platform is being set up. Please check back shortly." : filtered ? "Try another role or location, or clear the filters to see all opportunities." : "Check back for new roles. You can create your profile in the meantime."}</p>
              {configured ? <Link href={filtered ? "/#opportunities" : "/signup"} className={buttonClass("secondary", "md", "mt-5")}>{filtered ? "View all opportunities" : "Create your profile"}</Link> : null}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {items.map((item) => (
                <article key={item.id} className="discovery-card flex min-w-0 flex-col overflow-hidden rounded-panel border border-dashed border-border-strong bg-surface-raised p-5 sm:p-6">
                  <p className="font-mono text-xs text-primary-ink">{item.type === "project_based" ? "Project-based" : "One-time opportunity"}</p>
                  <h3 className="mt-5 break-words text-[22px] font-medium leading-snug tracking-[-0.025em]">{item.title}</h3>
                  <p className="mb-6 mt-3 flex items-start gap-2 font-mono text-xs leading-5 text-muted-foreground"><HugeiconsIcon icon={Location01Icon} size={15} className="mt-0.5 shrink-0" aria-hidden="true" /><span>{item.location_label}{item.country_gating?.length ? ` / ${item.country_gating.join(", ")}` : ""}</span></p>
                  <div className="mt-auto flex flex-wrap items-end justify-between gap-4 border-t border-border pt-4">
                    <div><p className="font-mono text-xs text-muted-foreground">{item.currency} / {item.contract_label}</p><p className="mt-1 text-base font-medium tabular-nums">{formatPay(Number(item.pay_min), Number(item.pay_max), item.currency, item.pay_unit)}</p></div>
                    <Link aria-label={`View ${item.title}`} href={`/jobs/${item.slug}?from=${encodeURIComponent(publicBrowseHref(filters, page))}`} className="group inline-flex min-h-11 items-center gap-2 rounded-control border border-border-strong bg-background/80 px-3 font-mono text-xs font-medium text-primary-ink transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:bg-primary focus-visible:text-primary-foreground motion-reduce:transition-none">View role <HugeiconsIcon icon={ArrowUpRight01Icon} size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transform-none motion-reduce:transition-none" aria-hidden="true" /></Link>
                  </div>
                </article>
              ))}
            </div>
          )}
          {total > PUBLIC_PAGE_SIZE ? <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
            <p>Showing {(page - 1) * PUBLIC_PAGE_SIZE + 1}–{Math.min(page * PUBLIC_PAGE_SIZE, total)} of {total}</p>
            <Pagination className="mx-0 w-auto"><PaginationContent>
              {page > 1 ? <PaginationItem><PaginationPrevious href={publicBrowseHref(filters, page - 1)} className="min-h-11" /></PaginationItem> : null}
              <PaginationItem><span aria-current="page" className="px-2 text-sm">Page {page}</span></PaginationItem>
              {page * PUBLIC_PAGE_SIZE < total ? <PaginationItem><PaginationNext href={publicBrowseHref(filters, page + 1)} className="min-h-11" /></PaginationItem> : null}
            </PaginationContent></Pagination>
          </div> : null}
        </section>
      </div>
    </div>
  );
}
