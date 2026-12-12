"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useState, useTransition } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Search01Icon,
  FilterHorizontalIcon,
  Cancel01Icon,
} from "@hugeicons/core-free-icons";
import { Input, Select } from "@/components/ui/inputs";
import { Button } from "@/components/ui/shadcn/button";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/shadcn/input-group";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from "@/components/ui/shadcn/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/shadcn/tabs";
import {
  Select as SortSelect,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/shadcn/select";
import { Checkbox } from "@/components/ui/shadcn/checkbox";
import { Spinner } from "@/components/ui/primitives";

export function FilterBar({
  current,
}: {
  current: Record<string, string | undefined>;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(current.q ?? "");
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    setQuery(current.q ?? "");
  }, [current.q]);

  const navigate = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries({ ...current, ...updates })) {
      if (value && key !== "page") params.set(key, value);
    }
    startTransition(() => router.push(`/explore?${params}`, { scroll: false }));
  };
  const currency = current.currency ?? "USD";
  const unit = current.unit ?? "hour";
  const sortOptions = [
    { value: "recent", label: "Most recent" },
    { value: "pay_desc", label: `Highest pay (${currency}/${unit})` },
  ];
  const sheetFilters = [
    {
      key: "currency",
      label: currency !== "USD" ? `Currency: ${currency}` : "",
    },
    { key: "unit", label: unit !== "hour" ? `Per ${unit}` : "" },
    {
      key: "pay",
      label: current.pay ? `Minimum: ${current.pay} ${currency}/${unit}` : "",
    },
    {
      key: "eligible",
      label: current.eligible === "1" ? "Eligible for my country" : "",
    },
    {
      key: "remaining",
      label: current.remaining === "1" ? "Steps remaining" : "",
    },
  ].filter((filter) => filter.label);
  const activeFilters = [
    { key: "q", label: current.q ? `Search: ${current.q}` : "" },
    ...sheetFilters,
    { key: "domain", label: current.domain ? `Domain: ${current.domain}` : "" },
    {
      key: "location",
      label: current.location ? `Location: ${current.location}` : "",
    },
  ].filter((filter) => filter.label);

  return (
    <section
      aria-label="Filter opportunities"
      aria-busy={pending}
      className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-2"
    >
      <Tabs
        value={current.tab ?? "all"}
        onValueChange={(value) =>
          navigate({ tab: value === "all" ? null : String(value) })
        }
      >
        <TabsList
          aria-label="Opportunity type"
          className="max-w-full justify-start overflow-x-auto"
        >
          {[
            { value: "all", label: "All opportunities" },
            { value: "project_based", label: "Project-based" },
            { value: "one_time", label: "One-time" },
          ].map((item) => (
            <TabsTrigger
              key={item.value}
              value={item.value}
              disabled={pending}
              className="shrink-0"
            >
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <fieldset disabled={pending} className="min-w-0 flex-[1_1_30rem]">
        <legend className="sr-only">Search and filter opportunities</legend>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              navigate({ q: query.trim() || null });
            }}
            className="col-span-full min-w-0 sm:col-span-1"
          >
            <label htmlFor="explore-search" className="sr-only">
              Search opportunities
            </label>
            <InputGroup>
              <InputGroupInput
                id="explore-search"
                className="h-full min-h-0"
                value={query}
                placeholder="Search by title or location"
                onChange={(event) => setQuery(event.target.value)}
              />
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  type="submit"
                  size="icon-sm"
                  aria-label="Search opportunities"
                >
                  <HugeiconsIcon icon={Search01Icon} aria-hidden="true" />
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
          </form>
          <SortSelect
            items={sortOptions}
            value={current.sort ?? "recent"}
            disabled={pending}
            onValueChange={(value) =>
              navigate({ sort: value === "recent" ? null : value })
            }
          >
            <SelectTrigger
              aria-label="Sort opportunities by"
              className="w-full min-h-0"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end" className="w-max min-w-(--anchor-width)">
              {sortOptions.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </SortSelect>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger render={<Button variant="outline" />}>
              <HugeiconsIcon
                icon={FilterHorizontalIcon}
                size={18}
                aria-hidden="true"
              />
              Filters
              {sheetFilters.length > 0 && (
                <span className="tabular-nums">({sheetFilters.length})</span>
              )}
            </SheetTrigger>
            <SheetContent
              side="right"
              className="w-[min(360px,100vw)] gap-6 overflow-y-auto p-6"
            >
              <SheetHeader className="p-0">
                <SheetTitle className="text-lg">
                  Filter opportunities
                </SheetTitle>
                <SheetDescription className="text-sm">
                  Narrow down work that fits your preferences.
                </SheetDescription>
              </SheetHeader>
              <fieldset disabled={pending} className="flex flex-col gap-3">
                <FilterFields current={current} navigate={navigate} />
                <Button onClick={() => setOpen(false)}>Show results</Button>
              </fieldset>
            </SheetContent>
          </Sheet>
        </div>
      </fieldset>
      {activeFilters.length > 0 ? (
        <div
          role="group"
          aria-label="Applied filters"
          className="flex w-full flex-wrap items-center gap-1"
        >
          {activeFilters.map((filter) => (
            <Button
              key={filter.key}
              disabled={pending}
              type="button"
              aria-label={`Remove ${filter.label}`}
              onClick={() => navigate({ [filter.key]: null })}
              variant="secondary"
              size="xs"
              className="max-w-full"
              title={filter.label}
            >
              <span className="truncate">{filter.label}</span>
              <HugeiconsIcon
                icon={Cancel01Icon}
                size={14}
                className="shrink-0"
                aria-hidden="true"
              />
            </Button>
          ))}
          <Button
            nativeButton={false}
            render={<Link href="/explore" />}
            variant="link"
            size="xs"
          >
            Clear all
          </Button>
        </div>
      ) : null}
      <span
        role="status"
        className={
          pending
            ? "flex items-center gap-2 text-sm text-muted-foreground"
            : "sr-only"
        }
      >
        {pending ? (
          <>
            <Spinner />
            Updating opportunities…
          </>
        ) : (
          "Filters up to date"
        )}
      </span>
    </section>
  );
}

function FilterFields({
  current,
  navigate,
}: {
  current: Record<string, string | undefined>;
  navigate: (updates: Record<string, string | null>) => void;
}) {
  const id = useId();
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-currency`} className="text-sm font-medium">
            Pay currency
          </label>
          <Select
            id={`${id}-currency`}
            value={current.currency ?? "USD"}
            onChange={(event) => navigate({ currency: event.target.value })}
          >
            <option value="USD">USD</option>
            <option value="INR">INR</option>
          </Select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-unit`} className="text-sm font-medium">
            Pay unit
          </label>
          <Select
            id={`${id}-unit`}
            value={current.unit ?? "hour"}
            onChange={(event) => navigate({ unit: event.target.value })}
          >
            <option value="hour">Per hour</option>
            <option value="task">Per task</option>
            <option value="year">Per year</option>
          </Select>
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={`${id}-pay`} className="text-sm font-medium">
          Minimum pay ({current.currency ?? "USD"}/{current.unit ?? "hour"})
        </label>
        <Input
          key={current.pay ?? "empty"}
          id={`${id}-pay`}
          type="number"
          min={0}
          defaultValue={current.pay ?? ""}
          placeholder="Any amount"
          onBlur={(event) => {
            if (
              event.target.value !== (current.pay ?? "") &&
              event.target.validity.valid
            )
              navigate({ pay: event.target.value || null });
          }}
        />
      </div>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
        <Checkbox
          checked={current.eligible === "1"}
          onCheckedChange={(checked) =>
            navigate({ eligible: checked ? "1" : null })
          }
          className="size-4 rounded-control"
        />
        Eligible for my working country
      </label>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
        <Checkbox
          checked={current.remaining === "1"}
          onCheckedChange={(checked) =>
            navigate({ remaining: checked ? "1" : null })
          }
          className="size-4 rounded-control"
        />
        Steps remaining
      </label>
    </>
  );
}
