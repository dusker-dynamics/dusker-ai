import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { Search01Icon, ArrowUpRight01Icon, Location01Icon, Briefcase01Icon } from "@hugeicons/core-free-icons";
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
    <div className="platform-wash">
      <div className="mx-auto flex w-full max-w-6xl flex-col px-4 pb-12 pt-10 sm:px-8 sm:pt-16">
        <header className="mb-10 max-w-2xl">
          <p className="mb-4 text-xs font-medium tracking-[0.12em] text-muted-foreground uppercase">Dusker Experts</p>
          <h1 className="text-3xl leading-tight font-medium tracking-tight text-balance sm:text-[44px]">Put your expertise<br className="hidden sm:block" /> to meaningful work.</h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">Explore project-based and one-time opportunities. Find a role that fits, read the details, and apply with one reusable profile.</p>
          <p className="mt-4 text-sm text-muted-foreground">Browse freely. Create an account when you’re ready to apply.</p>
        </header>

        <section id="opportunities" aria-labelledby="opportunities-heading" className="scroll-mt-24">
          <form action="/#opportunities" method="get" role="search" aria-label="Search opportunities"
            className="mb-8 grid grid-cols-1 items-end gap-4 rounded-panel border border-border bg-surface-raised p-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_180px_140px_auto] lg:p-5">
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
            <button type="submit" className={buttonClass("primary", "md", "h-11")}>Search</button>
          </form>

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 id="opportunities-heading" className="text-lg font-medium tracking-tight">{filtered ? "Search results" : "Open opportunities"}
              {configured ? <span className="ml-3 inline-flex min-w-7 items-center justify-center rounded-full border border-border bg-surface-raised px-2 py-0.5 text-xs tabular-nums text-muted-foreground">{total}</span> : null}
            </h2>
            {filtered ? <Link href="/#opportunities" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">Clear filters</Link> : <p className="text-xs text-muted-foreground">Most recently published first</p>}
          </div>

          {!items.length ? (
            <div className="rounded-panel border border-dashed border-border-strong bg-surface-raised px-5 py-14 text-center">
              <h3 className="text-lg font-medium">{!configured ? "Opportunities are not available yet" : filtered ? "No matching opportunities" : "No open opportunities right now"}</h3>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">{!configured ? "The platform is being set up. Please check back shortly." : filtered ? "Try another role or location, or clear the filters to see all opportunities." : "Check back for new roles. You can create your profile in the meantime."}</p>
              {configured ? <Link href={filtered ? "/#opportunities" : "/signup"} className={buttonClass("secondary", "md", "mt-5")}>{filtered ? "View all opportunities" : "Create your profile"}</Link> : null}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {items.map((item) => (
                <article key={item.id} className="flex min-w-0 flex-col rounded-panel border border-border bg-surface-raised p-5 transition-colors hover:border-border-strong">
                  <p className="mb-4 text-xs text-muted-foreground">{item.type === "project_based" ? "Project-based" : "One-time opportunity"}</p>
                  <h3 className="text-base leading-6 font-medium"><Link href={`/jobs/${item.slug}?from=${encodeURIComponent(publicBrowseHref(filters, page))}`} className="break-words underline-offset-4 hover:underline">{item.title}</Link></h3>
                  <p className="mt-4 text-lg font-medium tracking-tight">{formatPay(Number(item.pay_min), Number(item.pay_max), item.currency, item.pay_unit)} <span className="text-xs font-normal text-muted-foreground">{item.currency}</span></p>
                  <div className="mt-3 flex flex-col gap-2 text-sm text-muted-foreground">
                    <p className="flex items-start gap-2"><HugeiconsIcon icon={Location01Icon} size={16} className="mt-0.5 shrink-0" aria-hidden="true" /><span className="break-words">{item.location_label}</span></p>
                    <p className="flex items-start gap-2"><HugeiconsIcon icon={Briefcase01Icon} size={16} className="mt-0.5 shrink-0" aria-hidden="true" /><span>{item.contract_label}</span></p>
                  </div>
                  {item.country_gating?.length ? <p className="mt-3 text-xs leading-5 text-muted-foreground">Location requirements: {item.country_gating.join(", ")}</p> : null}
                  <div className="mt-auto pt-5"><Link href={`/jobs/${item.slug}?from=${encodeURIComponent(publicBrowseHref(filters, page))}`} className="flex min-h-11 items-center justify-between gap-3 border-t border-border pt-3 text-sm font-medium">View opportunity <HugeiconsIcon icon={ArrowUpRight01Icon} size={18} aria-hidden="true" /></Link></div>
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
        <aside className="mt-12 border-t border-border pt-8">
          <h2 className="text-base font-medium">A simpler way to apply</h2>
          <ol className="mt-5 grid gap-6 text-sm sm:grid-cols-3">
            {[['Find your fit', 'Read the role, location requirements, and compensation before applying.'], ['Build your profile', 'Keep your experience and resume in one place for future applications.'], ['Apply and track', 'Complete the role’s requirements and follow its status in your workspace.']].map(([title, body], index) => <li key={title}><span className="text-xs text-muted-foreground">0{index + 1}</span><h3 className="mt-2 font-medium">{title}</h3><p className="mt-2 leading-6 text-muted-foreground">{body}</p></li>)}
          </ol>
        </aside>
      </div>
    </div>
  );
}
