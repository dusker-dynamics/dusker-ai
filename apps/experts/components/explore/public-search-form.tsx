"use client";

import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon, ArrowUp01Icon, Search01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input, Select } from "@/components/ui/inputs";
import type { parsePublicFilters, PublicBrowsePath } from "@/lib/opportunity-filters";

export function PublicSearchForm({ filters, basePath }: {
  filters: ReturnType<typeof parsePublicFilters>;
  basePath: PublicBrowsePath;
}) {
  const [expanded, setExpanded] = useState(Boolean(filters.type || filters.currency));
  return (
    <form action={`${basePath}#opportunities`} method="get" role="search" aria-label="Search opportunities"
      className="mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-3 gap-y-2 border-y border-border py-4 sm:mb-8 sm:gap-4 sm:py-6 lg:grid-cols-[minmax(0,1fr)_auto_auto]">
      <Field label="Role or location" htmlFor="role-query">
        <Input name="q" type="search" defaultValue={filters.query} placeholder="Enter a role or location" maxLength={100} className="rounded-control bg-surface-raised dark:bg-surface-raised" />
      </Field>
      <Button type="submit"><HugeiconsIcon icon={Search01Icon} size={16} aria-hidden="true" />Search</Button>
      <div className="col-span-full sm:hidden">
        <button type="button" aria-expanded={expanded} aria-controls="secondary-filters" onClick={() => setExpanded(!expanded)}
          className="inline-flex min-h-11 items-center gap-2 text-sm font-medium underline-offset-4 hover:underline">
          Filters <HugeiconsIcon icon={expanded ? ArrowUp01Icon : ArrowDown01Icon} size={16} aria-hidden="true" />
        </button>
      </div>
      <div id="secondary-filters" className={`${expanded ? "grid" : "hidden"} col-span-full gap-3 sm:grid sm:grid-cols-2 lg:col-span-1`}>
        <Field label="Opportunity type" htmlFor="role-type">
          <Select name="tab" defaultValue={filters.type}>
            <option value="">All types</option><option value="project_based">Project-based</option><option value="one_time">One-time</option>
          </Select>
        </Field>
        <Field label="Currency" htmlFor="role-currency">
          <Select name="currency" defaultValue={filters.currency}>
            <option value="">All currencies</option><option value="USD">USD</option><option value="INR">INR</option>
          </Select>
        </Field>
      </div>
    </form>
  );
}
