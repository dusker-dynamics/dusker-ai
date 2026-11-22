"use client";

import { MultiSelect, type MultiSelectProps } from "@repo/ui/multi-select";
import { useFieldControl } from "./field";

export function ChipInput(props: MultiSelectProps) {
  const field = useFieldControl();
  return <MultiSelect id={field.id} aria-describedby={field.describedBy} aria-invalid={field.invalid || undefined} {...props} />;
}
