"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useTransition } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Cancel01Icon,
  FilterHorizontalIcon,
  Search01Icon,
} from "@hugeicons/core-free-icons";
import { Button } from "@/components/ui/shadcn/button";
import { ButtonGroup } from "@/components/ui/shadcn/button-group";
import {
  InputGroup,
  InputGroupInput,
} from "@/components/ui/shadcn/input-group";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/shadcn/dropdown-menu";
import {
  type parsePublicFilters,
  publicBrowseHref,
  type PublicBrowsePath,
} from "@/lib/opportunity-filters";

const facets = [
  {
    key: "type",
    label: "Opportunity type",
    options: [
      { value: "", label: "All types" },
      { value: "project_based", label: "Project-based" },
      { value: "one_time", label: "One-time" },
    ],
  },
  {
    key: "currency",
    label: "Pay currency",
    options: [
      { value: "", label: "Any currency" },
      { value: "USD", label: "USD" },
      { value: "INR", label: "INR" },
    ],
  },
] as const;

export function PublicSearchForm({
  filters,
  basePath,
}: {
  filters: ReturnType<typeof parsePublicFilters>;
  basePath: PublicBrowsePath;
}) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [pending, startTransition] = useTransition();
  const active = facets.filter(({ key }) => filters[key]);

  function apply(key: "type" | "currency", value: string) {
    const next = {
      ...filters,
      [key]: value,
      query: input.current?.value ?? filters.query,
    };
    startTransition(() =>
      router.push(publicBrowseHref(next, 1, basePath), { scroll: false }),
    );
  }

  return (
    <form
      action={`${basePath}#opportunities`}
      method="get"
      role="search"
      aria-label="Search opportunities"
      aria-busy={pending}
      className="mb-4 flex flex-col gap-2 border-y border-border py-3"
    >
      <input type="hidden" name="tab" value={filters.type} />
      <input type="hidden" name="currency" value={filters.currency} />
      <div className="flex w-full min-w-0 max-w-2xl items-center gap-2">
        <ButtonGroup
          aria-label="Role or location search"
          className="min-w-0 flex-1"
        >
          <InputGroup className="min-w-0 flex-1 bg-surface-raised">
            <InputGroupInput
              key={filters.query}
              ref={input}
              name="q"
              type="search"
              defaultValue={filters.query}
              aria-label="Role or location"
              placeholder="Role, location"
              maxLength={100}
              className="h-full"
            />
          </InputGroup>
          <Button
            type="submit"
            aria-label="Search opportunities"
            disabled={pending}
          >
            <HugeiconsIcon icon={Search01Icon} aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
          </Button>
        </ButtonGroup>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button type="button" variant="outline" disabled={pending} />
            }
          >
            <HugeiconsIcon icon={FilterHorizontalIcon} aria-hidden="true" />
            Filters
            {active.length > 0 && (
              <span className="tabular-nums">({active.length})</span>
            )}
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            {facets.map(({ key, label, options }, index) => (
              <DropdownMenuGroup key={key}>
                {index > 0 && <DropdownMenuSeparator />}
                <DropdownMenuLabel>{label}</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  aria-label={label}
                  value={filters[key]}
                  onValueChange={(value) => apply(key, value)}
                >
                  {options.map((option) => (
                    <DropdownMenuRadioItem
                      closeOnClick
                      key={option.value}
                      value={option.value}
                    >
                      {option.label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuGroup>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {active.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {active.map(({ key, label, options }) => {
            const name = options.find(
              ({ value }) => value === filters[key],
            )?.label;
            return (
              <Link
                key={key}
                href={publicBrowseHref({ ...filters, [key]: "" }, 1, basePath)}
                scroll={false}
                aria-label={`Remove ${label}: ${name}`}
                className="inline-flex items-center gap-1 rounded-control border border-border bg-surface px-2 py-1 text-xs hover:bg-surface-hover"
              >
                {name}
                <HugeiconsIcon
                  icon={Cancel01Icon}
                  size={12}
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </div>
      )}
    </form>
  );
}
