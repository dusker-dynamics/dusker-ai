import Link from "next/link";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { getCurrentProfile } from "@/services/auth.service";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/primitives";
import { formatPay } from "@repo/experts-shared/format";
import { parsePublicFilters, publicBrowseHref, type PublicBrowsePath, type PublicSearchParams } from "@/lib/opportunity-filters";
import { listPublicOpportunities, PUBLIC_PAGE_SIZE } from "@/services/public-opportunities.service";
import { PublicSearchForm } from "./public-search-form";
import { buttonClass } from "@/components/ui/button";
import { Pagination, PaginationContent, PaginationItem, PaginationPrevious, PaginationNext } from "@/components/ui/shadcn/pagination";

export async function PublicBrowser({ params, basePath = "/" }: { params: PublicSearchParams; basePath?: PublicBrowsePath }) {
  const filters = parsePublicFilters(params);
  const [{ configured, items, total, page }, profile] = await Promise.all([
    listPublicOpportunities(filters), getCurrentProfile(),
  ]);
  const profileHref = profile ? "/home" : "/signup";
  const profileAction = !profile ? "Create a profile" : profile.onboarding_completed_at ? "My workspace" : "Continue setup";
  const filtered = Boolean(filters.query || filters.type || filters.currency);
  const clearHref = `${basePath}#opportunities`;
  const browseHref = (targetPage: number) => publicBrowseHref(filters, targetPage, basePath);
  return (
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-6 sm:gap-8 sm:px-8 sm:py-16">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex max-w-2xl flex-col gap-3">
            <h1 className="text-balance text-4xl font-medium leading-tight tracking-tight sm:text-5xl">Find work in your field.</h1>
            <p className="text-base leading-7 text-muted-foreground">Browse project-based and one-time opportunities with Dusker. Compare the requirements and pay before you apply.</p>
          </div>
          <Link href={profileHref} className={buttonClass("secondary", "sm")}>{profileAction} <HugeiconsIcon icon={ArrowUpRight01Icon} size={16} aria-hidden="true" /></Link>
        </header>

        <section id="opportunities" aria-labelledby="opportunities-heading" className="scroll-mt-24">
          <PublicSearchForm key={browseHref(page)} basePath={basePath} filters={filters} />

          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 id="opportunities-heading" className="text-xl font-medium tracking-tight">{filtered ? "Search results" : "Open opportunities"}
              {configured ? <span className="ml-2 tabular-nums text-muted-foreground">({total})</span> : null}
            </h2>
            {filtered ? <a href={clearHref} className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">Clear filters</a> : <p className="text-xs text-muted-foreground">Latest roles</p>}
          </div>

          {!items.length ? (
            <EmptyState
              title={!configured ? "Opportunities are not available yet" : filtered ? "No matching opportunities" : "No open opportunities right now"}
              description={!configured ? "The platform is being set up. Please check back shortly." : filtered ? "Try another role or location, or clear the filters." : "Check back for new roles."}
              action={!configured || filtered ? <a href={configured ? clearHref : browseHref(page)} className={buttonClass("secondary", "sm")}>{configured ? "Clear filters" : "Check again"}</a> : <Link href={profileHref} className={buttonClass("secondary", "sm")}>{profileAction}</Link>}
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {items.map((item) => (
                <Card key={item.id} className="min-w-0">
                  <CardContent>
                    <h3 className="break-words text-xl font-medium leading-snug tracking-tight">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.type === "project_based" ? "Project-based" : "One-time"} · {item.location_label}{item.country_gating?.length ? ` / ${item.country_gating.join(", ")}` : ""}</p>
                  </CardContent>
                  <CardFooter className="mt-auto flex flex-wrap items-center justify-between gap-4">
                    <div className="flex flex-col gap-1"><p className="text-base font-medium tabular-nums">{formatPay(Number(item.pay_min), Number(item.pay_max), item.currency, item.pay_unit)}</p><p className="text-xs text-muted-foreground">{item.currency} · {item.contract_label}</p></div>
                    <Link aria-label={`View role: ${item.title}`} href={`/jobs/${item.slug}?from=${encodeURIComponent(browseHref(page))}`} className={buttonClass("secondary", "sm")}>View role <HugeiconsIcon icon={ArrowUpRight01Icon} size={16} aria-hidden="true" /></Link>
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
          {total > PUBLIC_PAGE_SIZE ? <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground">
            <p>Showing {(page - 1) * PUBLIC_PAGE_SIZE + 1}–{Math.min(page * PUBLIC_PAGE_SIZE, total)} of {total}</p>
            <Pagination className="mx-0 w-auto"><PaginationContent>
              {page > 1 ? <PaginationItem><PaginationPrevious href={browseHref(page - 1)} className="min-h-11" /></PaginationItem> : null}
              <PaginationItem><span aria-current="page" className="px-2 text-sm">Page {page}</span></PaginationItem>
              {page * PUBLIC_PAGE_SIZE < total ? <PaginationItem><PaginationNext href={browseHref(page + 1)} className="min-h-11" /></PaginationItem> : null}
            </PaginationContent></Pagination>
          </div> : null}
        </section>
      </div>
  );
}
