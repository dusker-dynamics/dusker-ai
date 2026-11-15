"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Input, Select } from "@/components/ui/inputs";
import { Button } from "@/components/ui/button";

export function FilterBar({ current }: { current: Record<string, string | undefined> }) {
  const router = useRouter();
  const [query, setQuery] = useState(current.q ?? "");

  const navigate = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams();
    const merged = { ...current, ...updates } as Record<string, string | null>;
    for (const [key, value] of Object.entries(merged)) {
      if (value && key !== "page") params.set(key, value);
    }
    router.push(`/explore?${params.toString()}`);
  };

  const tab = current.tab ?? "all";

  return (
    <div className="flex flex-col gap-3">
      <div role="tablist" aria-label="Opportunity type" className="flex gap-1">
        {[
          { value: "all", label: "All" },
          { value: "project_based", label: "Project-based" },
          { value: "one_time", label: "One-time" },
        ].map((item) => (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={tab === item.value}
            onClick={() => navigate({ tab: item.value === "all" ? null : item.value })}
            className={
              tab === item.value
                ? "rounded-full border border-border-strong bg-surface-hover px-3 py-1.5 text-[13px] font-medium"
                : "rounded-full border border-border px-3 py-1.5 text-[13px] text-muted-foreground hover:bg-surface-hover"
            }
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            navigate({ q: query || null });
          }}
          className="flex items-end gap-2"
        >
          <div className="w-full max-w-xs">
            <label htmlFor="explore-search" className="mb-1 block text-[13px] font-medium">
              Search
            </label>
            <Input
              id="explore-search"
              value={query}
              placeholder="Title or location"
              className="max-w-none"
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <Button type="submit" variant="secondary" size="sm">
            Search
          </Button>
        </form>

        <div>
          <label htmlFor="explore-pay" className="mb-1 block text-[13px] font-medium">
            Min pay
          </label>
          <Input
            id="explore-pay"
            type="number"
            min={0}
            defaultValue={current.pay ?? ""}
            className="w-36"
            onBlur={(event) => navigate({ pay: event.target.value || null })}
          />
        </div>

        <div>
          <label htmlFor="explore-sort" className="mb-1 block text-[13px] font-medium">
            Sort
          </label>
          <Select
            id="explore-sort"
            value={current.sort ?? "recent"}
            onChange={(event) => navigate({ sort: event.target.value === "recent" ? null : event.target.value })}
          >
            <option value="recent">Most recent</option>
            <option value="pay_desc">Highest pay</option>
          </Select>
        </div>

        <Toggle
          label="Eligible for my country"
          active={current.eligible === "1"}
          onClick={() => navigate({ eligible: current.eligible === "1" ? null : "1" })}
        />
        <Toggle
          label="Steps remaining"
          active={current.remaining === "1"}
          onClick={() => navigate({ remaining: current.remaining === "1" ? null : "1" })}
        />
      </div>
    </div>
  );
}

function Toggle({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={
        active
          ? "flex min-h-11 items-center rounded-control border border-foreground bg-surface-hover px-3 text-[13px] font-medium"
          : "flex min-h-11 items-center rounded-control border border-border px-3 text-[13px] text-muted-foreground hover:bg-surface-hover"
      }
    >
      {label}
    </button>
  );
}
