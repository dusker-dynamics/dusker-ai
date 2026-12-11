"use client";

import { Combobox } from "@base-ui/react/combobox";
import { useEffect, useRef, useState } from "react";
import { searchRecipients, type Recipient } from "@/app/(admin)/earnings/recipient-search";
import { useFieldControl } from "@/components/ui/field";

const label = (item: Recipient) => `${item.full_name || "Unnamed user"} · ${item.id}`;

export function RecipientPicker({ onChange, disabled }: { onChange: (id: string) => void; disabled: boolean }) {
  const field = useFieldControl();
  const anchor = useRef<HTMLInputElement>(null);
  const [selected, select] = useState<Recipient | null>(null);
  const [text, setText] = useState("");
  const [result, setResult] = useState<{ term: string; items: Recipient[]; error?: string } | null>(null);
  const term = text.trim();
  useEffect(() => {
    if (selected || term.length < 2) return;
    let active = true;
    const timer = setTimeout(async () => {
      try {
        const response = await searchRecipients(term);
        if (active) setResult({ term, ...response });
      } catch {
        if (active) setResult({ term, items: [], error: "Search failed. Edit the search to try again." });
      }
    }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [term, selected]);
  const current = result?.term === term ? result : null;
  return <Combobox.Root<Recipient> disabled={disabled} items={current?.items ?? []} filter={null}
    value={selected} inputValue={text} itemToStringLabel={label} isItemEqualToValue={(a, b) => a.id === b.id}
    onInputValueChange={(value, event) => {
      if (event.reason !== "input-change" && event.reason !== "input-clear") return;
      setText(value);
      if (value.trim() !== term) setResult(null);
      select(null); onChange("");
    }} onValueChange={item => {
      select(item); setText(item ? label(item) : ""); onChange(item?.id ?? "");
    }}>
    <Combobox.Input ref={anchor} id={field.id} aria-invalid={field.invalid} aria-required={field.required}
      aria-describedby={field.describedBy} maxLength={80} placeholder="Search by name or full user ID"
      className="h-11 w-full rounded-control border border-input bg-surface-raised px-3 text-base focus-visible:border-ring md:text-sm" />
    <Combobox.Portal><Combobox.Positioner anchor={anchor} sideOffset={4} className="z-[100]">
      <Combobox.Popup className="w-(--anchor-width) rounded-menu border border-border bg-popover shadow-menu">
        <Combobox.Empty className="px-3 py-2 text-sm text-muted-foreground"><span role="status">{term.length < 2 ? "Enter at least two characters." : current?.error ?? (current ? "No matching recipients." : "Searching…")}</span></Combobox.Empty>
        <Combobox.List className="max-h-[min(260px,var(--available-height))] overflow-auto">
          {(item: Recipient) => <Combobox.Item key={item.id} value={item} className="grid cursor-pointer gap-1 px-3 py-2 text-sm data-highlighted:bg-muted">
            <span>{item.full_name || "Unnamed user"}</span><span className="break-all text-xs text-muted-foreground">{item.id}</span>
          </Combobox.Item>}
        </Combobox.List>
      </Combobox.Popup>
    </Combobox.Positioner></Combobox.Portal>
  </Combobox.Root>;
}
