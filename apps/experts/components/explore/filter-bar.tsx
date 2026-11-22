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
import { Button } from "@/components/ui/button";
import {
  InputGroup,
  InputGroupAddon,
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
  const activeFilters = [
    { key: "q", label: current.q ? `Search: ${current.q}` : "" },
    { key: "pay", label: current.pay ? `Minimum pay: ${current.pay}` : "" },
    {
      key: "eligible",
      label: current.eligible === "1" ? "Eligible for my country" : "",
    },
    {
      key: "remaining",
      label: current.remaining === "1" ? "Steps remaining" : "",
    },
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
      className="flex min-w-0 flex-col gap-4"
    >
      <Tabs
        value={current.tab ?? "all"}
        onValueChange={(value) =>
          navigate({ tab: value === "all" ? null : String(value) })
        }
      >
        <TabsList
          variant="line"
          aria-label="Opportunity type"
          className="h-auto! max-w-full justify-start gap-2 overflow-x-auto border-b border-border p-0 pb-2"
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
              className="min-h-11 shrink-0 px-3 text-sm"
            >
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      <fieldset
        disabled={pending}
        className="flex min-w-0 flex-col gap-4 rounded-panel border border-border bg-surface-raised p-4"
      >
        <legend className="sr-only">Search and filter opportunities</legend>
        <div className="flex flex-wrap items-end gap-4">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              navigate({ q: query.trim() || null });
            }}
            className="flex min-w-0 flex-1 basis-64 items-end gap-2"
          >
            <div className="min-w-0 flex-1">
              <label
                htmlFor="explore-search"
                className="mb-2 block text-sm font-medium"
              >
                Search opportunities
              </label>
              <InputGroup className="h-11 rounded-control bg-background">
                <InputGroupAddon>
                  <HugeiconsIcon
                    icon={Search01Icon}
                    size={18}
                    aria-hidden="true"
                  />
                </InputGroupAddon>
                <InputGroupInput
                  id="explore-search"
                  value={query}
                  placeholder="Search by title or location"
                  onChange={(event) => setQuery(event.target.value)}
                  className="h-full text-base md:text-sm"
                />
              </InputGroup>
            </div>
            <Button type="submit" variant="secondary">
              Search
            </Button>
          </form>
          <div className="min-w-40 flex-1 sm:max-w-48">
            <label
              htmlFor="explore-sort"
              className="mb-2 block text-sm font-medium"
            >
              Sort by
            </label>
            <Select
              id="explore-sort"
              value={current.sort ?? "recent"}
              onChange={(event) =>
                navigate({
                  sort:
                    event.target.value === "recent" ? null : event.target.value,
                })
              }
            >
              <option value="recent">Most recent</option>
              <option value="pay_desc">Highest pay ({current.currency ?? "USD"}/{current.unit ?? "hour"})</option>
            </Select>
          </div>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={<Button variant="secondary" className="md:hidden" />}
            >
              <HugeiconsIcon
                icon={FilterHorizontalIcon}
                size={18}
                aria-hidden="true"
              />
              Filters
              {activeFilters.length > 0 ? ` (${activeFilters.length})` : ""}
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
              <fieldset disabled={pending} className="flex flex-col gap-6">
                <FilterFields current={current} navigate={navigate} />
                <Button onClick={() => setOpen(false)}>Show results</Button>
              </fieldset>
            </SheetContent>
          </Sheet>
        </div>
        <div className="hidden flex-wrap items-center gap-x-8 gap-y-4 border-t border-border pt-4 md:flex">
          <FilterFields current={current} navigate={navigate} />
        </div>
      </fieldset>
      {activeFilters.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          {activeFilters.map((filter) => (
            <button
              key={filter.key}
              disabled={pending}
              type="button"
              aria-label={`Remove ${filter.label}`}
              onClick={() => navigate({ [filter.key]: null })}
              className="flex min-h-11 max-w-full items-center gap-2 rounded-control border border-border px-3 text-left text-sm hover:bg-muted"
            >
              <span className="break-words">{filter.label}</span>
              <HugeiconsIcon
                icon={Cancel01Icon}
                size={14}
                className="shrink-0"
                aria-hidden="true"
              />
            </button>
          ))}
          <Link
            href="/explore"
            className="inline-flex min-h-11 items-center px-2 text-sm underline underline-offset-4"
          >
            Clear all
          </Link>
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
      <div className="w-full md:w-36"><label htmlFor={`${id}-currency`} className="mb-2 block text-sm font-medium">Pay currency</label><Select id={`${id}-currency`} value={current.currency ?? "USD"} onChange={(event) => navigate({ currency: event.target.value })}><option value="USD">USD</option><option value="INR">INR</option></Select></div>
      <div className="w-full md:w-36"><label htmlFor={`${id}-unit`} className="mb-2 block text-sm font-medium">Pay unit</label><Select id={`${id}-unit`} value={current.unit ?? "hour"} onChange={(event) => navigate({ unit: event.target.value })}><option value="hour">Per hour</option><option value="task">Per task</option><option value="year">Per year</option></Select></div>
      <div className="w-full md:w-40">
        <label htmlFor={`${id}-pay`} className="mb-2 block text-sm font-medium">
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
