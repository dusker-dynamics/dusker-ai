"use client";

// shadcn's Base UI Combobox composition, sized for platform forms.
// https://ui.shadcn.com/docs/components/base/combobox
import { useRef, useState } from "react";
import { Combobox } from "@base-ui/react/combobox";
import { HugeiconsIcon } from "@hugeicons/react";
import { Cancel01Icon, Tick02Icon, ArrowDown01Icon } from "@hugeicons/core-free-icons";

export type MultiSelectProps = {
  value: string[];
  onChange: (value: string[]) => void;
  suggestions?: readonly string[];
  placeholder?: string;
  max?: number;
  id?: string;
  allowCustom?: boolean;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
};

export function MultiSelect({ value, onChange, suggestions = [], placeholder = "Type to add…", max, id, allowCustom = true, ...accessibility }: MultiSelectProps) {
  const [draft, setDraft] = useState("");
  const anchor = useRef<HTMLDivElement>(null);
  const unique = new Map<string, string>();
  for (const item of [...suggestions, ...value]) unique.set(item.toLowerCase(), item);
  const candidate = draft.trim();
  if (allowCustom && candidate && !unique.has(candidate.toLowerCase())) unique.set(candidate.toLowerCase(), candidate);
  const items = [...unique.values()];
  const atLimit = Boolean(max && value.length >= max);
  return (
    <Combobox.Root multiple items={items} value={value} inputValue={draft} onInputValueChange={setDraft} autoHighlight
      onValueChange={(next) => { if (!max || next.length <= max) { onChange(next); setDraft(""); } }}>
      <Combobox.Chips ref={anchor} className="flex min-h-11 w-full min-w-0 flex-wrap items-center gap-1 rounded-control border border-input bg-surface-raised p-1.5 focus-within:border-ring has-aria-invalid:border-destructive">
        <Combobox.Value>{(selected: string[]) => selected.map((item) => (
          <Combobox.Chip key={item} className="flex max-w-full items-center gap-1 rounded-control bg-muted pl-2 text-sm">
            <span className="truncate" title={item}>{item}</span>
            <Combobox.ChipRemove aria-label={`Remove ${item}`} className="flex size-11 shrink-0 items-center justify-center rounded-control text-muted-foreground hover:bg-surface-hover hover:text-foreground sm:size-8">
              <HugeiconsIcon icon={Cancel01Icon} size={14} aria-hidden="true" />
            </Combobox.ChipRemove>
          </Combobox.Chip>
        ))}</Combobox.Value>
        <Combobox.Input id={id} {...accessibility} placeholder={atLimit ? `${max} selected` : placeholder}
          className="h-10 min-w-24 flex-1 bg-transparent px-1.5 text-base outline-none placeholder:text-muted-foreground sm:h-8 md:text-sm" />
        <Combobox.Trigger aria-label="Show options" className="flex size-10 shrink-0 items-center justify-center rounded-control text-muted-foreground hover:bg-muted"><HugeiconsIcon icon={ArrowDown01Icon} size={16} aria-hidden="true" /></Combobox.Trigger>
      </Combobox.Chips>
      <Combobox.Portal>
        <Combobox.Positioner anchor={anchor} align="start" sideOffset={6} collisionPadding={8} className="z-[100]">
          <Combobox.Popup className="w-(--anchor-width) max-w-(--available-width) overflow-hidden rounded-menu border border-border bg-popover text-popover-foreground shadow-menu">
            <Combobox.Empty className="px-3 py-4 text-sm text-muted-foreground">{allowCustom ? "Type a value to add it." : "No matching options."}</Combobox.Empty>
            <Combobox.List className="max-h-[min(280px,var(--available-height))] overflow-y-auto overscroll-contain p-1">
              {(item: string) => <Combobox.Item key={item} value={item} disabled={atLimit && !value.includes(item)}
                className="relative flex min-h-11 cursor-pointer items-center rounded-control py-2 pl-3 pr-9 text-sm outline-none data-highlighted:bg-muted data-disabled:opacity-40">
                <span className="break-words">{allowCustom && item === candidate && !suggestions.includes(item) && !value.includes(item) ? `Add “${item}”` : item}</span>
                <Combobox.ItemIndicator className="absolute right-3"><HugeiconsIcon icon={Tick02Icon} size={16} aria-hidden="true" /></Combobox.ItemIndicator>
              </Combobox.Item>}
            </Combobox.List>
            {atLimit ? <p role="status" className="border-t border-border px-3 py-2 text-xs text-muted-foreground">Maximum {max} selected. Remove an item to choose another.</p> : null}
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  );
}
