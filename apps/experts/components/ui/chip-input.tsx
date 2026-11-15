"use client";

import { useRef, useState } from "react";
import { cn } from "@/lib/utils";

type ChipInputProps = {
  value: string[];
  onChange: (values: string[]) => void;
  suggestions?: readonly string[];
  placeholder?: string;
  max?: number;
  id?: string;
};

/**
 * Type-to-add chips with optional preset suggestions and duplicate guard
 * (skills, hobbies, domains). Controlled — designed for RHF useController.
 */
export function ChipInput({
  value,
  onChange,
  suggestions,
  placeholder = "Type and press Enter",
  max,
  id,
}: ChipInputProps) {
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const add = (raw: string) => {
    const next = raw.trim();
    if (!next) return;
    if (value.some((v) => v.toLowerCase() === next.toLowerCase())) {
      setDraft("");
      return;
    }
    if (max && value.length >= max) return;
    onChange([...value, next]);
    setDraft("");
    inputRef.current?.focus();
  };

  const remove = (target: string) => {
    onChange(value.filter((v) => v !== target));
  };

  const remainingSuggestions = (suggestions ?? []).filter(
    (s) => !value.some((v) => v.toLowerCase() === s.toLowerCase()),
  );

  return (
    <div className="flex flex-col gap-2">
      <div className="flex min-h-11 flex-wrap items-center gap-1.5 rounded-control border border-input bg-surface-raised px-2 py-1.5">
        {value.map((chip) => (
          <span
            key={chip}
            className="inline-flex items-center gap-1 rounded-[4px] bg-muted px-2 py-1 text-[13px] text-foreground"
          >
            {chip}
            <button
              type="button"
              onClick={() => remove(chip)}
              aria-label={`Remove ${chip}`}
              className="rounded p-0.5 text-muted-foreground hover:text-foreground"
            >
              ×
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          id={id}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === ",") {
              event.preventDefault();
              add(draft);
            }
            if (event.key === "Backspace" && !draft && value.length > 0) {
              const last = value[value.length - 1];
              if (last) remove(last);
            }
          }}
          onBlur={() => draft && add(draft)}
          placeholder={value.length === 0 ? placeholder : ""}
          className="min-w-24 flex-1 bg-transparent text-sm outline-none placeholder:text-subtle-foreground"
        />
      </div>
      {remainingSuggestions.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {remainingSuggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => add(suggestion)}
              className={cn(
                "rounded-[4px] border border-border px-2 py-1 text-[13px] text-muted-foreground",
                "hover:border-border-strong hover:text-foreground",
              )}
            >
              + {suggestion}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
