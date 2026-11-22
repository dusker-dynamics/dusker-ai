"use client";

// shadcn Date Picker composition: Base UI Popover + React DayPicker Calendar.
import * as React from "react";
import { Popover } from "@base-ui/react/popover";
import { HugeiconsIcon } from "@hugeicons/react";
import { Calendar03Icon } from "@hugeicons/core-free-icons";
import { format, isValid, parse } from "date-fns";
import { Calendar } from "./calendar";

export type DatePickerProps = Omit<React.ComponentProps<"input">, "value" | "defaultValue" | "onChange" | "type" | "min" | "max"> & {
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  label?: string;
};

function parseDay(value?: string) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const day = parse(value, "yyyy-MM-dd", new Date(2000, 0, 1));
  return isValid(day) && format(day, "yyyy-MM-dd") === value ? day : undefined;
}

export function DatePicker({ value, onChange, min, max, label = "date", className = "", ref, disabled, readOnly, onBlur, "aria-describedby": describedBy, ...props }: DatePickerProps) {
  const [open, setOpen] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const hintId = React.useId();
  const selected = parseDay(value);
  const minimum = parseDay(min);
  const maximum = parseDay(max);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <div className="relative w-full min-w-0">
        <input {...props} ref={(node) => {
          inputRef.current = node;
          if (typeof ref === "function") return ref(node);
          if (ref) ref.current = node;
        }} type="text" value={value} onChange={(event) => onChange(event.target.value)} onBlur={onBlur}
          disabled={disabled} readOnly={readOnly} placeholder="YYYY-MM-DD" maxLength={10}
          aria-describedby={[describedBy, hintId].filter(Boolean).join(" ")}
          className={`h-11 w-full min-w-0 rounded-control border border-input bg-surface-raised py-2 pl-3 pr-12 text-base tabular-nums text-foreground placeholder:text-muted-foreground focus-visible:border-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground aria-invalid:border-destructive md:text-sm ${className}`} />
        <span id={hintId} className="sr-only">Enter year-month-day, or choose from the calendar.</span>
        <Popover.Trigger type="button" disabled={disabled || readOnly} aria-label={`Choose ${label}`}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-control text-muted-foreground hover:bg-muted hover:text-foreground disabled:pointer-events-none">
          <HugeiconsIcon icon={Calendar03Icon} size={18} aria-hidden="true" />
        </Popover.Trigger>
      </div>
      <Popover.Portal>
        <Popover.Positioner align="end" sideOffset={8} collisionPadding={8} className="z-[100]">
          <Popover.Popup finalFocus={inputRef} aria-label={`Choose ${label}`}
            className="max-w-[calc(100vw-1rem)] overflow-hidden rounded-menu border border-border bg-popover text-popover-foreground shadow-menu outline-none">
            <Calendar mode="single" autoFocus captionLayout="dropdown" selected={selected}
              defaultMonth={selected ?? maximum ?? new Date()}
              startMonth={minimum ?? new Date(1900, 0, 1)} endMonth={maximum ?? new Date(new Date().getFullYear() + 100, 11, 31)}
              disabled={[...(minimum ? [{ before: minimum }] : []), ...(maximum ? [{ after: maximum }] : [])]}
              onSelect={(day) => { onChange(day ? format(day, "yyyy-MM-dd") : ""); setOpen(false); }} />
            <div className="flex items-center justify-between gap-4 border-t border-border px-3 py-2 text-xs text-muted-foreground">
              <span>YYYY-MM-DD</span>
              {!props.required ? <button type="button" className="min-h-10 px-2 font-medium text-foreground hover:underline" onClick={() => { onChange(""); setOpen(false); }}>Clear date</button> : null}
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
